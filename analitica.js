/*
 * Estadísticas de la web, sin cookies (encargo web-52; privacidad 1.12, apartado 3.5).
 *
 * Las páginas apuntan sus eventos en una cola, window.trz, con
 *   (window.trz = window.trz || []).push(["nombre", { propiedades }]);
 * y este script los manda a PostHog (UE) cuando la página ya ha cargado. Si no
 * carga (bloqueador, sin red), la cola se queda en memoria y la web funciona igual.
 *
 * - Sin cookies, sin localStorage ni sessionStorage: cookieless_mode "always" y
 *   persistencia en memoria. PostHog cuenta las visitas con un hash diario en su servidor.
 * - Sin perfiles de persona, sin autocapture, sin grabación, encuestas, heatmaps ni flags.
 * - Nada personal: solo códigos y números. La URL va sin query, salvo ref y utm_*.
 * - Con «No rastrear» o Global Privacy Control, no se carga nada.
 * - Solo en trenzia.es: en local o en una vista previa no sale nada.
 *
 * Eventos de clic: clic_probar (enlaces a probar), clic_oposiciones (los de la portada
 * a /oposiciones/, con su origen) y clic_tienda (los de App Store y Google Play, con
 * tienda y origen; web-66). faq_abierta: al abrir una pregunta frecuente de la portada. Un clic antes de que cargue posthog-js (tras load, cuando
 * el navegador queda ocioso, 3 s como mucho) se queda en la cola y se pierde al cambiar de página.
 *
 * Lo cargan la portada, probar, /oposiciones/ y /descarga. Las páginas con token
 * (probar-confirmar, probar-gestionar, opinion), la 404 y los legales, no.
 */
