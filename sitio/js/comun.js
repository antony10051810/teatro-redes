// Funciones compartidas por el sitio y el panel.
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const ESTADOS = { programada: 'Programada', agotada: 'Entradas agotadas', postergada: 'Postergada', cancelada: 'Cancelada' };
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
const partes = f => { const [a, m, d] = f.split('-').map(Number); return { a, m, d, dia: DIAS[new Date(a, m - 1, d).getDay()] }; };
const fechaLarga = f => { const p = partes(f); return `${mayus(p.dia)} ${p.d} de ${MESES[p.m - 1]} de ${p.a}`; };
const horaTexto = h => { if (!h) return ''; const [x, y] = h.split(':').map(Number); return `${x % 12 || 12}:${String(y).padStart(2, '0')} ${x < 12 ? 'a.' : 'p.'} m.`; };
// Solo se aceptan enlaces http(s), para que un dato mal cargado no ejecute código.
const enlaceSeguro = u => /^https?:\/\//i.test(u || '') ? u : '';
const aficheSeguro = u => /^(https:\/\/|afiches\/|img\/)/i.test(u || '') ? u : '';
// Fecha y hora actuales en Cusco, sin depender del reloj de zona del visitante.
const ahoraCusco = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima', dateStyle: 'short', timeStyle: 'short' }).format(new Date());
const hoyCusco = () => ahoraCusco().slice(0, 10);
const ordenar = l => l.sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')));
