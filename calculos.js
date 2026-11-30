// Regalos · cálculos y cambios de los datos. Sin pantalla: lo usan la app (index.html) y las pruebas
// (TZ=America/Santiago node --test pruebas/*.test.js). Los datos viven en regalos.json de pablocarvallo/datos; las fotos,
// una por archivo, en regalos/fotos/<id>.json.

export const VERSION = '1.0.0';

/* ---------- Fechas: claves «AAAA-MM-DD» en la hora del iPhone (Chile) ---------- */
const pad = (n) => (n < 10 ? '0' : '') + n;
const utc = (k) => { const p = String(k).split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); };
export function diaDe(d) { const x = new Date(d); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); }
export function sumarDias(k, n) { const d = new Date(utc(k) + n * 86400000); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
export function esFecha(k) { return /^\d{4}-\d{2}-\d{2}$/.test(String(k)) && sumarDias(k, 0) === k; }
export function dias(a, b) { return Math.round((utc(b) - utc(a)) / 86400000); }
export function diaSemana(k) { return new Date(utc(k)).getUTCDay(); }
const ultimoDia = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();   // m de 1 a 12
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const ORDINAL = ['', 'primer', 'segundo', 'tercer', 'cuarto', 'último'];
export const nombreDia = (k) => DIAS[diaSemana(k)];
export const mesCorto = (k) => MES[+k.split('-')[1] - 1];
export const fechaCorta = (k) => { const p = k.split('-'); return (+p[2]) + ' ' + MES[+p[1] - 1]; };
export const fechaLarga = (k, hoy) => { const p = k.split('-'); return (+p[2]) + ' de ' + MESES[+p[1] - 1] + (hoy && hoy.slice(0, 4) === p[0] ? '' : ' de ' + p[0]); };
export const diaMes = (dm) => { const p = String(dm).split('-'); return (+p[1]) + ' de ' + MESES[+p[0] - 1]; };   // «03-14» → 14 de marzo
export const plural = (n, uno, varios) => (n === 1 ? uno : varios);
export const pesos = (n) => '$\u00a0' + String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');   // espacio sin corte
const copiar = (o) => JSON.parse(JSON.stringify(o));
export function nuevoId(letra) { return letra + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
export function esDiaMes(dm) {
  const m = /^(\d{2})-(\d{2})$/.exec(String(dm || ''));
  return !!m && +m[1] >= 1 && +m[1] <= 12 && +m[2] >= 1 && +m[2] <= ultimoDia(2024, +m[1]);   // 2024: acepta el 29 de febrero
}

/* ---------- Plantilla (lo que hay en pablocarvallo/datos al empezar) ---------- */
// personas: { id, nombre, tipo: 'persona' | 'yo', cumple: 'MM-DD' | null, presupuesto: { anual, ocasiones: { id: monto } }, oculta }
// ocasiones: { id, nombre, fecha: { tipo: 'cumple' | 'fija' (dia, mes) | 'semana' (n, dia, mes) | 'ninguna' }, para: [ids] | null }
// regalos: { id, persona, titulo, tienda, url, precio, foto, ocasion, anio, estado, creado, comprado, entregado, nota }
//   estado: 'idea' | 'comprado' | 'entregado' (para las personas) o 'idea' | 'recibido' (para «Yo»)
export const PLANTILLA = {
  version: 1,
  personas: [
    { id: 'flor', nombre: 'Flor', tipo: 'persona', cumple: null, presupuesto: null, oculta: false },
    { id: 'piti', nombre: 'Piti', tipo: 'persona', cumple: null, presupuesto: null, oculta: false },
    { id: 'emi', nombre: 'Emi', tipo: 'persona', cumple: null, presupuesto: null, oculta: false },
    { id: 'yo', nombre: 'Yo', tipo: 'yo', cumple: null, presupuesto: null, oculta: false },
  ],
  ocasiones: [
    { id: 'cumple', nombre: 'Cumpleaños', fecha: { tipo: 'cumple' }, para: null },
    { id: 'navidad', nombre: 'Navidad', fecha: { tipo: 'fija', dia: 25, mes: 12 }, para: null },
    { id: 'aniversario', nombre: 'Aniversario', fecha: { tipo: 'ninguna' }, para: null },
    { id: 'madre', nombre: 'Día de la Madre', fecha: { tipo: 'semana', n: 2, dia: 0, mes: 5 }, para: null },
    { id: 'ninguna', nombre: 'Sin ocasión', fecha: { tipo: 'ninguna' }, para: null },
  ],
  regalos: [],
  compartir: { activo: false, token: null, nombre: 'Pablo' },
};
export const FIJAS = ['cumple', 'ninguna'];   // ocasiones que no se pueden borrar ni cambiar de tipo
export const ESTADOS = { idea: 'Idea', comprado: 'Comprado', entregado: 'Entregado', recibido: 'Recibido' };
export const ESTADOS_PERSONA = ['idea', 'comprado', 'entregado'];
export const ESTADOS_YO = ['idea', 'recibido'];

export function normalizar(d) {
  const x = copiar(d && typeof d === 'object' ? d : PLANTILLA);
  x.personas = Array.isArray(x.personas) && x.personas.length ? x.personas : copiar(PLANTILLA.personas);
  x.ocasiones = Array.isArray(x.ocasiones) && x.ocasiones.length ? x.ocasiones : copiar(PLANTILLA.ocasiones);
  for (const id of FIJAS) if (!x.ocasiones.some((o) => o.id === id)) x.ocasiones.push(copiar(PLANTILLA.ocasiones.find((o) => o.id === id)));
  x.regalos = Array.isArray(x.regalos) ? x.regalos : [];
  x.compartir = Object.assign({ activo: false, token: null, nombre: 'Pablo' }, x.compartir || {});
  return x;
}
export const persona = (d, id) => (d.personas || []).find((p) => p.id === id) || null;
export const ocasion = (d, id) => (d.ocasiones || []).find((o) => o.id === id) || null;
export const visibles = (d) => (d.personas || []).filter((p) => !p.oculta);
export const yoDe = (d) => (d.personas || []).find((p) => p.tipo === 'yo') || null;
export const esYo = (d, id) => { const p = persona(d, id); return !!p && p.tipo === 'yo'; };
export const estadosDe = (d, personaId) => (esYo(d, personaId) ? ESTADOS_YO : ESTADOS_PERSONA);
export const esCompra = (r) => r.estado === 'comprado' || r.estado === 'entregado';
export function nombreOcasion(d, r) {
  const o = ocasion(d, r.ocasion);
  if (!o || o.id === 'ninguna') return '';
  return o.nombre + (r.anio ? ' ' + r.anio : '');
}

/* ---------- Fechas de las ocasiones ---------- */
// Día n (1 a 4; 5 = el último) del día de la semana dado (0 = domingo) en un mes y año
export function enesimoDia(anio, mes, dia, n) {
  if (n >= 5) {
    const u = ultimoDia(anio, mes), k = anio + '-' + pad(mes) + '-' + pad(u);
    return sumarDias(k, -((diaSemana(k) - dia + 7) % 7));
  }
  const k1 = anio + '-' + pad(mes) + '-01';
  return sumarDias(k1, (dia - diaSemana(k1) + 7) % 7 + (n - 1) * 7);
}
// Fecha de una ocasión en un año dado (para una persona, si es su cumpleaños); null si no tiene fecha
export function fechaEnAnio(o, p, anio) {
  const f = (o && o.fecha) || { tipo: 'ninguna' };
  if (f.tipo === 'cumple') {
    if (!p || !esDiaMes(p.cumple)) return null;
    const [m, dd] = p.cumple.split('-').map(Number);
    return anio + '-' + pad(m) + '-' + pad(Math.min(dd, ultimoDia(anio, m)));   // 29 de febrero → 28 en años no bisiestos
  }
  if (f.tipo === 'fija' && f.mes >= 1 && f.mes <= 12 && f.dia >= 1) return anio + '-' + pad(f.mes) + '-' + pad(Math.min(f.dia, ultimoDia(anio, f.mes)));
  if (f.tipo === 'semana' && f.mes >= 1 && f.mes <= 12 && f.dia >= 0 && f.dia <= 6 && f.n >= 1) return enesimoDia(anio, f.mes, f.dia, f.n);
  return null;
}
// Próxima vez (hoy o después)
export function proximaFecha(o, p, hoy) {
  const y = +hoy.slice(0, 4);
  const a = fechaEnAnio(o, p, y);
  if (!a) return null;
  return a >= hoy ? a : fechaEnAnio(o, p, y + 1);
}
export function textoFecha(o) {
  const f = (o && o.fecha) || {};
  if (f.tipo === 'cumple') return 'El cumpleaños de cada persona';
  if (f.tipo === 'fija') return f.dia + ' de ' + MESES[f.mes - 1];
  if (f.tipo === 'semana') return cap1(ORDINAL[f.n]) + ' ' + DIAS[f.dia] + ' de ' + MESES[f.mes - 1];
  return 'Sin fecha';
}
export const cap1 = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

// Año que corresponde a un regalo nuevo: el de la próxima vez que llega esa ocasión para esa persona
export function anioSugerido(d, personaId, ocasionId, hoy) {
  const f = proximaFecha(ocasion(d, ocasionId), persona(d, personaId), hoy);
  return f ? +f.slice(0, 4) : +hoy.slice(0, 4);
}
// Año de un regalo para los totales: el de su ocasión; si no tiene, el de la compra o el de cuando se anotó
export function anioDe(r) {
  if (r.anio) return +r.anio;
  const k = r.comprado || r.recibido || r.creado;
  return esFecha(k) ? +k.slice(0, 4) : null;
}

/* ---------- Totales ---------- */
export function regalosDe(d, personaId) { return (d.regalos || []).filter((r) => r.persona === personaId); }
export function gastoPersona(d, personaId, anio) {
  const regs = regalosDe(d, personaId);
  const delAnio = regs.filter((r) => esCompra(r) && anioDe(r) === anio);
  const porOcasion = {};
  let total = 0, sinPrecio = 0;
  for (const r of delAnio) {
    const o = r.ocasion || 'ninguna';
    if (!porOcasion[o]) porOcasion[o] = { total: 0, n: 0 };
    porOcasion[o].n++;
    if (r.precio > 0) { total += r.precio; porOcasion[o].total += r.precio; } else sinPrecio++;
  }
  return {
    total, sinPrecio, porOcasion,
    compras: delAnio.length,
    porEntregar: regs.filter((r) => r.estado === 'comprado').length,
    entregados: delAnio.filter((r) => r.estado === 'entregado').length,
    ideas: regs.filter((r) => r.estado === 'idea').length,
    recibidos: regs.filter((r) => r.estado === 'recibido' && anioDe(r) === anio).length,
  };
}
// Total del año en todas las personas (sin «Yo», que son regalos para uno mismo)
export function totalAnio(d, anio) {
  const r = { total: 0, compras: 0, porEntregar: 0, ideas: 0, sinPrecio: 0 };
  for (const p of d.personas || []) {
    if (p.tipo === 'yo') continue;
    const g = gastoPersona(d, p.id, anio);
    r.total += g.total; r.compras += g.compras; r.porEntregar += g.porEntregar; r.ideas += g.ideas; r.sinPrecio += g.sinPrecio;
  }
  return r;
}
// Años con compras o recibidos, más el actual, del más nuevo al más antiguo
export function anios(d, hoy) {
  const s = new Set([+hoy.slice(0, 4)]);
  for (const r of d.regalos || []) if (r.estado !== 'idea') { const a = anioDe(r); if (a) s.add(a); }
  return Array.from(s).sort((a, b) => b - a);
}

/* ---------- Presupuestos ---------- */
const tonoDe = (avance) => (avance > 1 ? 'neg' : avance >= 0.9 ? 'aviso' : '');
export function presupuesto(d, personaId, anio) {
  const p = persona(d, personaId), b = (p && p.presupuesto) || {};
  const g = gastoPersona(d, personaId, anio);
  const anual = b.anual > 0 ? { limite: b.anual, gastado: g.total, avance: g.total / b.anual, queda: b.anual - g.total } : null;
  if (anual) anual.tono = tonoDe(anual.avance);
  const ocasiones = Object.keys(b.ocasiones || {}).filter((id) => b.ocasiones[id] > 0 && ocasion(d, id)).map((id) => {
    const lim = b.ocasiones[id], gas = (g.porOcasion[id] || { total: 0 }).total;
    return { id, limite: lim, gastado: gas, avance: gas / lim, queda: lim - gas, tono: tonoDe(gas / lim) };
  });
  return { anual, ocasiones };
}

/* ---------- Próximas fechas y avisos ---------- */
// Cada fecha: { clave, ocasion, titulo, fecha, faltan, personas: [ids], anio, estado: [{ persona, compras, ideas }], tono }
// tono: '' (con tiempo o listo), 'aviso' (14 días o menos y falta regalo), 'neg' (7 días o menos y falta regalo)
export function fechasProximas(d, hoy, hasta = 366) {
  const out = [];
  const vis = visibles(d);
  for (const o of d.ocasiones || []) {
    const tipo = (o.fecha || {}).tipo;
    if (tipo === 'ninguna' || !tipo) continue;
    if (tipo === 'cumple') {
      for (const p of vis) {
        const f = proximaFecha(o, p, hoy);
        if (f) out.push({ clave: 'cumple:' + p.id, ocasion: o.id, titulo: p.tipo === 'yo' ? 'Mi cumpleaños' : 'Cumpleaños de ' + p.nombre, fecha: f, personas: [p.id] });
      }
      continue;
    }
    const f = proximaFecha(o, null, hoy);
    const ps = (o.para && o.para.length ? o.para : vis.map((p) => p.id)).filter((id) => vis.some((p) => p.id === id));
    if (f && ps.length) out.push({ clave: o.id, ocasion: o.id, titulo: o.nombre, fecha: f, personas: ps });
  }
  for (const e of out) {
    e.faltan = dias(hoy, e.fecha);
    e.anio = +e.fecha.slice(0, 4);
    e.estado = e.personas.map((pid) => {
      const regs = regalosDe(d, pid).filter((r) => r.ocasion === e.ocasion && (anioDe(r) === e.anio || r.estado === 'idea'));
      return { persona: pid, yo: esYo(d, pid), compras: regs.filter((r) => esCompra(r) && anioDe(r) === e.anio).length, recibidos: regs.filter((r) => r.estado === 'recibido').length, ideas: regs.filter((r) => r.estado === 'idea').length };
    });
    const faltaRegalo = e.estado.filter((x) => !x.yo && !x.compras);
    e.faltaPara = faltaRegalo.map((x) => x.persona);
    e.listo = e.estado.some((x) => !x.yo) && !faltaRegalo.length;
    e.tono = faltaRegalo.length && e.faltan <= 7 ? 'neg' : faltaRegalo.length && e.faltan <= 14 ? 'aviso' : '';
  }
  return out.filter((e) => e.faltan <= hasta).sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.titulo.localeCompare(b.titulo)));
}
export function avisos(d, hoy) { return fechasProximas(d, hoy, 14).filter((e) => e.tono); }

