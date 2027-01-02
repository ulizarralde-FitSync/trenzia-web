/*
 * Embudo de venta (encargo de Cowork crecimiento, 14/12/2026): de la web a la tienda.
 *
 * 1. Campaña en los enlaces a las tiendas.
 *    - Google Play: referrer=utm_source=<origen>&utm_campaign=<oposición>.
 *    - App Store: apps.apple.com/app/apple-store/id…?pt=<proveedor>&ct=<origen>&mt=8, el
 *      formato del enlace de campaña de App Store Connect (Urko, 14/12).
 *    <origen> es el ?ref= de la URL si viene (ig, tt…) y, si no, «ayuda» en la ayuda y
 *    «web» en el resto (códigos de C2, 19/12). Como mucho 30 caracteres.
 *    <oposición> es el código de la ficha, o «general» fuera de las fichas.
 * 2. Dice a /descarga si es un iPhone, un iPad o un Android (window.trzTienda).
 *    El botón fijo del móvil se quitó (Urko, 14/12): lo sustituye la cabecera fija.
 *
 * Sin cookies ni almacenamiento en el navegador: el ref sale de la URL, y ref.js lo
 * lleva de una página a otra. Lo publica el generador en /oposiciones/tienda.js.
 */
(function () {
  var APPLE_CAMPANA = "https://apps.apple.com/es/app/apple-store/id6794259784";
  var PT = "129216101";

  var ref = new URLSearchParams(location.search).get("ref");
  if (!ref || !/^[a-z0-9-]{1,40}$/.test(ref)) ref = null;

  var ruta = location.pathname;
  var pagina = /^\/(index\.html)?$/.test(ruta) ? "web_portada"
    : /^\/oposiciones\/(index\.html)?$/.test(ruta) ? "web_indice"
    : /^\/oposiciones\/[a-z0-9-]+\.html$/.test(ruta) ? "web_ficha"
    : /^\/descarga(\.html)?$/.test(ruta) ? "descarga"
    : "web_otra";

  // Código de origen sin ?ref= (C2, crecimiento 19/12): «ayuda» en las páginas de ayuda y «web» en el resto.
  var defecto = /^\/((en|it|fr)\/)?ayuda(\.html)?$/.test(ruta) ? "ayuda" : "web";

  var oposicion = "general";
  var datos = document.getElementById("datos");
  if (datos) { try { oposicion = JSON.parse(datos.textContent).organismo.codigo || "general"; } catch (e) { /* sin organismo */ } }
  oposicion = String(oposicion).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 60) || "general";

  function campana(a) {
    var u;
    try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return; }
    var origen = (ref || defecto).slice(0, 30);
    if (u.hostname === "play.google.com") {
      u.searchParams.set("referrer", "utm_source=" + origen + "&utm_campaign=" + oposicion);
      a.setAttribute("href", u.toString());
    } else if (u.hostname === "apps.apple.com") {
      a.setAttribute("href", APPLE_CAMPANA + "?pt=" + PT + "&ct=" + encodeURIComponent(origen) + "&mt=8");
    }
  }

  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);

  var enlaces = document.querySelectorAll('a[href*="apps.apple.com"], a[href*="play.google.com"]');
  for (var i = 0; i < enlaces.length; i++) campana(enlaces[i]);

  // Para la página /descarga y para analitica.js.
  window.trzTienda = { ios: ios, android: android, pagina: pagina, oposicion: oposicion, origen: (ref || defecto).slice(0, 30) };
})();
