// Pruebas de los cálculos de Regalos. Correr con: TZ=America/Santiago node --test pruebas/*.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../calculos.js';

const base = () => C.normalizar(null);
const regalo = (x) => Object.assign({ id: C.nuevoId('r'), persona: 'flor', titulo: 'Regalo', tienda: '', url: '', precio: null, foto: null, ocasion: 'ninguna', anio: 2026, estado: 'idea', creado: '2026-11-01', comprado: null, entregado: null, nota: '' }, x);
const con = (...rs) => { let d = base(); for (const r of rs) d = C.aplicar(d, { id: C.nuevoId('k'), tipo: 'guardarRegalo', regalo: regalo(r) }); return d; };

test('La plantilla trae Flor, Piti, Emi y Yo, y las cinco ocasiones', () => {
  const d = base();
  assert.deepEqual(d.personas.map((p) => p.nombre), ['Flor', 'Piti', 'Emi', 'Yo']);
  assert.equal(C.yoDe(d).id, 'yo');
  assert.deepEqual(d.ocasiones.map((o) => o.nombre), ['Cumpleaños', 'Navidad', 'Aniversario', 'Día de la Madre', 'Sin ocasión']);
});

test('Fechas de las ocasiones: fija, n-ésimo domingo, último y cumpleaños', () => {
  const d = base();
  assert.equal(C.fechaEnAnio(C.ocasion(d, 'madre'), null, 2026), '2026-05-10');   // segundo domingo de mayo
  assert.equal(C.fechaEnAnio(C.ocasion(d, 'madre'), null, 2027), '2027-05-09');
  assert.equal(C.enesimoDia(2026, 6, 0, 3), '2026-06-21');                       // tercer domingo de junio
  assert.equal(C.enesimoDia(2026, 11, 4, 5), '2026-11-26');                      // último jueves de noviembre
  assert.equal(C.proximaFecha(C.ocasion(d, 'navidad'), null, '2026-11-30'), '2026-12-25');
  assert.equal(C.proximaFecha(C.ocasion(d, 'navidad'), null, '2026-12-26'), '2027-12-25');
  assert.equal(C.proximaFecha(C.ocasion(d, 'navidad'), null, '2026-12-25'), '2026-12-25');
  const p = { cumple: '02-29' };
  assert.equal(C.proximaFecha(C.ocasion(d, 'cumple'), p, '2026-11-30'), '2027-02-28');
  assert.equal(C.proximaFecha(C.ocasion(d, 'cumple'), p, '2027-03-01'), '2028-02-29');
  assert.equal(C.proximaFecha(C.ocasion(d, 'cumple'), { cumple: null }, '2026-11-30'), null);
  assert.equal(C.proximaFecha(C.ocasion(d, 'aniversario'), null, '2026-11-30'), null);
  assert.equal(C.textoFecha(C.ocasion(d, 'madre')), 'Segundo domingo de mayo');
});

test('Año sugerido: el de la próxima vez que llega la ocasión', () => {
  const d = base();
  d.personas[2].cumple = '03-14';
  assert.equal(C.anioSugerido(d, 'emi', 'cumple', '2026-11-30'), 2027);
  assert.equal(C.anioSugerido(d, 'emi', 'navidad', '2026-11-30'), 2026);
  assert.equal(C.anioSugerido(d, 'emi', 'ninguna', '2026-11-30'), 2026);
  assert.equal(C.anioSugerido(d, 'flor', 'cumple', '2026-11-30'), 2026);   // sin fecha: el año actual
});

test('Total gastado por persona, por año y por ocasión; las ideas no suman', () => {
  const d = con(
    { persona: 'flor', estado: 'comprado', precio: 30000, ocasion: 'navidad', anio: 2026, comprado: '2026-11-20' },
    { persona: 'flor', estado: 'entregado', precio: 15990, ocasion: 'cumple', anio: 2026, comprado: '2026-03-01', entregado: '2026-03-10' },
    { persona: 'flor', estado: 'comprado', precio: 9990, ocasion: 'cumple', anio: 2027, comprado: '2026-12-20' },
    { persona: 'flor', estado: 'idea', precio: 80000, ocasion: 'navidad', anio: 2026 },
    { persona: 'flor', estado: 'comprado', precio: null, ocasion: 'ninguna', anio: 2026, comprado: '2026-05-05' },
    { persona: 'piti', estado: 'comprado', precio: 20000, ocasion: 'navidad', anio: 2026, comprado: '2026-11-25' },
    { persona: 'yo', estado: 'recibido', precio: 50000, ocasion: 'cumple', anio: 2026, recibido: '2026-06-01' },
  );
  const g = C.gastoPersona(d, 'flor', 2026);
  assert.equal(g.total, 45990);
  assert.equal(g.compras, 3);
  assert.equal(g.sinPrecio, 1);
  assert.equal(g.porOcasion.navidad.total, 30000);
  assert.equal(g.porOcasion.cumple.total, 15990);
  assert.equal(g.porEntregar, 3);   // dos comprados de 2026 y el de 2027
  assert.equal(g.ideas, 1);
  assert.equal(C.gastoPersona(d, 'flor', 2027).total, 9990);
  const t = C.totalAnio(d, 2026);
  assert.equal(t.total, 65990);    // sin lo recibido por «Yo»
  assert.deepEqual(C.anios(d, '2026-11-30'), [2027, 2026]);
  assert.equal(C.recibidos(d, 'yo', 2026).length, 1);
});