/* ---------- Listas ---------- */
const porFecha = (k) => (a, b) => String(b[k] || b.creado || '').localeCompare(String(a[k] || a.creado || '')) || String(b.id).localeCompare(String(a.id));
export function ideas(d, personaId) { return regalosDe(d, personaId).filter((r) => r.estado === 'idea').sort(porFecha('creado')); }
export function compras(d, personaId, anio) { return regalosDe(d, personaId).filter((r) => esCompra(r) && anioDe(r) === anio).sort(porFecha('comprado')); }
export function recibidos(d, personaId, anio) { return regalosDe(d, personaId).filter((r) => r.estado === 'recibido' && anioDe(r) === anio).sort(porFecha('recibido')); }
export function porEntregar(d) { return (d.regalos || []).filter((r) => r.estado === 'comprado' && !esYo(d, r.persona)).sort((a, b) => String(a.comprado || '').localeCompare(String(b.comprado || ''))); }

/* ---------- Cambios ---------- */
// Cada cambio es { id, tipo, …datos }. aplicar() lo aplica sobre el contenido del archivo y devuelve una copia.
// Si el guardado choca con el de otro dispositivo, la app vuelve a leer el archivo y aplica de nuevo los cambios
// pendientes. Los últimos ids aplicados quedan en «ultimos_cambios» para no aplicar dos veces el mismo.
const MAX_IDS = 40;
export function aplicar(contenido, cambio) {
  const d = normalizar(contenido);
  d.ultimos_cambios = Array.isArray(d.ultimos_cambios) ? d.ultimos_cambios : [];
  if (cambio.id && d.ultimos_cambios.includes(cambio.id)) return d;
  const f = CAMBIOS[cambio.tipo];
  if (!f) throw new Error('Cambio desconocido: ' + cambio.tipo);
  f(d, cambio);
  if (cambio.id) d.ultimos_cambios = d.ultimos_cambios.concat(cambio.id).slice(-MAX_IDS);
  return d;
}
function reemplazarPorId(lista, x) { const i = lista.findIndex((y) => y.id === x.id); if (i >= 0) lista[i] = x; else lista.push(x); }
const CAMBIOS = {
  guardarRegalo(d, { regalo }) { reemplazarPorId(d.regalos, regalo); },
  borrarRegalo(d, { ids }) { d.regalos = d.regalos.filter((r) => !ids.includes(r.id)); },
  guardarPersona(d, { persona: p }) { reemplazarPorId(d.personas, p); },
  // Solo se borra una persona sin regalos; con regalos se oculta
  borrarPersona(d, { personaId }) {
    const p = persona(d, personaId);
    if (!p || p.tipo === 'yo') return;
    if (d.regalos.some((r) => r.persona === personaId)) p.oculta = true;
    else d.personas = d.personas.filter((x) => x.id !== personaId);
    d.ocasiones.forEach((o) => { if (o.para) o.para = o.para.filter((id) => id !== personaId); });
  },
  guardarOcasion(d, { ocasion: o }) {
    const antes = ocasion(d, o.id);
    if (antes && FIJAS.includes(o.id)) o.fecha = antes.fecha;   // Cumpleaños y Sin ocasión no cambian de tipo
    reemplazarPorId(d.ocasiones, o);
  },
  // Los regalos de una ocasión borrada pasan a «Sin ocasión»
  borrarOcasion(d, { ocasionId }) {
    if (FIJAS.includes(ocasionId)) return;
    d.ocasiones = d.ocasiones.filter((o) => o.id !== ocasionId);
    d.regalos.forEach((r) => { if (r.ocasion === ocasionId) r.ocasion = 'ninguna'; });
    d.personas.forEach((p) => { if (p.presupuesto && p.presupuesto.ocasiones) delete p.presupuesto.ocasiones[ocasionId]; });
  },
  compartir(d, { compartir }) { d.compartir = Object.assign({}, d.compartir, compartir); },
  reemplazar(d, { datos }) {
    const n = normalizar(datos);
    d.personas = n.personas; d.ocasiones = n.ocasiones; d.regalos = n.regalos;
    d.compartir = Object.assign({}, n.compartir, { token: d.compartir.token, activo: d.compartir.activo });   // el enlace vigente se mantiene
  },
};

