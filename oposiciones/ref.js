/*
 * El ?ref= de una campaña, de enlace en enlace (encargo web-37).
 *
 * Quien llega con ?ref=X a la portada, a probar, a /oposiciones/, a «Cómo planifica
 * Trenzia», a descarga, a la ayuda o a preparadores (también en /en/ /it/ /fr/) lo lleva en los enlaces a esas mismas páginas, para atribuir la visita a X.
 * Solo por la URL y solo durante la visita: sin cookies ni almacenamiento en el
 * navegador, que necesitarían consentimiento. Sin ?ref= válido, no toca nada.
 *
 * Lo publica el generador en /oposiciones/ref.js y lo cargan también las páginas
 * de la raíz (index, 404, opinion, probar, como-planifica-trenzia).
 */
(function () {
  var ref = new URLSearchParams(location.search).get("ref");
  // Solo [a-z0-9-] y hasta 40: lo demás se ignora, nunca se pega tal cual.
  if (!ref || !/^[a-z0-9-]{1,40}$/.test(ref)) ref = null;
  // Códigos de origen de C2 (crecimiento, 19/12): quien sale de la ayuda sin ?ref= lleva «ayuda».
  if (!ref && /^\/((en|it|fr)\/)?ayuda(\.html)?$/.test(location.pathname)) ref = "ayuda";
  if (!ref) return;
  // La portada, probar, /oposiciones/ (índice y fichas) y la página del método. Los legales, probar-confirmar y probar-gestionar, no.
  // Desde C2 (19/12) también descarga, ayuda y preparadores, y sus versiones en /en/ /it/ /fr/.
  var DESTINOS = /^\/((en|it|fr)\/)?(index\.html|probar(\.html)?|como-planifica-trenzia\.html|descarga(\.html)?|ayuda(\.html)?|preparadores\.html|oposiciones\/([a-z0-9-]+\.html)?)?$/;
  var enlaces = document.querySelectorAll("a[href]");
  for (var i = 0; i < enlaces.length; i++) {
    var a = enlaces[i];
    var u;
    // Los saltos dentro de la misma página (#…) no se tocan: no deben recargarla.
    if (a.getAttribute("href").charAt(0) === "#") continue;
    try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { continue; }
    if (u.origin !== location.origin || !DESTINOS.test(u.pathname) || u.searchParams.has("ref")) continue;
    u.searchParams.set("ref", ref);
    a.setAttribute("href", u.pathname + u.search + u.hash);
  }
})();
