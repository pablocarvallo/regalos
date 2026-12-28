// Pruebas de los cálculos de Regalos. Correr con: TZ=America/Santiago node --test pruebas/*.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../calculos.js';

const regalo = (x) => Object.assign({ id: C.nuevoId('r'), persona: 'flor', titulo: 'Regalo', tienda: '', url: '', precio: null, foto: null, ocasion: 'ninguna', anio: 2026, estado: 'idea', creado: '2026-11-01', comprado: null, entregado: null, recibido: null, nota: '', origen: null }, x);
// Vista de una persona: sus regalos, sus presupuestos, los cumpleaños comunes y los deseos de las demás
function vista({ yo = 'pablo', regalos = [], presupuestos = {}, cumples = {}, deseos = [], nombres = {}, ocasiones } = {}) {
  let mios = C.normalizarMios({ presupuestos });
  for (const r of regalos) mios = C.aplicar(mios, { id: C.nuevoId('k'), tipo: 'guardarRegalo', regalo: regalo(r) });
  const comun = C.normalizarComun({ personas: Object.entries(cumples).map(([id, cumple]) => ({ id, cumple })), ocasiones });
  return C.armar(yo, comun, mios, deseos, nombres);
}
const deseo = (x) => Object.assign({ id: C.nuevoId('d'), titulo: 'Deseo', tienda: '', url: '', precio: null, foto: null, ocasion: 'ninguna', anio: null, nota: '', creado: '2026-11-10', tomada: false }, x, { persona: x.autor });

test('Cada versión tiene las otras tres personas y al final «Yo»', () => {
  const d = vista({ yo: 'flor', nombres: { flor: 'Mamá', piti: 'Majo', emi: 'Memi' } });
  assert.deepEqual(d.personas.map((p) => [p.id, p.nombre, p.tipo]), [['pablo', 'Pablo', 'persona'], ['piti', 'Majo', 'persona'], ['emi', 'Memi', 'persona'], ['flor', 'Yo', 'yo']]);
  assert.equal(d.miNombre, 'Mamá');
  assert.equal(C.yoDe(d).id, 'flor');
  assert.deepEqual(d.ocasiones.map((o) => o.nombre), ['Cumpleaños', 'Navidad', 'Aniversario', 'Día de la Madre', 'Sin ocasión']);
  assert.deepEqual(C.normalizarComun({ personas: [{ id: 'abuela', cumple: '01-01' }, { id: 'emi', cumple: '99-99' }] }).personas.map((p) => [p.id, p.cumple]), [['pablo', null], ['flor', null], ['piti', null], ['emi', null]]);
});

test('Fechas de las ocasiones: fija, n-ésimo domingo, último y cumpleaños', () => {
  const d = vista();
  assert.equal(C.fechaEnAnio(C.ocasion(d, 'madre'), null, 2026), '2026-05-10');
  assert.equal(C.fechaEnAnio(C.ocasion(d, 'madre'), null, 2027), '2027-05-09');
  assert.equal(C.enesimoDia(2026, 6, 0, 3), '2026-06-21');
  assert.equal(C.enesimoDia(2026, 11, 4, 5), '2026-11-26');
  assert.equal(C.proximaFecha(C.ocasion(d, 'navidad'), null, '2026-12-26'), '2027-12-25');
  assert.equal(C.proximaFecha(C.ocasion(d, 'cumple'), { cumple: '02-29' }, '2026-11-30'), '2027-02-28');
  assert.equal(C.proximaFecha(C.ocasion(d, 'cumple'), { cumple: '02-29' }, '2027-03-01'), '2028-02-29');
  assert.equal(C.textoFecha(C.ocasion(d, 'madre')), 'Segundo domingo de mayo');
});

