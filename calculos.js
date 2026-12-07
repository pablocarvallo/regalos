// Regalos · cálculos y cambios de los datos. Sin pantalla: lo usan la app (index.html) y las pruebas
// (TZ=America/Santiago node --test pruebas/*.test.js).
//
// Regalos es compartido entre Pablo, Flor, Piti y Emi (códigos fijos: pablo, flor, piti, emi). En pablocarvallo/datos,
// a través de /api/regalos de domesticas-api: cada persona tiene su archivo (regalos/<código>.json) con sus ideas y
// compras y sus presupuestos, y todos comparten regalos/comun.json (cumpleaños y ocasiones). Cada una ve lo suyo y las
// listas de deseos de las demás (lo que cada una anota para sí misma), marcadas «tomada» si otra persona ya decidió
// regalarla. Los nombres de las personas son solo de cada teléfono: el sistema usa siempre los códigos.

export const VERSION = '2.2.0';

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

/* ---------- Personas, archivos y vista ---------- */
export const PERSONAS = ['pablo', 'flor', 'piti', 'emi'];
export const NOMBRES = { pablo: 'Pablo', flor: 'Flor', piti: 'Piti', emi: 'Emi' };
// comun:  { personas: [{ id, cumple: 'MM-DD' | null }], ocasiones: [{ id, nombre, fecha, para: [códigos] | null }] }
//   fecha: { tipo: 'cumple' | 'fija' (dia, mes) | 'semana' (n, dia, mes) | 'ninguna' }
// mios:   { regalos: [...], presupuestos: { código: { anual, ocasiones: { id: monto } } } }
// regalo: { id, persona, titulo, tienda, url, precio, foto, ocasion, anio, estado, creado, comprado, entregado, recibido,
//           nota, lugar, origen: { autor, id } | null }   origen: la idea de la lista de deseos de otra persona que se regala
//   lugar: dónde queda guardado el regalo comprado (cajón, bodega…); opcional, solo texto
//   estado: 'idea' | 'comprado' | 'entregado' (para otra persona) o 'idea' | 'recibido' (para uno mismo)
// deseo (de otra persona, solo lectura): { id, autor, persona, titulo, tienda, url, precio, foto, ocasion, anio, nota, tomada }
export const OCASIONES = [
  { id: 'cumple', nombre: 'Cumpleaños', fecha: { tipo: 'cumple' }, para: null },
  { id: 'navidad', nombre: 'Navidad', fecha: { tipo: 'fija', dia: 25, mes: 12 }, para: null },
  { id: 'aniversario', nombre: 'Aniversario', fecha: { tipo: 'ninguna' }, para: ['flor', 'pablo'] },
  { id: 'madre', nombre: 'Día de la Madre', fecha: { tipo: 'semana', n: 2, dia: 0, mes: 5 }, para: ['flor'] },
  { id: 'ninguna', nombre: 'Sin ocasión', fecha: { tipo: 'ninguna' }, para: null },
];
export const FIJAS = ['cumple', 'ninguna'];   // ocasiones que no se pueden borrar ni cambiar de tipo
export const ESTADOS = { idea: 'Idea', comprado: 'Comprado', entregado: 'Entregado', recibido: 'Recibido' };
export const ESTADOS_PERSONA = ['idea', 'comprado', 'entregado'];
export const ESTADOS_YO = ['idea', 'recibido'];

