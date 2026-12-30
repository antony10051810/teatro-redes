const $ = s => document.querySelector(s);
const demo = new URLSearchParams(location.search).has('demo');
const FACEBOOK = 'https://www.facebook.com/TeatroMunicipalDelCusco';
const COLORES = [['#7A2E3A', '#C9A44B', '#F3E6D7'], ['#2F3A5B', '#E3A6A1', '#F3E6D7'], ['#C9A44B', '#7A2E3A', '#2B1117'], ['#A05245', '#F3E6D7', '#FFFFFF'], ['#E3A6A1', '#7A2E3A', '#2B1117'], ['#F3E6D7', '#A05245', '#2F3A5B']];
let funciones = [], categorias = [], mes = null;

const proximas = () => funciones.filter(f => f.fecha >= hoyCusco());
const buscar = id => funciones.find(f => f.id === id);
const estado = f => f.estado && f.estado !== 'programada' ? `<span class="estado">${esc(ESTADOS[f.estado] || f.estado)}</span>` : '';

function afiche(f) {
  const src = aficheSeguro(f.afiche);
  if (src) return `<span class="afiche"><img loading="lazy" src="${esc(src)}" alt="Afiche de ${esc(f.titulo)}"></span>`;
  // Sin afiche propio: se compone uno institucional con el título y la fecha
  const n = Math.max(0, funciones.indexOf(f)), [fondo, tinta, texto] = COLORES[n % COLORES.length], p = partes(f.fecha);
  return `<span class="afiche cartel cartel-${n % 3}" style="--fondo:${fondo};--tinta:${tinta};--texto:${texto}" aria-hidden="true"><span class="sol"></span><b>${esc(f.titulo)}</b><i>${p.d} de ${MESES[p.m - 1]}</i></span>`;
}
function entradas(f) {
  const u = enlaceSeguro(f.entradas);
  return u && (f.estado || 'programada') === 'programada' ? `<a class="boton" href="${esc(u)}" target="_blank" rel="noopener">Comprar entradas</a>` : '';
}

const fechaCorta = f => { const p = partes(f.fecha); return `${mayus(p.dia)} ${p.d} de ${MESES[p.m - 1]}`; };
const datosDe = f => [horaTexto(f.hora), f.sala].filter(Boolean).map(esc).join(', ');
const siguiente = () => proximas().find(x => !['cancelada', 'postergada'].includes(x.estado));

function pintarProxima() {
  const f = siguiente();
  $('#proxima').innerHTML = f
    ? `<p>${f.fecha === hoyCusco() ? 'Hoy en el teatro' : 'Próxima función'}</p><p class="proxima-titulo">${esc(f.titulo)}</p>
       <p>${esc(fechaCorta(f))}${f.hora ? ', ' + horaTexto(f.hora) : ''}</p>
       <button class="boton claro" type="button" data-ficha="${esc(f.id)}">Ver esta función</button>`
    : `<p>Escenario de gloriosas jornadas de arte y cultura, señal que la Capital Histórica del Perú vive y perdura.</p>
       <a class="boton claro" href="#cartelera">Ver la cartelera</a>`;
}

const vacio = (t, p, b) => `<div class="vacio"><h3>${t}</h3><p>${p}</p>${b}</div>`;

