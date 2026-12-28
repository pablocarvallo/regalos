# Regalos

App de las apps domésticas para las **ideas y compras de regalos de la familia**: Pablo, Flor, Piti y Emi usan la misma
app, cada una con su link personal. En la versión de cada persona, «Yo» es ella misma y las otras tres son las demás.
Diseño Domésticas 27 con acento frambuesa, skins Vidrio, Tinta electrónica y Blanco y negro. Publicada en
**https://pablocarvallo.github.io/regalos/**.

## Quién ve qué

| Lo que se anota | Quién lo ve |
| --- | --- |
| Ideas para uno mismo («Yo»): la lista de deseos | Todos. Aparece en «Quiere» de esa persona en las otras tres versiones, con su foto, precio, tienda, link y nota |
| Ideas y compras para otra persona | Solo quien las anotó |
| «Lo regalo yo» sobre una idea de la lista de otra persona | Los demás (menos el dueño de la lista) ven «Ya la regala alguien», sin saber quién |
| Cumpleaños y ocasiones | Todos: son comunes; si alguien corrige una fecha, se corrige para todos |
| Presupuestos y totales | Solo cada persona |
| Nombres de las personas | Solo el teléfono donde se cambian (Piti puede llamarse «Majo» y llamar «Mamá» a Flor) |

Internamente cada persona es un código fijo: `pablo`, `flor`, `piti` y `emi`. No se pueden agregar personas.

## Pantallas

- **Regalos**: lo que he gastado en el año, avisos de fechas cercanas sin regalo comprado, una tarjeta por persona y
  «Por entregar». Al tocar a otra persona: **Quiere** (su lista de deseos), **Mis ideas** para ella y **Compras** del
  año, con el gasto por ocasión y mi presupuesto. Al tocar «Yo»: mis ideas (las ven los demás) y lo recibido.
- **Comprados**: los regalos ya comprados o entregados para otras personas, con para quién es, el motivo (la ocasión) y
  dónde quedan guardados («Dónde queda guardado»: cajón, bodega…). Se anota al comprar o al editar el regalo.
- **Fechas**: cumpleaños y ocasiones de los próximos 12 meses con los días que faltan. Nadie se regala a sí mismo: el
  Día de la Madre (para Flor) no le aparece a Flor. Ámbar a 14 días sin regalo comprado; rojo a 7.
- **Eliminar varios**: en Mis ideas, Compras, Recibidos y Comprados, «Seleccionar» permite marcar regalos y
  eliminarlos juntos; «Limpiar lista» elimina todos los de la lista a la vista (en Compras y Recibidos, solo el año
  elegido). Ambos piden un segundo toque y no se pueden deshacer. La lista «Quiere» es de otra persona y no se borra.
- **Ajustes**: conexión, links de la familia (solo Pablo), nombres, cumpleaños, mis presupuestos, ocasiones, apariencia
  y respaldo.

## Entrar

- **Flor, Piti y Emi**: con su link personal (`…/regalos/?k=<llave>`). Al abrirlo quedan conectadas. En iPhone, el link
  se agrega a la pantalla de inicio desde Safari (Compartir → Agregar a inicio) y la app instalada entra sola; en
  Android, desde Chrome (⋮ → Agregar a la pantalla principal). Si no, en la pantalla de inicio se puede pegar el link.
- **Pablo**: con su llave de dispositivo (código de 8 letras de la tarea Llaves de pablocarvallo/datos). Entra como
  `pablo` y además administra los links en Ajustes → Links de la familia: crear, enviar, copiar o cambiar (el link
  anterior deja de funcionar).

## Datos

En el repositorio privado pablocarvallo/datos, a través de `/api/regalos` de domesticas-api, que filtra lo que ve cada
persona:

- `regalos/comun.json`: cumpleaños (`personas`) y `ocasiones`.
- `regalos/<código>.json`: regalos y presupuestos de cada persona.
- `regalos/fotos/<código>/<id>.json`: fotos, achicadas en el teléfono (lado mayor de 1000 px o menos, JPEG). «Lo regalo
  yo» copia la foto de la idea a la carpeta propia.
- La llave de cada link está en `dispositivos.json` (tipo `regalos`, con su persona) y el link, para que Pablo lo pueda
  volver a enviar, en `regalos/enlaces.json`.

Cada cambio se aplica al tiro en pantalla y queda en una cola en el teléfono hasta que se guarda (`calculos.js` →
`aplicar`). Si otro teléfono guardó antes (409), se vuelve a leer y se aplican de nuevo los pendientes. La versión 1.0
(`regalos.json`, solo de Pablo) se pasa sola a la compartida la primera vez que alguien abre la 2.0.

## Reglas

- **Total gastado**: lo comprado y entregado por quien mira, por persona. Las ideas no suman, ni lo de «Yo».
- **Año**: cada regalo pertenece al año de su ocasión; los «Sin ocasión», al año de la compra.
- **Presupuesto**: por persona, al año y por ocasión. Ámbar al 90 %, rojo al pasarse.
- **Ocasiones**: parten con Cumpleaños, Navidad, Aniversario (para Flor y Pablo), Día de la Madre (segundo domingo de
  mayo, para Flor) y Sin ocasión. Cumpleaños y Sin ocasión no se borran.

## Desarrollo

- Una sola página (`index.html`) más `calculos.js` (reglas, sin pantalla). Sin dependencias externas.
- Diseño: los bloques `D27:TOKENS`, `D27:COMP` y `D27:SKINS` se copian desde `casa/diseno27/` con
  `python3 casa/herramientas/aplicar-diseno27.py index.html`; lo propio va entre `/*APP:START*/` y `/*APP:END*/`.
- Pruebas: `TZ=America/Santiago node --test pruebas/*.test.js`. Las de `/api/regalos` están en pablocarvallo/api.
- Al publicar, subir `VERSION` en `calculos.js` y `CACHE` en `sw.js`.

## Versiones

- **2.3.0** (27 dic 2026): selección múltiple para eliminar y «Limpiar lista» en las listas propias y en Comprados.
- **2.2.1** (7 dic 2026): en el skin Blanco y negro, la tarjeta principal pasa a ser blanca como las demás, con un borde negro de 4 px (el doble que las otras) y su letra un paso más gruesa; en oscuro, negra con borde blanco. Solo cambia el aspecto.
- **2.2.0** (7 dic 2026): **Skin Blanco y negro** en Ajustes → Apariencia, junto a Vidrio y Tinta electrónica, que ahora se eligen en una lista con marca: solo blanco y negro, sin grises, bordes negros de 2 px con las esquinas de iOS 27, tarjeta principal negra, cifras grandes en SF Pro Display liviana, estados sin color (punto lleno, punto hueco, pieza invertida o negrita) y fotos en color; en oscuro, todo invertido. Solo cambia el aspecto.
- **2.1.0**: pestaña Comprados y campo «Dónde queda guardado» en los regalos comprados.

- **2.0.0** (30 nov 2026): Regalos en familia. Links personales, listas de deseos compartidas, «Lo regalo yo»,
  cumpleaños y ocasiones comunes, nombres por teléfono. Se quita el enlace público de solo lectura.
- **1.0.0** (30 nov 2026): primera versión, solo para Pablo.
