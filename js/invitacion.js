/*
 * Invitación (encargo de Code servidor, 20/12): trenzia.es/i/<código>.
 * La web es estática: /i/<código> lo sirve 404.html, que salta aquí con ?c=<código>.
 * Código: 8 de [a-z2-9]. En Google Play va en el referrer (utm_source=inv-<código>), que la app
 * guarda con guardar_origen; en la App Store, como campaña (ct) y bien visible para escribirlo
 * en la pregunta de origen. Sin cookies, sin guardar nada y sin analítica en esta página.
 */
(function () {
  var c = new URLSearchParams(location.search).get("c") || "";
  var m = location.pathname.match(/^\/i\/([a-z2-9]{8})\/?$/);
  if (m) c = m[1];
  c = c.toLowerCase();
  if (!/^[a-z2-9]{8}$/.test(c)) return;
  var origen = "inv-" + c;
  document.getElementById("codigo").textContent = c.toUpperCase();
  document.getElementById("con-codigo").hidden = false;
  var ua = navigator.userAgent || "";
  var android = /Android/.test(ua);
  if (android) document.getElementById("aviso-ios").hidden = true;
  var play = document.querySelector("a[data-tienda=google_play]");
  var u = new URL(play.href);
  u.searchParams.set("referrer", "utm_source=" + origen);
  play.href = u.toString();
  document.querySelector("a[data-tienda=app_store]").href = "https://apps.apple.com/app/apple-store/id6794259784?pt=129216101&ct=" + origen + "&mt=8";
})();