test('Presupuesto anual y por ocasión, con aviso al 90 % y al excederlo', () => {
  let d = con(
    { persona: 'emi', estado: 'comprado', precio: 45000, ocasion: 'navidad', anio: 2026, comprado: '2026-11-20' },
    { persona: 'emi', estado: 'comprado', precio: 50000, ocasion: 'cumple', anio: 2026, comprado: '2026-01-20' },
  );
  const emi = Object.assign({}, C.persona(d, 'emi'), { presupuesto: { anual: 100000, ocasiones: { navidad: 40000, cumple: 60000 } } });
  d = C.aplicar(d, { id: 'k1', tipo: 'guardarPersona', persona: emi });
  const b = C.presupuesto(d, 'emi', 2026);
  assert.equal(b.anual.gastado, 95000);
  assert.equal(b.anual.queda, 5000);
  assert.equal(b.anual.tono, 'aviso');
  assert.deepEqual(b.ocasiones.map((o) => [o.id, o.tono]), [['navidad', 'neg'], ['cumple', '']]);
  assert.equal(C.presupuesto(d, 'flor', 2026).anual, null);
});

test('Próximas fechas: cuenta regresiva y aviso si falta regalo', () => {
  let d = base();
  d.personas[2].cumple = '12-05';                 // Emi
  d.personas[3].cumple = '12-10';                 // Yo
  const hoy = '2026-11-30';
  let f = C.fechasProximas(d, hoy);
  assert.deepEqual(f.slice(0, 3).map((e) => [e.titulo, e.faltan]), [['Cumpleaños de Emi', 5], ['Mi cumpleaños', 10], ['Navidad', 25]]);
  assert.equal(f[0].tono, 'neg');
  assert.equal(f[1].tono, '');                    // el mío no pide regalo
  assert.equal(f[2].tono, '');                    // faltan más de 14 días
  assert.equal(C.avisos(d, hoy).length, 1);
  assert.equal(C.avisos(d, '2026-12-12')[0].titulo, 'Navidad');
  assert.equal(C.avisos(d, '2026-12-12')[0].tono, 'aviso');   // faltan 13 días
  assert.equal(C.avisos(d, '2026-12-19')[0].tono, 'neg');     // faltan 6 días
  d = C.aplicar(d, { id: 'k2', tipo: 'guardarRegalo', regalo: regalo({ persona: 'emi', estado: 'comprado', precio: 1000, ocasion: 'cumple', anio: 2026, comprado: '2026-11-29' }) });
  f = C.fechasProximas(d, hoy);
  assert.equal(f[0].tono, '');
  assert.equal(f[0].listo, true);
  // Una ocasión solo para algunas personas
  const ani = Object.assign({}, C.ocasion(d, 'aniversario'), { fecha: { tipo: 'fija', dia: 14, mes: 12 }, para: ['flor'] });
  d = C.aplicar(d, { id: 'k3', tipo: 'guardarOcasion', ocasion: ani });
  const a = C.fechasProximas(d, hoy).find((e) => e.ocasion === 'aniversario');
  assert.deepEqual([a.fecha, a.personas, a.tono], ['2026-12-14', ['flor'], 'aviso']);
});

test('Cada cambio se aplica una sola vez', () => {
  const d = base();
  const c = { id: 'k9', tipo: 'guardarRegalo', regalo: regalo({ id: 'r9' }) };
  const d1 = C.aplicar(d, c), d2 = C.aplicar(d1, c);
  assert.equal(d2.regalos.length, 1);
  assert.ok(d2.ultimos_cambios.includes('k9'));
  const d3 = C.aplicar(d2, { id: 'k10', tipo: 'guardarRegalo', regalo: regalo({ id: 'r9', titulo: 'Otro' }) });
  assert.equal(d3.regalos.length, 1);
  assert.equal(d3.regalos[0].titulo, 'Otro');
  assert.equal(C.aplicar(d3, { id: 'k11', tipo: 'borrarRegalo', ids: ['r9'] }).regalos.length, 0);
  assert.throws(() => C.aplicar(d, { id: 'x', tipo: 'inventado' }));
});

