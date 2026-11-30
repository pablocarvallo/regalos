# Regalos

App de las apps domésticas para ideas y compras de regalos (Flor, Piti, Emi y «Yo»). Ver README.md; el catálogo y el
plan están en pablocarvallo/casa (ecosistema.json y plan/plan-5-apps.md). App independiente, fuera de las 5 apps.

- Una sola página (`index.html`) más `calculos.js` (reglas, sin pantalla y con pruebas) y `lista.html` (lista de solo
  lectura para compartir). Sin dependencias externas.
- Datos en `regalos.json` y fotos en `regalos/fotos/<id>.json` de pablocarvallo/datos, a través de domesticas-api
  (`/api/datos`, `/api/vista-previa`, `/api/compartir`, repositorio pablocarvallo/api). Nunca escribir llaves en el código.
- Diseño Domésticas 27, acento frambuesa (`regalos-*` en `casa/diseno27/tokens.css`, `data-app="regalos"`). Los bloques
  `D27:TOKENS`, `D27:COMP` y `D27:SKINS` se copian con `casa/herramientas/aplicar-diseno27.py index.html lista.html`; lo
  propio va entre `/*APP:START*/` y `/*APP:END*/`. Los skins (Ajustes → Apariencia) solo cambian el aspecto.
- Zoom con los dedos bloqueado en la app (no en `lista.html`, que es para otras personas).
- Todo cambio de reglas va con su prueba en `pruebas/` (`TZ=America/Santiago node --test pruebas/*.test.js`).
- Al publicar, subir `VERSION` en `calculos.js` y `CACHE` en `sw.js`.
- Textos y mensajes de commit en español latino neutro.