(function () {
  "use strict";
  var cola = (window.trz = window.trz || []);
  // La página /descarga espera a que salga su evento para ir a la tienda (embudo, 14/12): si no
  // va a salir nada, que no espere.
  function listo() { if (typeof window.trzListo === "function") window.trzListo(); }
  if (location.hostname !== "trenzia.es") return listo();
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true) return listo();

  // La clave del proyecto de PostHog es pública por diseño (la misma que la app).
  var CLAVE = "phc_yRTtga2LAWvUN36LqptvYWZK4M4sUm7QMctCectn5o5i";
  var ref = new URLSearchParams(location.search).get("ref");
  if (!ref || !/^[a-z0-9-]{1,40}$/.test(ref)) ref = null;

  // La URL sin query, salvo ref y utm_*, y sin hash.
  function limpiaUrl(s) {
    try {
      var u = new URL(s), q = new URLSearchParams();
      u.searchParams.forEach(function (v, k) { if (k === "ref" || /^utm_[a-z_]+$/.test(k)) q.append(k, v); });
      var qs = q.toString();
      return u.origin + u.pathname + (qs ? "?" + qs : "");
    } catch (e) { return null; }
  }
  // De la página de la que se llega, solo el sitio y la ruta.
  function limpiaReferrer(s) {
    try { var u = new URL(s); return u.origin + u.pathname; } catch (e) { return s === "$direct" ? s : null; }
  }
  function antesDeEnviar(ev) {
    var p = ev && ev.properties;
    if (p) {
      ["$current_url", "$initial_current_url"].forEach(function (k) { if (p[k]) p[k] = limpiaUrl(p[k]); });
      ["$referrer", "$initial_referrer"].forEach(function (k) { if (p[k]) p[k] = limpiaReferrer(p[k]); });
    }
    return ev;
  }

  function enviar(ph, e) {
    if (!e || typeof e[0] !== "string") return;
    // Un clic que lleva a otra página: sale en el momento, sin esperar a la cola de posthog-js,
    // por fetch con keepalive (lo pone posthog-js), que sigue aunque la página se vaya. Con
    // transport "sendBeacon" esperaba a la cola y salía en un beacon que PostHog no registraba (web-55).
    ph.capture(e[0], e[1] || {}, /^clic_(probar|oposiciones|tienda)$/.test(e[0]) ? { send_instantly: true } : undefined);
  }

  // Clics en cualquier enlace a probar.html. La portada marca los suyos con data-origen.
  // Y los de la portada a /oposiciones/ marcados con data-origen: clic_oposiciones (web-55).
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest("a[href]");
    if (!a) return;
    var u;
    try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return; }
    // A una tienda (web-66; embudo, 14/12): tienda app_store o google_play; origen, el ref de la
    // visita o, sin él, web_portada, web_ficha, web_indice, web_fijo o descarga (lo mismo que va
    // en la campaña de la tienda); oposicion, el código de la ficha o general; pagina, el tipo de
    // página; y boton, el data-origen de siempre (portada_arriba, portada_faq, metodo…). Solo códigos.
    var tienda = u.hostname === "apps.apple.com" ? "app_store" : u.hostname === "play.google.com" ? "google_play" : null;
    if (tienda) {
      var t = window.trzTienda || {};
      var boton = a.dataset.origen;
      if (!/^(portada_arriba|portada_faq|metodo|probar|web_ficha|web_indice|web_fijo|descarga)$/.test(boton || "")) boton = /^\/probar(\.html)?$/.test(location.pathname) ? "probar" : "otro";
      var origen = ref || (a.dataset.campana === "web_fijo" ? "web_fijo" : t.pagina) || "otro";
      cola.push(["clic_tienda", { tienda: tienda, origen: origen, oposicion: t.oposicion || "general", pagina: t.pagina || "otro", boton: boton }]);
      return;
    }
    if (u.origin !== location.origin) return;
    if (/^\/oposiciones\/(index\.html)?$/.test(u.pathname) && a.dataset.origen) {
      cola.push(["clic_oposiciones", { origen: a.dataset.origen }]);
      return;
    }
    if (!/^\/probar(\.html)?$/.test(u.pathname) || /^\/probar(\.html)?$/.test(location.pathname)) return;
    var datos = document.getElementById("datos"), props = {};
    if (a.dataset.origen) props.origen = a.dataset.origen;
    else if (datos) props.origen = "ficha";
    else if (/^\/oposiciones\/(index\.html)?$/.test(location.pathname)) props.origen = "indice";
    else props.origen = "otro";
    if (datos) { try { props.organismo = JSON.parse(datos.textContent).organismo.codigo; } catch (e) { /* sin organismo */ } }
    cola.push(["clic_probar", props]);
  }, true);

  // Al abrir una pregunta frecuente de la portada: faq_abierta con su identificador corto,
  // no el texto (web-61). toggle no sube por el árbol: se escucha en la fase de captura.
  document.addEventListener("toggle", function (ev) {
    var d = ev.target;
    if (d && d.tagName === "DETAILS" && d.open && d.dataset && d.dataset.faq) cola.push(["faq_abierta", { pregunta: d.dataset.faq }]);
  }, true);

  function cargar() {
    var s = document.createElement("script");
    s.src = "https://eu-assets.i.posthog.com/static/array.js";
    s.async = true;
    s.onload = function () {
      var ph = window.posthog;
      if (!ph || typeof ph.init !== "function") return;
      ph.init(CLAVE, {
        api_host: "https://eu.i.posthog.com",
        ui_host: "https://eu.posthog.com",
        cookieless_mode: "always",
        persistence: "memory",
        person_profiles: "never",
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        capture_dead_clicks: false,
        rageclick: false,
        enable_heatmaps: false,
        disable_session_recording: true,
        disable_surveys: true,
        disable_web_experiments: true,
        advanced_disable_feature_flags: true,
        disable_compression: true,
        before_send: antesDeEnviar,
        loaded: function (ph) {
          ph.register(ref ? { canal: "web", ref: ref } : { canal: "web" });
          ph.capture("$pageview");
          // Lo que se apuntó antes de cargar, y desde ahora, directo.
          for (var i = 0; i < cola.length; i++) enviar(ph, cola[i]);
          cola.length = 0;
          cola.push = function (e) { enviar(ph, e); return 0; };
          listo();
        },
      });
    };
    s.onerror = function () { listo(); /* bloqueado o sin red: la web sigue igual */ };
    document.head.appendChild(s);
  }
  // Después de load y, si el navegador lo permite, cuando quede ocioso: no compite con la página.
  function cuandoOcioso() {
    if (window.requestIdleCallback) window.requestIdleCallback(cargar, { timeout: 3000 });
    else setTimeout(cargar, 0);
  }
  // La página /descarga, al momento: se va enseguida a la tienda.
  if (typeof window.trzListo === "function") cargar();
  else if (document.readyState === "complete") cuandoOcioso();
  else window.addEventListener("load", cuandoOcioso);
})();
