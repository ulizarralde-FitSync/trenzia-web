 // Portal (09/12/2026): probar ya no es una página de destino. Lleva a la descarga de la
 // portada con su ?ref= (si es válido, como en ref.js). Se queda aquí solo con #ya, el
 // «¿Ya te apuntaste…?» que enlaza probar-gestionar: pedir el enlace de baja y borrado.
 (function () {
  if (location.hash === "#ya") return;
  var r = new URLSearchParams(location.search).get("ref");
  location.replace("/" + (r && /^[a-z0-9-]{1,40}$/.test(r) ? "?ref=" + r : "") + "#descarga");
 })();