test('Total gastado: solo lo que compra quien mira, por año de la ocasión; lo propio no suma', () => {
  const d = vista({ yo: 'pablo', regalos: [
    { persona: 'flor', estado: 'comprado', precio: 30000, ocasion: 'navidad', anio: 2026, comprado: '2026-11-20' },
    { persona: 'flor', estado: 'entregado', precio: 15990, ocasion: 'cumple', anio: 2026, comprado: '2026-03-01', entregado: '2026-03-10' },
    { persona: 'flor', estado: 'comprado', precio: 9990, ocasion: 'cumple', anio: 2027, comprado: '2026-12-20' },
    { persona: 'flor', estado: 'idea', precio: 80000 },
    { persona: 'piti', estado: 'comprado', precio: 20000, ocasion: 'navidad', anio: 2026, comprado: '2026-11-25' },
    { persona: 'pablo', estado: 'recibido', precio: 50000, ocasion: 'cumple', anio: 2026, recibido: '2026-06-01' },
  ] });
  const g = C.gastoPersona(d, 'flor', 2026);
  assert.deepEqual([g.total, g.compras, g.ideas, g.porEntregar], [45990, 2, 1, 2]);
  assert.equal(g.porOcasion.navidad.total, 30000);
  assert.equal(C.totalAnio(d, 2026).total, 65990);
  assert.deepEqual(C.anios(d, '2026-11-30'), [2027, 2026]);
  assert.equal(C.recibidos(d, 'pablo', 2026).length, 1);
});

test('Presupuestos personales, con aviso al 90 % y al excederlo', () => {
  const d = vista({ yo: 'piti', presupuestos: { emi: { anual: 100000, ocasiones: { navidad: 40000 } } }, regalos: [
    { persona: 'emi', estado: 'comprado', precio: 45000, ocasion: 'navidad', comprado: '2026-11-20' },
    { persona: 'emi', estado: 'comprado', precio: 50000, ocasion: 'cumple', comprado: '2026-01-20' },
  ] });
  const b = C.presupuesto(d, 'emi', 2026);
  assert.deepEqual([b.anual.gastado, b.anual.queda, b.anual.tono], [95000, 5000, 'aviso']);
  assert.deepEqual(b.ocasiones.map((o) => [o.id, o.tono]), [['navidad', 'neg']]);
  assert.equal(C.presupuesto(d, 'flor', 2026).anual, null);
  let m = C.aplicar(d.mios, { id: 'p1', tipo: 'presupuesto', personaId: 'emi', presupuesto: null });
  assert.deepEqual(m.presupuestos, {});
  m = C.aplicar(m, { id: 'p2', tipo: 'presupuesto', personaId: 'flor', presupuesto: { anual: 1000 } });
  assert.deepEqual(m.presupuestos.flor, { anual: 1000 });
});

test('Lista de deseos: la de cada persona, con lo que regala quien mira', () => {
  const x1 = deseo({ id: 'e1', autor: 'emi', titulo: 'Acuarelas', ocasion: 'navidad', anio: 2026, creado: '2026-11-02' });
  const x2 = deseo({ id: 'e2', autor: 'emi', titulo: 'Patines', tomada: true, creado: '2026-11-05' });
  const x3 = deseo({ id: 'f1', autor: 'flor', titulo: 'Perfume' });
  const d = vista({ yo: 'pablo', deseos: [x1, x2, x3, deseo({ autor: 'pablo' })], regalos: [{ id: 'mio1', persona: 'emi', titulo: 'Acuarelas', origen: { autor: 'emi', id: 'e1' } }] });
  const l = C.deseosDe(d, 'emi');
  assert.deepEqual(l.map((x) => x.titulo), ['Patines', 'Acuarelas']);
  assert.equal(l[0].tomada, true);
  assert.equal(l[1].mio.id, 'mio1');
  assert.equal(d.deseos.length, 3);   // nunca los propios como deseos ajenos
  const r = C.regaloDesdeDeseo(d, x1, '2026-11-30', 'fnueva');
  assert.deepEqual([r.persona, r.estado, r.ocasion, r.anio, r.foto, r.origen], ['emi', 'idea', 'navidad', 2026, 'fnueva', { autor: 'emi', id: 'e1' }]);
  const viejo = C.regaloDesdeDeseo(d, deseo({ autor: 'flor', ocasion: 'navidad', anio: 2024 }), '2026-11-30');
  assert.equal(viejo.anio, 2026);
});