test('Personas: con regalos se ocultan en vez de borrarse; «Yo» no se borra', () => {
  let d = con({ persona: 'piti' });
  d = C.aplicar(d, { id: 'a', tipo: 'borrarPersona', personaId: 'piti' });
  assert.equal(C.persona(d, 'piti').oculta, true);
  d = C.aplicar(d, { id: 'b', tipo: 'borrarPersona', personaId: 'emi' });
  assert.equal(C.persona(d, 'emi'), null);
  d = C.aplicar(d, { id: 'c', tipo: 'borrarPersona', personaId: 'yo' });
  assert.ok(C.persona(d, 'yo'));
  d = C.aplicar(d, { id: 'e', tipo: 'guardarPersona', persona: { id: 'abuela', nombre: 'Abuela', tipo: 'persona', cumple: '07-01', presupuesto: null, oculta: false } });
  assert.equal(C.visibles(d).map((p) => p.nombre).join(), 'Flor,Yo,Abuela');
});

test('Ocasiones: las fijas no se borran; al borrar una, sus regalos quedan sin ocasión', () => {
  let d = con({ id: 'r1', ocasion: 'aniversario' });
  d = C.aplicar(d, { id: 'a', tipo: 'borrarOcasion', ocasionId: 'cumple' });
  assert.ok(C.ocasion(d, 'cumple'));
  d = C.aplicar(d, { id: 'b', tipo: 'borrarOcasion', ocasionId: 'aniversario' });
  assert.equal(C.ocasion(d, 'aniversario'), null);
  assert.equal(d.regalos[0].ocasion, 'ninguna');
  d = C.aplicar(d, { id: 'c', tipo: 'guardarOcasion', ocasion: { id: 'cumple', nombre: 'Cumple', fecha: { tipo: 'fija', dia: 1, mes: 1 }, para: null } });
  assert.deepEqual([C.ocasion(d, 'cumple').nombre, C.ocasion(d, 'cumple').fecha.tipo], ['Cumple', 'cumple']);
});

test('Respaldo: se copia y se trae, sin cambiar el enlace vigente', () => {
  let d = con({ titulo: 'Bufanda', precio: 12990 });
  d = C.aplicar(d, { id: 'a', tipo: 'compartir', compartir: { activo: true, token: 'ENLACE-ACTUAL-1234' } });
  const r = C.leerRespaldo(C.respaldo(d));
  assert.equal(r.resumen, '1 regalo y 4 personas');
  const otro = C.aplicar(base(), { id: 'b', tipo: 'compartir', compartir: { activo: true, token: 'OTRO-ENLACE-12345' } });
  const n = C.aplicar(otro, { id: 'c', tipo: 'reemplazar', datos: r.datos });
  assert.equal(n.regalos[0].titulo, 'Bufanda');
  assert.equal(n.compartir.token, 'OTRO-ENLACE-12345');
  assert.ok(C.leerRespaldo('hola').error);
  assert.ok(C.leerRespaldo('{"a":1}').error);
});

test('Revisión de un regalo antes de guardarlo', () => {
  const d = base();
  assert.equal(C.revisarRegalo(d, regalo({})), null);
  assert.match(C.revisarRegalo(d, regalo({ titulo: '  ' })), /qué es/);
  assert.match(C.revisarRegalo(d, regalo({ persona: 'yo', estado: 'comprado', comprado: '2026-11-01' })), /estado/);
  assert.match(C.revisarRegalo(d, regalo({ estado: 'comprado' })), /fecha de compra/);
  assert.match(C.revisarRegalo(d, regalo({ url: 'falabella' })), /https/);
  assert.match(C.revisarRegalo(d, regalo({ precio: 12.5 })), /precio/);
});

test('Precios y tiendas escritos a mano', () => {
  assert.equal(C.precioDe('24.990'), 24990);
  assert.equal(C.precioDe('$ 1.000'), 1000);
  assert.equal(C.precioDe(''), null);
  assert.equal(C.precioDe('12,5'), null);
  assert.equal(C.pesos(1249990), '$\u00a01.249.990');
  assert.equal(C.tiendaDeUrl('https://articulo.mercadolibre.cl/MLC-123'), 'Mercado Libre');
  assert.equal(C.tiendaDeUrl('https://www.falabella.com/falabella-cl/product/1'), 'Falabella');
  assert.equal(C.tiendaDeUrl('https://www.buscalibre.cl/libro'), 'Buscalibre');
  assert.equal(C.tiendaDeUrl('https://tiendita.cl/x'), 'Tiendita');
});
