# Regalos

App de las apps domésticas para ideas y compras de regalos, compartida entre Pablo, Flor, Piti y Emi (códigos fijos
pablo, flor, piti, emi; en cada versión «Yo» es quien mira). Ver README.md (tabla «Quién ve qué»); el catálogo y el plan
están en pablocarvallo/casa (ecosistema.json y plan/plan-5-apps.md). App independiente, fuera de las 5 apps.

- Una sola página (`index.html`) más `calculos.js` (reglas, sin pantalla y con pruebas). Sin dependencias externas.
- Datos en `regalos/comun.json`, `regalos/<código>.json` y `regalos/fotos/<código>/<id>.json` de pablocarvallo/datos,
  siempre a través de `/api/regalos` de domesticas-api (repositorio pablocarvallo/api), que decide qué ve cada persona.
  La privacidad se resuelve en la API, no en la app. Nunca escribir llaves en el código.
- Los nombres de las personas son solo de cada teléfono (`reg27.nombres`); en datos se usan siempre los códigos.
- Diseño Domésticas 27, acento frambuesa (`regalos-*` en `casa/diseno27/tokens.css`, `data-app="regalos"`). Los bloques
  `D27:TOKENS`, `D27:COMP` y `D27:SKINS` se copian con `casa/herramientas/aplicar-diseno27.py index.html`; lo
  propio va entre `/*APP:START*/` y `/*APP:END*/`. Los skins (Ajustes → Apariencia) solo cambian el aspecto.
- Zoom con los dedos bloqueado. Debe funcionar en iPhone (Safari) y Android (Chrome).
- Todo cambio de reglas va con su prueba en `pruebas/` (`TZ=America/Santiago node --test pruebas/*.test.js`).
- Al publicar, subir `VERSION` en `calculos.js` y `CACHE` en `sw.js`.
- Textos y mensajes de commit en español latino neutro.