test('Próximas fechas: nadie se regala a sí mismo y avisa si falta regalo', () => {
  const ani = { id: 'aniversario', nombre: 'Aniversario', fecha: { tipo: 'fija', dia: 14, mes: 12 }, para: ['flor', 'pablo'] };
  const base = { cumples: { emi: '12-05', flor: '12-10' }, ocasiones: [...C.OCASIONES.filter((o) => o.id !== 'aniversario'), ani] };
  const hoy = '2026-11-30';
  // Vista de Flor
  let f = C.fechasProximas(vista(Object.assign({ yo: 'flor' }, base)), hoy);
  assert.deepEqual(f.slice(0, 4).map((e) => [e.titulo, e.faltan, e.tono]), [['Cumpleaños de Emi', 5, 'neg'], ['Mi cumpleaños', 10, ''], ['Aniversario', 14, 'aviso'], ['Navidad', 25, '']]);
  assert.deepEqual(f.find((e) => e.ocasion === 'aniversario').personas, ['pablo']);
  assert.deepEqual(f.find((e) => e.ocasion === 'navidad').personas, ['pablo', 'piti', 'emi']);
  assert.ok(!f.some((e) => e.ocasion === 'madre' && e.personas.includes('flor')));
  // Vista de Piti: el Día de la Madre es para Flor
  f = C.fechasProximas(vista(Object.assign({ yo: 'piti' }, base)), hoy);
  assert.deepEqual(f.find((e) => e.ocasion === 'madre').personas, ['flor']);
  // Con regalo comprado ya no avisa
  const d = vista(Object.assign({ yo: 'flor', regalos: [{ persona: 'emi', estado: 'comprado', precio: 1, ocasion: 'cumple', anio: 2026, comprado: '2026-11-29' }] }, base));
  assert.deepEqual([C.fechasProximas(d, hoy)[0].tono, C.fechasProximas(d, hoy)[0].listo], ['', true]);
  assert.equal(C.avisos(d, hoy).length, 1);   // queda el aniversario
});

test('Cambios: cada uno a su archivo y una sola vez', () => {
  let m = C.normalizarMios(null);
  const c = { id: 'k9', tipo: 'guardarRegalo', regalo: regalo({ id: 'r9' }) };
  m = C.aplicar(C.aplicar(m, c), c);
  assert.equal(m.regalos.length, 1);
  assert.equal(C.aplicar(m, { id: 'k10', tipo: 'borrarRegalo', ids: ['r9'] }).regalos.length, 0);
  let k = C.normalizarComun(null);
  k = C.aplicar(k, { id: 'c1', tipo: 'cumple', personaId: 'piti', cumple: '12-08' });
  assert.equal(k.personas.find((p) => p.id === 'piti').cumple, '12-08');
  k = C.aplicar(k, { id: 'c2', tipo: 'guardarOcasion', ocasion: { id: 'cumple', nombre: 'Cumple', fecha: { tipo: 'fija', dia: 1, mes: 1 }, para: null } });
  assert.deepEqual([C.ocasion(k, 'cumple').nombre, C.ocasion(k, 'cumple').fecha.tipo], ['Cumple', 'cumple']);
  k = C.aplicar(k, { id: 'c3', tipo: 'guardarOcasion', ocasion: { id: 'padre', nombre: 'Día del Padre', fecha: { tipo: 'semana', n: 3, dia: 0, mes: 6 }, para: ['pablo', 'abuela'] } });
  assert.deepEqual(C.ocasion(k, 'padre').para, ['pablo']);
  k = C.aplicar(k, { id: 'c4', tipo: 'borrarOcasion', ocasionId: 'ninguna' });
  assert.ok(C.ocasion(k, 'ninguna'));
  assert.equal(C.ARCHIVO_DE.cumple, 'comun');
  assert.throws(() => C.aplicar(m, { id: 'x', tipo: 'inventado' }));
});