function pintarLista() {
  const q = $('#f-texto').value.trim().toLowerCase(), c = $('#f-categoria').value, s = $('#f-sala').value;
  const todas = proximas(), filtrando = q || c || s, d = filtrando ? null : siguiente();
  const l = todas.filter(f => f !== d && (!q || f.titulo.toLowerCase().includes(q)) && (!c || f.categoria === c) && (!s || f.sala === s));
  $('#destacada').innerHTML = d ? `<article class="destacada">
      <button class="destacada-afiche" type="button" data-ficha="${esc(d.id)}" aria-label="Ver detalle de ${esc(d.titulo)}">${afiche(d)}</button>
      <div><p class="destacada-fecha"><b>${partes(d.fecha).d}</b><span>${mayus(partes(d.fecha).dia)}<br>${mayus(MESES[partes(d.fecha).m - 1])}</span></p>
      <h3>${esc(d.titulo)}</h3><p>${datosDe(d)}${d.precio ? `<br><strong>${esc(d.precio)}</strong>` : ''}</p>${estado(d)}
      ${d.descripcion ? `<p class="descripcion">${esc(d.descripcion)}</p>` : ''}
      <div class="acciones">${entradas(d)}<button class="boton linea" type="button" data-ficha="${esc(d.id)}">Ver detalle</button></div></div></article>` : '';
  $('#funciones').innerHTML = l.length
    ? `<div class="rejilla">${l.map(f => `<article class="funcion"><button type="button" data-ficha="${esc(f.id)}">${afiche(f)}<span class="funcion-fecha">${esc(fechaCorta(f))}</span><span class="funcion-titulo">${esc(f.titulo)}</span></button>
      <p>${datosDe(f)}${f.precio ? `<br>${esc(f.precio)}` : ''}</p>${estado(f)}</article>`).join('')}</div>`
    : todas.length ? (filtrando ? vacio('Ninguna función coincide', 'Prueba con otro nombre o quita los filtros.', '<button class="boton" type="button" id="limpiar">Quitar filtros</button>') : '')
    : vacio('La próxima temporada se está preparando', 'Aún no hay fechas publicadas. Los anuncios de último momento salen en la página de Facebook del teatro.', `<a class="boton" href="${FACEBOOK}" target="_blank" rel="noopener">Ver Facebook del teatro</a>`);
  $('#filtros').hidden = todas.length < 2;
}

