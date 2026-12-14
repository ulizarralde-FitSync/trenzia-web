/*
 * Embudo de venta (encargo de Cowork crecimiento, 14/12/2026): de la web a la tienda.
 *
 * 1. Campaña en los enlaces a las tiendas.
 *    - Google Play: referrer=utm_source=<origen>&utm_campaign=<oposición>.
 *    - App Store: pt=<proveedor>&ct=<origen>&mt=8, solo cuando PT tenga el id de
 *      proveedor de App Store Connect (lo pasa Code app). Mientras esté vacío, el
 *      enlace va tal cual.
 *    <origen> es el ?ref= de la URL si viene (ig, tt…) y, si no, web_portada,
 *    web_ficha, web_indice, web_fijo o descarga, según la página o el botón.
 *    <oposición> es el código de la ficha, o «general» fuera de las fichas.
 * 2. En el móvil, un botón fijo abajo, «Descargar gratis», hacia la tienda del
 *    sistema (iPhone o iPad: App Store; Android: Google Play; si no se sabe, /#descarga).
 *    No lo ponen las páginas con <html data-sin-fijo>.
 *
 * Sin cookies ni almacenamiento en el navegador: el ref sale de la URL, y ref.js lo
 * lleva de una página a otra. Lo publica el generador en /oposiciones/tienda.js.
 */
(function () {
  var APPLE = "https://apps.apple.com/es/app/id6794259784";
  var GOOGLE = "https://play.google.com/store/apps/details?id=com.fitsyncopo.app";
  var PT = "";

  var ref = new URLSearchParams(location.search).get("ref");
  if (!ref || !/^[a-z0-9-]{1,40}$/.test(ref)) ref = null;

  var ruta = location.pathname;
  var pagina = /^\/(index\.html)?$/.test(ruta) ? "web_portada"
    : /^\/oposiciones\/(index\.html)?$/.test(ruta) ? "web_indice"
    : /^\/oposiciones\/[a-z0-9-]+\.html$/.test(ruta) ? "web_ficha"
    : /^\/descarga(\.html)?$/.test(ruta) ? "descarga"
    : "web_otra";

  var oposicion = "general";
  var datos = document.getElementById("datos");
  if (datos) { try { oposicion = JSON.parse(datos.textContent).organismo.codigo || "general"; } catch (e) { /* sin organismo */ } }
  oposicion = String(oposicion).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 60) || "general";

  function campana(a) {
    var u;
    try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return; }
    var origen = ref || a.getAttribute("data-campana") || pagina;
    if (u.hostname === "play.google.com") {
      u.searchParams.set("referrer", "utm_source=" + origen + "&utm_campaign=" + oposicion);
      a.setAttribute("href", u.toString());
    } else if (u.hostname === "apps.apple.com" && PT) {
      u.searchParams.set("pt", PT);
      u.searchParams.set("ct", origen);
      u.searchParams.set("mt", "8");
      a.setAttribute("href", u.toString());
    }
  }

  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);

  if (!document.documentElement.hasAttribute("data-sin-fijo")) {
    var css = document.createElement("style");
    css.textContent =
      ".fijo-descarga{display:none}" +
      "@media (max-width:719px){" +
      ".fijo-descarga{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:50;justify-content:center;padding:8px 16px calc(8px + env(safe-area-inset-bottom));background:rgba(11,12,14,.94);border-top:1px solid #2A2E35}" +
      ".fijo-descarga a{display:flex;align-items:center;justify-content:center;width:100%;max-width:420px;min-height:48px;border-radius:12px;background:#FF5A1F;color:#0B0C0E;font:700 17px/1.2 Inter,-apple-system,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif;text-decoration:none}" +
      ".fijo-descarga a:focus-visible{outline:2px solid #FAFAFA;outline-offset:3px}" +
      "body{padding-bottom:calc(72px + env(safe-area-inset-bottom))}" +
      "}";
    document.head.appendChild(css);
    var barra = document.createElement("nav");
    barra.className = "fijo-descarga";
    barra.setAttribute("aria-label", "Descargar la app");
    var a = document.createElement("a");
    a.textContent = "Descargar gratis";
    // Sin saber el sistema, a las insignias de la portada, con el ref de la visita (ref.js ya pasó).
    a.setAttribute("href", ios ? APPLE : android ? GOOGLE : ref ? "/?ref=" + ref + "#descarga" : "/#descarga");
    a.setAttribute("data-campana", "web_fijo");
    a.setAttribute("data-origen", "web_fijo");
    if (ios || android) a.setAttribute("rel", "noopener");
    campana(a);
    barra.appendChild(a);
    document.body.appendChild(barra);
  }

  var enlaces = document.querySelectorAll('a[href*="apps.apple.com"], a[href*="play.google.com"]');
  for (var i = 0; i < enlaces.length; i++) campana(enlaces[i]);

  // Para la página /descarga y para analitica.js.
  window.trzTienda = { ios: ios, android: android, pagina: pagina, oposicion: oposicion, origen: ref || pagina };
})();
