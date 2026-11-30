# Regalos

App de las apps domésticas para llevar las **ideas y compras de regalos** de Flor, Piti, Emi y las mías («Yo»), con la
foto del producto, el link, la tienda, el precio y la ocasión. Diseño Domésticas 27 con acento frambuesa, skins Vidrio
y Tinta electrónica. Publicada en **https://pablocarvallo.github.io/regalos/**.

## Pantallas

- **Regalos**: lo gastado en el año en todas las personas (compras, por entregar e ideas), avisos de las fechas que se
  acercan sin regalo comprado, una tarjeta por persona con su total del año (y su presupuesto, si tiene), lo que falta
  por entregar y las próximas fechas. Al tocar una persona: su total, sus ideas y sus compras del año, el gasto por
  ocasión con su presupuesto, y su cumpleaños.
- **Fechas**: cumpleaños y ocasiones de los próximos 12 meses con los días que faltan y si ya hay regalo para cada
  persona. Ámbar a 14 días o menos sin regalo comprado; rojo a 7 días o menos.
- **Ajustes**: conexión con GitHub, personas (nombre, cumpleaños, presupuesto al año y por ocasión, ocultar), ocasiones
  (fecha fija, día de la semana del mes, como el segundo domingo de mayo, o sin fecha; para quién), enlace para compartir
  mis ideas, apariencia y respaldo.

El botón **+** anota un regalo: foto (galería o cámara), link con **Traer** (busca foto, nombre y precio en la página
de la tienda), qué es, tienda, precio, para quién, estado (idea, comprado o entregado; para «Yo», idea o recibido),
fecha de compra, ocasión y año, y una nota.

## Reglas

- **Total gastado**: suma el precio de lo comprado y entregado de cada persona. Las ideas no suman, ni lo que es para
  «Yo» (son regalos para uno mismo). Una compra sin precio no suma y se avisa.
- **Año**: cada regalo pertenece al año de su ocasión (lo comprado en diciembre para un cumpleaños de marzo suma en el
  año de ese cumpleaños). Los regalos «Sin ocasión» suman en el año de la compra. Al anotar, se propone el año de la
  próxima vez que llega esa ocasión para esa persona.
- **Presupuesto**: por persona, al año y por ocasión. Ámbar al 90 %, rojo al pasarse.
- **Ocasiones**: parten con Cumpleaños, Navidad, Aniversario, Día de la Madre (segundo domingo de mayo) y Sin ocasión;
  se pueden agregar, cambiar y borrar (Cumpleaños y Sin ocasión no se borran). Al borrar una, sus regalos quedan «Sin
  ocasión».
- **Personas**: parten con Flor, Piti, Emi y Yo. Una persona con regalos no se borra: se oculta.

## Datos

`regalos.json` en el repositorio privado pablocarvallo/datos, a través de domesticas-api (`/api/datos`) con la llave de
cada iPhone; cada foto en su propio archivo, `regalos/fotos/<id>.json`, achicada en el iPhone (lado mayor de 1000 px o
menos, JPEG). Las fotos quedan además en el iPhone (IndexedDB) para verlas sin conexión.

- Cada cambio se aplica al tiro en pantalla y queda en una cola en el iPhone hasta que se guarda en GitHub
  (`calculos.js` → `aplicar`). Si otro dispositivo guardó antes (409), se vuelve a leer y se aplican de nuevo los
  pendientes. Las fotos nuevas se suben antes y las borradas se eliminan después.
- Sin conexión, los cambios esperan en el iPhone y se guardan al volver la señal.

## Compartir mis ideas

Ajustes → Compartir mis ideas → **Crear enlace**. El enlace (`lista.html#<enlace>`) muestra, de solo lectura, las ideas
de «Yo» aún no recibidas: foto, nombre, tienda, precio, ocasión y link. No muestra notas ni nada de las demás personas.
Lo entrega `/api/compartir` de domesticas-api. «Cambiar enlace» deja sin efecto el anterior; «Desactivar» lo apaga.

## Instalar en el iPhone

1. Activar GitHub Pages en el repositorio (Settings → Pages → rama `main`, carpeta raíz).
2. Abrir https://pablocarvallo.github.io/regalos/ en Safari y tocar **Compartir → Agregar a inicio**.
3. Conectar el iPhone: en pablocarvallo/datos, **Actions → Llaves → Run workflow** (acción `crear`, tipo
   `dispositivo`); escribir el código en Regalos → Ajustes → Conexión.

Las versiones nuevas llegan solas al abrir la app.

## Desarrollo

- Una sola página (`index.html`) más `calculos.js` (reglas, sin pantalla) y `lista.html` (página para compartir). Sin
  dependencias externas.
- Diseño: los bloques `D27:TOKENS`, `D27:COMP` y `D27:SKINS` se copian desde `casa/diseno27/` con
  `python3 casa/herramientas/aplicar-diseno27.py index.html lista.html`; lo propio va entre `/*APP:START*/` y `/*APP:END*/`.
- Pruebas: `TZ=America/Santiago node --test pruebas/*.test.js`.
- Al publicar, subir `VERSION` en `calculos.js` y `CACHE` en `sw.js`.

## Versiones

- **1.0.0** (30 nov 2026): primera versión.