export function normalizarComun(c) {
  const x = copiar(c && typeof c === 'object' ? c : {});
  const cumple = new Map((Array.isArray(x.personas) ? x.personas : []).map((p) => [p.id, p.cumple]));
  x.personas = PERSONAS.map((id) => ({ id, cumple: esDiaMes(cumple.get(id)) ? cumple.get(id) : null }));
  x.ocasiones = Array.isArray(x.ocasiones) && x.ocasiones.length ? x.ocasiones : copiar(OCASIONES);
  for (const id of FIJAS) if (!x.ocasiones.some((o) => o.id === id)) x.ocasiones.push(copiar(OCASIONES.find((o) => o.id === id)));
  x.version = 2;
  return x;
}
export function normalizarMios(m) {
  const x = copiar(m && typeof m === 'object' ? m : {});
  x.regalos = Array.isArray(x.regalos) ? x.regalos : [];
  x.presupuestos = x.presupuestos && typeof x.presupuestos === 'object' ? x.presupuestos : {};
  x.version = 2;
  return x;
}
// Todo lo que la app necesita, armado desde lo que entrega /api/regalos más los nombres de este teléfono.
// personas: las otras tres en orden fijo y al final «Yo» (tipo 'yo', con nombre «Yo»).
export function armar(yo, comun, mios, deseos, nombres) {
  const c = normalizarComun(comun), m = normalizarMios(mios);
  const nom = (id) => String((nombres || {})[id] || '').trim() || NOMBRES[id];
  const orden = PERSONAS.filter((id) => id !== yo).concat(yo);
  return {
    yo, miNombre: nom(yo),
    personas: orden.map((id) => ({ id, nombre: id === yo ? 'Yo' : nom(id), tipo: id === yo ? 'yo' : 'persona', cumple: c.personas.find((p) => p.id === id).cumple, presupuesto: id === yo ? null : m.presupuestos[id] || null })),
    ocasiones: c.ocasiones,
    regalos: m.regalos,
    deseos: (deseos || []).filter((x) => x.autor !== yo && PERSONAS.includes(x.autor)),
    comun: c, mios: m,
  };
}
export const persona = (d, id) => (d.personas || []).find((p) => p.id === id) || null;
export const ocasion = (d, id) => (d.ocasiones || []).find((o) => o.id === id) || null;
export const visibles = (d) => d.personas || [];
export const yoDe = (d) => (d.personas || []).find((p) => p.tipo === 'yo') || null;
export const esYo = (d, id) => { const p = persona(d, id); return !!p && p.tipo === 'yo'; };
export const estadosDe = (d, personaId) => (esYo(d, personaId) ? ESTADOS_YO : ESTADOS_PERSONA);
export const esCompra = (r) => r.estado === 'comprado' || r.estado === 'entregado';
export function nombreOcasion(d, r) {
  const o = ocasion(d, r.ocasion);
  if (!o || o.id === 'ninguna') return '';
  return o.nombre + (r.anio ? ' ' + r.anio : '');
}
// Lista de deseos de una persona, con lo que corresponde a quien mira: «mio» si la regala él mismo
export function deseosDe(d, personaId) {
  return (d.deseos || []).filter((x) => x.autor === personaId).map((x) => {
    const mio = (d.regalos || []).find((r) => r.origen && r.origen.autor === x.autor && r.origen.id === x.id) || null;
    return Object.assign({}, x, { mio });
  }).sort((a, b) => String(b.creado || '').localeCompare(String(a.creado || '')) || String(b.id).localeCompare(String(a.id)));
}
// Un regalo propio a partir de una idea de la lista de deseos de otra persona
export function regaloDesdeDeseo(d, x, hoy, fotoNueva) {
  const oc = ocasion(d, x.ocasion) ? x.ocasion : 'ninguna';
  return {
    id: nuevoId('r'), persona: x.autor, titulo: x.titulo, tienda: x.tienda || '', url: x.url || '', precio: x.precio || null, foto: fotoNueva || null,
    ocasion: oc, anio: oc === 'ninguna' ? +hoy.slice(0, 4) : x.anio && x.anio >= +hoy.slice(0, 4) ? x.anio : anioSugerido(d, x.autor, oc, hoy),
    estado: 'idea', creado: hoy, comprado: null, entregado: null, recibido: null, nota: '', origen: { autor: x.autor, id: x.id },
  };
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
    const ps = (o.para && o.para.length ? o.para : vis.map((p) => p.id)).filter((id) => vis.some((p) => p.id === id && p.tipo !== 'yo'));   // nadie se regala a sí mismo
    if (f && ps.length) out.push({ clave: o.id, ocasion: o.id, titulo: o.nombre, fecha: f, personas: ps });
  }
  for (const e of out) {
    e.faltan = dias(hoy, e.fecha);
    e.anio = +e.fecha.slice(0, 4);
    e.estado = e.personas.map((pid) => {
      const regs = regalosDe(d, pid).filter((r) => r.ocasion === e.ocasion && (anioDe(r) === e.anio || r.estado === 'idea'));
      const quiere = (d.deseos || []).filter((x) => x.autor === pid && x.ocasion === e.ocasion).length;
      return { persona: pid, yo: esYo(d, pid), compras: regs.filter((r) => esCompra(r) && anioDe(r) === e.anio).length, recibidos: regs.filter((r) => r.estado === 'recibido').length, ideas: regs.filter((r) => r.estado === 'idea').length, quiere };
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
// Regalos comprados o entregados para otras personas, del más reciente al más antiguo (la pestaña «Comprados»)
export function comprados(d) { return (d.regalos || []).filter((r) => esCompra(r) && !esYo(d, r.persona)).sort(porFecha('comprado')); }
export function porEntregar(d) { return (d.regalos || []).filter((r) => r.estado === 'comprado' && !esYo(d, r.persona)).sort((a, b) => String(a.comprado || '').localeCompare(String(b.comprado || ''))); }

/* ---------- Cambios ---------- */
// Cada cambio es { id, tipo, …datos } y va a un archivo: 'mios' (lo propio) o 'comun' (cumpleaños y ocasiones).
// aplicar() lo aplica sobre el contenido del archivo y devuelve una copia. Si el guardado choca con el de otro teléfono,
// la app vuelve a leer y aplica de nuevo los pendientes. Los últimos ids aplicados quedan en «ultimos_cambios» para no
// aplicar dos veces el mismo.
const MAX_IDS = 40;
export const ARCHIVO_DE = { guardarRegalo: 'mios', borrarRegalo: 'mios', presupuesto: 'mios', reemplazar: 'mios', cumple: 'comun', guardarOcasion: 'comun', borrarOcasion: 'comun' };
export function aplicar(contenido, cambio) {
  const archivo = ARCHIVO_DE[cambio.tipo];
  if (!archivo) throw new Error('Cambio desconocido: ' + cambio.tipo);
  const d = archivo === 'comun' ? normalizarComun(contenido) : normalizarMios(contenido);
  d.ultimos_cambios = Array.isArray(d.ultimos_cambios) ? d.ultimos_cambios : [];
  if (cambio.id && d.ultimos_cambios.includes(cambio.id)) return d;
  CAMBIOS[cambio.tipo](d, cambio);
  if (cambio.id) d.ultimos_cambios = d.ultimos_cambios.concat(cambio.id).slice(-MAX_IDS);
  return d;
}
function reemplazarPorId(lista, x) { const i = lista.findIndex((y) => y.id === x.id); if (i >= 0) lista[i] = x; else lista.push(x); }
const CAMBIOS = {
  guardarRegalo(d, { regalo }) { reemplazarPorId(d.regalos, regalo); },
  borrarRegalo(d, { ids }) { d.regalos = d.regalos.filter((r) => !ids.includes(r.id)); },
  presupuesto(d, { personaId, presupuesto }) { if (presupuesto) d.presupuestos[personaId] = presupuesto; else delete d.presupuestos[personaId]; },
  reemplazar(d, { datos }) { const n = normalizarMios(datos); d.regalos = n.regalos; d.presupuestos = n.presupuestos; },
  cumple(d, { personaId, cumple }) { const p = d.personas.find((x) => x.id === personaId); if (p) p.cumple = esDiaMes(cumple) ? cumple : null; },
  guardarOcasion(d, { ocasion: o }) {
    const antes = d.ocasiones.find((x) => x.id === o.id);
    if (antes && FIJAS.includes(o.id)) o.fecha = antes.fecha;   // Cumpleaños y Sin ocasión no cambian de tipo
    if (o.para) o.para = o.para.filter((x) => PERSONAS.includes(x));
    reemplazarPorId(d.ocasiones, o);
  },
  // Los regalos de una ocasión borrada se muestran como «Sin ocasión»
  borrarOcasion(d, { ocasionId }) { if (!FIJAS.includes(ocasionId)) d.ocasiones = d.ocasiones.filter((o) => o.id !== ocasionId); },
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

/* ---------- Respaldo (lo propio: regalos y presupuestos) ---------- */
export function respaldo(d) { const x = normalizarMios(d.mios); delete x.ultimos_cambios; return JSON.stringify({ app: 'regalos', version: 2, de: d.yo, fecha: new Date().toISOString(), datos: x }); }
export function leerRespaldo(texto, yo) {
  let r;
  try { r = JSON.parse(String(texto || '').trim()); } catch (e) { return { error: 'El texto no es un respaldo de Regalos. Cópialo de nuevo.' }; }
  if (!r || r.app !== 'regalos' || !r.datos || !Array.isArray(r.datos.regalos)) return { error: 'El texto no es un respaldo de Regalos. Cópialo de nuevo.' };
  if (r.version === 2 && r.de && r.de !== yo) return { error: 'Ese respaldo es de otra persona.' };
  const n = normalizarMios(r.datos);
  if (r.version !== 2) n.regalos = n.regalos.map((x) => Object.assign({}, x, { persona: x.persona === 'yo' ? yo : x.persona, origen: null })).filter((x) => PERSONAS.includes(x.persona));
  return { datos: n, resumen: n.regalos.length + ' ' + plural(n.regalos.length, 'regalo', 'regalos') };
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