function pintarMes() {
  const [a, m] = mes, hoy = hoyCusco(), n = new Date(a, m, 0).getDate(), ini = (new Date(a, m - 1, 1).getDay() + 6) % 7;
  let celdas = '<td></td>'.repeat(ini), filas = '';
  for (let d = 1; d <= n; d++) {
    const f = `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    celdas += `<td class="${f === hoy ? 'hoy' : ''}">${d}${funciones.filter(x => x.fecha === f).map(x => `<button type="button" data-ficha="${esc(x.id)}" data-hora="${esc(x.hora || 'Ver')}" aria-label="${esc(x.titulo)}, ${d} de ${MESES[m - 1]}">${esc(x.titulo)}</button>`).join('')}</td>`;
    if ((ini + d) % 7 === 0 || d === n) { filas += `<tr>${celdas}${d === n ? '<td></td>'.repeat((7 - (ini + d) % 7) % 7) : ''}</tr>`; celdas = ''; }
  }
  $('#vista-mes').innerHTML = `<div class="cal-barra"><button type="button" data-mover="-1" aria-label="Mes anterior">‹</button><h3 aria-live="polite">${mayus(MESES[m - 1])} ${a}</h3><button type="button" data-mover="1" aria-label="Mes siguiente">›</button></div>
    <table class="cal"><thead><tr>${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table>`;
}

function pintarPasadas() {
  const l = funciones.filter(f => f.fecha < hoyCusco() && f.estado !== 'cancelada').reverse().slice(0, 10);
  $('#pasadas').innerHTML = l.length ? `<h2>Pasaron por este escenario</h2><ul>${l.map(f => { const p = partes(f.fecha); return `<li><span>${esc(f.titulo)}</span><time datetime="${f.fecha}">${p.d} de ${MESES[p.m - 1]} de ${p.a}</time></li>`; }).join('')}</ul>` : '';
}

function ics(f) {
  const t = x => String(x).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const d = f.fecha.replaceAll('-', '');
  let cuando = `DTSTART;VALUE=DATE:${d}`;
  if (f.hora) { // Perú es UTC-5 todo el año
    const i = new Date(`${f.fecha}T${f.hora}:00-05:00`), z = x => x.toISOString().replace(/[-:]|\.\d+/g, '');
    cuando = `DTSTART:${z(i)}\r\nDTEND:${z(new Date(+i + 72e5))}`;
  }
  const s = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Teatro Municipal del Cusco//Cartelera//ES', 'BEGIN:VEVENT', `UID:${f.id}@teatro-municipal-cusco`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, cuando, `SUMMARY:${t(f.titulo)}`,
    `LOCATION:${t((f.sala ? f.sala + ', ' : '') + 'Teatro Municipal del Cusco, Calle Mesón de la Estrella 149')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([s], { type: 'text/calendar' })), download: f.id + '.ics' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const enlaceFicha = f => location.origin + location.pathname + location.search + '#funcion-' + encodeURIComponent(f.id);
function abrir(id) {
  const f = buscar(id); if (!f) return;
  const futura = f.fecha >= hoyCusco(), d = $('#ficha');
  d.innerHTML = `<button class="cerrar" type="button" data-cerrar>Cerrar</button><div class="ficha">${afiche(f)}<div class="ficha-texto">
    <h2 id="ficha-titulo">${esc(f.titulo)}</h2>${estado(f)}
    <dl><div><dt>Fecha</dt><dd>${esc(fechaLarga(f.fecha))}</dd></div>
    ${f.hora ? `<div><dt>Hora</dt><dd>${horaTexto(f.hora)}</dd></div>` : ''}${f.sala ? `<div><dt>Sala</dt><dd>${esc(f.sala)}</dd></div>` : ''}${f.precio ? `<div><dt>Entrada</dt><dd>${esc(f.precio)}</dd></div>` : ''}</dl>
    ${f.descripcion ? `<p class="descripcion">${esc(f.descripcion)}</p>` : ''}
    ${futura ? `<div class="acciones">${entradas(f)}<button class="boton linea" type="button" data-ics="${esc(f.id)}">Agregar a mi calendario</button>
    <a class="boton linea" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${f.titulo}, ${fechaLarga(f.fecha)}${f.hora ? ', ' + horaTexto(f.hora) : ''}. Teatro Municipal del Cusco. ${enlaceFicha(f)}`)}">Compartir por WhatsApp</a></div>` : ''}</div></div>`;
  if (!d.open) d.showModal();
  history.replaceState(null, '', enlaceFicha(f));
}
$('#ficha').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
const desdeHash = () => { if (location.hash.startsWith('#funcion-')) { try { abrir(decodeURIComponent(location.hash.slice(9))); } catch { /* enlace mal copiado */ } } };

document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (e.target === $('#ficha')) return $('#ficha').close(); if (!b) return;
  if (b.dataset.ficha) abrir(b.dataset.ficha);
  else if ('cerrar' in b.dataset) $('#ficha').close();
  else if (b.dataset.ics) ics(buscar(b.dataset.ics));
  else if (b.dataset.vista) {
    const m = b.dataset.vista === 'mes';
    $('#vista-mes').hidden = !m; $('#vista-lista').hidden = m;
    document.querySelectorAll('[data-vista]').forEach(x => x.setAttribute('aria-pressed', x === b));
    m ? pintarMes() : 0; pintarLista();
  } else if (b.dataset.mover) {
    const d = new Date(mes[0], mes[1] - 1 + +b.dataset.mover, 1); mes = [d.getFullYear(), d.getMonth() + 1]; pintarMes(); $(`[data-mover="${b.dataset.mover}"]`).focus();
  } else if (b.id === 'limpiar') { ['#f-texto', '#f-categoria', '#f-sala'].forEach(s => $(s).value = ''); pintarLista(); }
  else if (b.dataset.sala) $('#solicitud').sala.value = b.dataset.sala;
  if (b.classList.contains('menu-boton')) b.setAttribute('aria-expanded', $('#menu').classList.toggle('abierto'));
  else if (b.closest('#menu')) { $('#menu').classList.remove('abierto'); $('.menu-boton').setAttribute('aria-expanded', false); }
});
$('#filtros').addEventListener('input', pintarLista);
addEventListener('hashchange', desdeHash);
const fijar = () => $('#cabecera').classList.toggle('solida', scrollY > 60);
addEventListener('scroll', fijar, { passive: true }); fijar();

document.querySelectorAll('.galeria').forEach(g => {
  const fotos = JSON.parse(g.dataset.fotos);
  g.innerHTML = `<img loading="lazy" src="img/${fotos[0][0]}.webp" width="1201" height="801" alt="${esc(fotos[0][1])}"><div>${fotos.map((f, i) => `<button type="button" aria-pressed="${!i}" aria-label="${esc(f[1])}"><img loading="lazy" src="img/${f[0]}.webp" width="300" height="200" alt=""></button>`).join('')}</div>`;
  const bs = [...g.querySelectorAll('button')];
  bs.forEach((b, i) => b.addEventListener('click', () => { g.firstChild.src = `img/${fotos[i][0]}.webp`; g.firstChild.alt = fotos[i][1]; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); }));
});

$('#solicitud').fecha.min = hoyCusco();
$('#solicitud').addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const cuerpo = `Nombre o institución: ${d.nombre}\nTeléfono: ${d.telefono}\nSala: ${d.sala}\nFecha tentativa: ${fechaLarga(d.fecha)}\nTurno: ${d.turno}\nActividad: ${d.actividad}\n\n${d.detalle}`;
  location.href = `mailto:teatro.municipal@cusco.gob.pe?subject=${encodeURIComponent(`Consulta de sala: ${d.actividad}`)}&body=${encodeURIComponent(cuerpo)}`;
  $('#solicitud-estado').textContent = 'Revisa tu aplicación de correo y pulsa Enviar. Si no se abrió, escribe a teatro.municipal@cusco.gob.pe.';
});

(async () => {
  try {
    const r = await fetch(`datos/${demo ? 'ejemplo' : 'cartelera'}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    funciones = ordenar((await r.json()).funciones);
  } catch {
    pintarProxima();
    $('#filtros').hidden = true;
    $('#funciones').innerHTML = vacio('No se pudo cargar la cartelera', 'Revisa tu conexión y vuelve a cargar la página.', `<a class="boton" href="${FACEBOOK}">Ver Facebook del teatro</a>`);
    return;
  }
  $('#aviso-demo').hidden = !demo;
  categorias = [...new Set(funciones.map(f => f.categoria).filter(Boolean))].sort();
  const opciones = (s, l) => l.forEach(x => $(s).add(new Option(x, x)));
  opciones('#f-categoria', [...new Set(proximas().map(f => f.categoria).filter(Boolean))].sort());
  opciones('#f-sala', [...new Set(proximas().map(f => f.sala).filter(Boolean))].sort());
  const ref = (proximas()[0]?.fecha || hoyCusco()).split('-').map(Number); mes = [ref[0], ref[1]];
  pintarProxima(); pintarLista(); pintarPasadas(); desdeHash();
  // Datos estructurados para que Google muestre las funciones
  const ev = demo ? [] : proximas().map(f => ({ '@context': 'https://schema.org', '@type': 'Event', name: f.titulo, startDate: f.fecha + (f.hora ? `T${f.hora}:00-05:00` : ''), eventStatus: 'https://schema.org/' + ({ cancelada: 'EventCancelled', postergada: 'EventPostponed' }[f.estado] || 'EventScheduled'), location: { '@type': 'Place', name: 'Teatro Municipal del Cusco', address: 'Calle Mesón de la Estrella 149, Cusco, Perú' } }));
  if (ev.length) document.head.append(Object.assign(document.createElement('script'), { type: 'application/ld+json', textContent: JSON.stringify(ev) }));
})();
