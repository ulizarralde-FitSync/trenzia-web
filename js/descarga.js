// En el iPhone, el iPad o el Android: a su tienda, con la campaña que ya le puso tienda.js.
// Antes, el evento clic_tienda; analitica.js llama a trzListo en cuanto lo ha mandado (o si no
// manda nada). Como mucho 1,2 s de espera.
(function () {
  var t = window.trzTienda;
  if (!t || !(t.ios || t.android)) return;
  var a = document.querySelector(t.ios ? "a[data-tienda=app_store]" : "a[data-tienda=google_play]");
  if (!a) return;
  var ido = false;
  window.trzListo = function () { if (!ido) { ido = true; location.replace(a.href); } };
  (window.trz = window.trz || []).push(["clic_tienda", { tienda: t.ios ? "app_store" : "google_play", origen: t.origen, oposicion: "general", pagina: "descarga", boton: "redireccion" }]);
  setTimeout(window.trzListo, 1200);
})();