/* ---------- Revisión de un regalo antes de guardarlo ---------- */
export function revisarRegalo(d, r) {
  if (!String(r.titulo || '').trim()) return 'Escribe qué es el regalo.';
  if (!persona(d, r.persona)) return 'Elige para quién es.';
  if (!estadosDe(d, r.persona).includes(r.estado)) return 'Elige el estado.';
  if (r.precio != null && !(Number.isInteger(r.precio) && r.precio > 0 && r.precio < 1e9)) return 'Revisa el precio.';
  if (r.url && !/^https?:\/\/\S+\.\S+/.test(r.url)) return 'El link debe empezar con https://';
  if (!ocasion(d, r.ocasion)) return 'Elige la ocasión.';
  if (esCompra(r) && !esFecha(r.comprado)) return 'Indica la fecha de compra.';
  return null;
}

/* ---------- Respaldo ---------- */
export function respaldo(d) { const x = normalizar(d); delete x.ultimos_cambios; return JSON.stringify({ app: 'regalos', version: 1, fecha: new Date().toISOString(), datos: x }); }
export function leerRespaldo(texto) {
  let r;
  try { r = JSON.parse(String(texto || '').trim()); } catch (e) { return { error: 'El texto no es un respaldo de Regalos. Cópialo de nuevo.' }; }
  const datos = r && r.app === 'regalos' ? r.datos : r;
  if (!datos || !Array.isArray(datos.regalos) || !Array.isArray(datos.personas)) return { error: 'El texto no es un respaldo de Regalos. Cópialo de nuevo.' };
  const n = normalizar(datos);
  return { datos: n, resumen: n.regalos.length + ' ' + plural(n.regalos.length, 'regalo', 'regalos') + ' y ' + n.personas.length + ' ' + plural(n.personas.length, 'persona', 'personas') };
}

/* ---------- Precio escrito a mano ---------- */
export function precioDe(v) { const s = String(v == null ? '' : v).replace(/[.\s$]/g, ''); return /^\d+$/.test(s) && +s > 0 ? +s : null; }
export const precioTexto = (n) => (n ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '');
// Nombre de la tienda a partir del link
export function tiendaDeUrl(url) {
  try {
    const h = new URL(url).hostname.replace(/^www\d?\./, '').replace(/^(m|articulo|listado|producto|tienda)\./, '');
    const partes = h.split('.');
    const base = partes.length > 2 && /^(com|co|org|net|gob)$/.test(partes[partes.length - 2]) ? partes[partes.length - 3] : partes[partes.length - 2] || h;
    const nombres = { mercadolibre: 'Mercado Libre', falabella: 'Falabella', paris: 'Paris', ripley: 'Ripley', lider: 'Lider', amazon: 'Amazon', aliexpress: 'AliExpress', lapolar: 'La Polar', sodimac: 'Sodimac', pcfactory: 'PC Factory', buscalibre: 'Buscalibre', hm: 'H&M', ikea: 'IKEA' };
    return nombres[base] || cap1(base);
  } catch (e) { return ''; }
}