test('Respaldo de lo propio: se copia y se trae; el de otra persona no', () => {
  const d = vista({ yo: 'emi', regalos: [{ persona: 'flor', titulo: 'Bufanda', precio: 12990 }], presupuestos: { flor: { anual: 5000 } } });
  const t = C.respaldo(d);
  const r = C.leerRespaldo(t, 'emi');
  assert.equal(r.resumen, '1 regalo');
  assert.deepEqual(r.datos.presupuestos, { flor: { anual: 5000 } });
  assert.match(C.leerRespaldo(t, 'piti').error, /otra persona/);
  const v1 = JSON.stringify({ app: 'regalos', version: 1, datos: { personas: [], regalos: [regalo({ persona: 'yo', titulo: 'Cafetera' }), regalo({ persona: 'abuela' })] } });
  assert.deepEqual(C.leerRespaldo(v1, 'pablo').datos.regalos.map((x) => x.persona), ['pablo']);
  assert.ok(C.leerRespaldo('hola', 'emi').error);
});

test('Revisión de un regalo antes de guardarlo', () => {
  const d = vista({ yo: 'piti' });
  assert.equal(C.revisarRegalo(d, regalo({})), null);
  assert.match(C.revisarRegalo(d, regalo({ titulo: '  ' })), /qué es/);
  assert.match(C.revisarRegalo(d, regalo({ persona: 'piti', estado: 'comprado', comprado: '2026-11-01' })), /estado/);
  assert.match(C.revisarRegalo(d, regalo({ persona: 'abuela' })), /para quién/);
  assert.match(C.revisarRegalo(d, regalo({ estado: 'comprado' })), /fecha de compra/);
  assert.match(C.revisarRegalo(d, regalo({ url: 'falabella' })), /https/);
});

test('Comprados: los de otras personas, del más reciente, con su lugar', () => {
  const d = vista({ yo: 'pablo', regalos: [
    { id: 'c1', persona: 'flor', estado: 'comprado', comprado: '2026-11-20', ocasion: 'navidad', lugar: 'Cajón del living' },
    { id: 'c2', persona: 'piti', estado: 'entregado', comprado: '2026-12-01', ocasion: 'cumple', entregado: '2026-12-02' },
    { id: 'c3', persona: 'emi', estado: 'idea', comprado: null },
    { id: 'c4', persona: 'pablo', estado: 'recibido', recibido: '2026-06-01' },
  ] });
  const l = C.comprados(d);
  assert.deepEqual(l.map((r) => r.id), ['c2', 'c1']);
  assert.equal(l[1].lugar, 'Cajón del living');
  assert.equal(l[0].lugar, undefined);
});

test('Precios y tiendas escritos a mano', () => {
  assert.equal(C.precioDe('24.990'), 24990);
  assert.equal(C.precioDe('12,5'), null);
  assert.equal(C.pesos(1249990), '$ 1.249.990');
  assert.equal(C.tiendaDeUrl('https://articulo.mercadolibre.cl/MLC-123'), 'Mercado Libre');
  assert.equal(C.tiendaDeUrl('https://tiendita.cl/x'), 'Tiendita');
});

test('Eliminar varios regalos de una vez deja los demás', () => {
  let m = C.normalizarMios({});
  for (const id of ['a', 'b', 'c']) m = C.aplicar(m, { id: 'k' + id, tipo: 'guardarRegalo', regalo: regalo({ id }) });
  m = C.aplicar(m, { id: 'kx', tipo: 'borrarRegalo', ids: ['a', 'c'] });
  assert.deepEqual(m.regalos.map((r) => r.id), ['b']);
});
