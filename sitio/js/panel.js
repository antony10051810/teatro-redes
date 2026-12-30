const $ = s => document.querySelector(s);
const form = $('#form');
let datos = { funciones: [] }, editando = null, aficheNuevo = null, cambios = false, original = '';
const pendientes = new Map(); // ruta del afiche -> imagen en base64, aún sin publicar

const texto = () => JSON.stringify(datos, null, 2) + '\n';
const decir = t => $('#estado').textContent = t;
const aBase64 = s => { let b = ''; new TextEncoder().encode(s).forEach(x => b += String.fromCharCode(x)); return btoa(b); };
const deBase64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));

function pintar() {
  const hoy = hoyCusco(), l = ordenar(datos.funciones), orden = [...l.filter(f => f.fecha >= hoy), ...l.filter(f => f.fecha < hoy).reverse()];
  $('#lista').innerHTML = orden.map(f => `<li><span>${esc(f.titulo)}<small>${esc(fechaLarga(f.fecha))}${f.hora ? ', ' + horaTexto(f.hora) : ''}${f.fecha < hoy ? ' (pasada)' : ''}</small></span><div><button class="mini" type="button" data-editar="${esc(f.id)}" aria-label="Editar ${esc(f.titulo)}">Editar</button><button class="mini" type="button" data-quitar="${esc(f.id)}" aria-label="Quitar ${esc(f.titulo)}">Quitar</button></div></li>`).join('') || '<li>Aún no hay funciones. Agrega la primera con el formulario.</li>';
}
function limpiar() {
  form.reset(); editando = null; aficheNuevo = null; $('#vista-afiche').hidden = true;
  $('#form-titulo').textContent = 'Nueva función'; $('#guardar').textContent = 'Agregar función';
}
function nuevoId(t, fecha) {
  const base = (t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'funcion') + '-' + fecha;
  let id = base, n = 2; while (datos.funciones.some(f => f.id === id)) id = `${base}-${n++}`; return id;
}

$('#archivo').addEventListener('change', async e => {
  const a = e.target.files[0]; if (!a) return;
  try { // se reduce a 1000 px para que la web cargue rápido
    const b = await createImageBitmap(a), k = Math.min(1, 1000 / Math.max(b.width, b.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(b.width * k), height: Math.round(b.height * k) });
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    aficheNuevo = c.toDataURL('image/jpeg', .85); $('#vista-afiche').src = aficheNuevo; $('#vista-afiche').hidden = false;
  } catch { decir('Ese archivo no es una imagen válida. Usa JPG o PNG.'); e.target.value = ''; }
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
  if (!d.titulo) return form.titulo.reportValidity();
  if (d.estado === 'programada') delete d.estado;
  const antes = datos.funciones.find(f => f.id === editando);
  const f = { id: antes ? antes.id : nuevoId(d.titulo, d.fecha), ...d };
  if (antes?.afiche) f.afiche = antes.afiche;
  if (aficheNuevo) {
    if (f.afiche) pendientes.delete(f.afiche);
    f.afiche = `afiches/${f.id}-${Date.now().toString(36)}.jpg`; pendientes.set(f.afiche, aficheNuevo.split(',')[1]);
  }
  datos.funciones = datos.funciones.filter(x => x !== antes).concat(f);
  cambios = true; pintar(); limpiar(); decir('Cambio listo. Falta publicar.');
});
$('#cancelar').addEventListener('click', limpiar);
$('#lista').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.editar) {
    const f = datos.funciones.find(x => x.id === b.dataset.editar); limpiar(); editando = f.id;
    for (const c of ['titulo', 'fecha', 'hora', 'categoria', 'sala', 'precio', 'entradas', 'descripcion']) if (f[c]) form[c].value = f[c];
    form.estado.value = f.estado || 'programada';
    const img = pendientes.has(f.afiche) ? 'data:image/jpeg;base64,' + pendientes.get(f.afiche) : aficheSeguro(f.afiche);
    if (img) { $('#vista-afiche').src = img; $('#vista-afiche').hidden = false; }
    $('#form-titulo').textContent = 'Editar función'; $('#guardar').textContent = 'Guardar función'; form.scrollIntoView(); form.titulo.focus({ preventScroll: true });
  } else if (b.dataset.quitar) {
    if (b.textContent !== '¿Quitar?') { b.textContent = '¿Quitar?'; setTimeout(() => b.textContent = 'Quitar', 4000); return; }
    const f = datos.funciones.find(x => x.id === b.dataset.quitar);
    pendientes.delete(f.afiche); datos.funciones = datos.funciones.filter(x => x !== f);
    if (editando === f.id) limpiar();
    cambios = true; pintar(); decir('Función quitada. Falta publicar.');
  }
});

async function github(ruta, opciones = {}) {
  const r = await fetch(`https://api.github.com/repos/${REPO.dueno}/${REPO.nombre}/contents/${REPO.carpeta}${ruta}${opciones.method ? '' : `?ref=${REPO.rama}`}`, { cache: 'no-store', ...opciones, headers: { Authorization: 'Bearer ' + $('#clave').value.trim(), Accept: 'application/vnd.github+json' } });
  if (r.ok) return r.json();
  throw new Error({ 401: 'La clave no es válida o ya venció.', 403: 'La clave no tiene permiso para escribir en el repositorio.', 404: 'La clave no tiene acceso al repositorio.', 409: 'Alguien publicó al mismo tiempo. Vuelve a intentarlo.' }[r.status] || `GitHub respondió con el error ${r.status}.`);
}
const subir = (ruta, content, message, sha) => github(ruta, { method: 'PUT', body: JSON.stringify({ message, content, branch: REPO.rama, sha }) });

$('#publicar').addEventListener('click', async e => {
  if (!cambios) return decir('No hay cambios por publicar.');
  if (!$('#clave').value.trim()) { decir('Escribe la clave de acceso de GitHub.'); return $('#clave').focus(); }
  e.target.disabled = true; decir('Publicando…');
  try {
    const actual = await github('datos/cartelera.json');
    // Si otra persona publicó después de abrir este panel, no se pisa su trabajo.
    if (JSON.stringify(JSON.parse(deBase64(actual.content))) !== original) throw new Error('La cartelera cambió desde que abriste el panel. Descarga una copia, recarga la página y repite tus cambios.');
    for (const [ruta, b64] of [...pendientes]) { await subir(ruta, b64, 'Agrega afiche'); pendientes.delete(ruta); }
    await subir('datos/cartelera.json', aBase64(texto()), 'Actualiza la cartelera', actual.sha);
    original = JSON.stringify(datos); cambios = false; decir('Cartelera publicada. En uno o dos minutos se verá en el sitio.');
  } catch (err) { decir('No se publicó. ' + (err instanceof TypeError ? 'Revisa tu conexión a internet.' : err.message)); }
  e.target.disabled = false;
});
$('#descargar').addEventListener('click', () => {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([texto()], { type: 'application/json' })), download: 'cartelera.json' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
addEventListener('beforeunload', e => { if (cambios) e.preventDefault(); });

fetch('datos/cartelera.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); })
  .then(d => { original = JSON.stringify(d); datos = d; pintar(); })
  .catch(() => { $('#publicar').disabled = true; decir('No se pudo cargar la cartelera. Recarga la página antes de hacer cambios.'); });
