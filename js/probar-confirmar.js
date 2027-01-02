(() => {
  "use strict";
  const API = "https://zbmtqhipmnsztplraeqk.supabase.co/functions/v1/beta-testers";
  const t = new URLSearchParams(location.search).get("t") || "";
  // El token no se queda en la barra de direcciones (capturas, historial).
  if (t) history.replaceState(null, "", location.pathname);

  const pedir = document.getElementById("pedir");
  const res = document.getElementById("resultado");

  function mostrar(titulo, parrafos, enlace) {
    pedir.hidden = true;
    res.hidden = false;
    res.textContent = "";
    const h = document.createElement("h1");
    h.textContent = titulo;
    res.appendChild(h);
    for (const p of parrafos) {
      const el = document.createElement("p");
      el.textContent = p;
      res.appendChild(el);
    }
    if (enlace) {
      const a = document.createElement("a");
      a.href = enlace[1];
      a.textContent = enlace[0];
      a.className = "primary";
      const p = document.createElement("p");
      p.appendChild(a);
      res.appendChild(p);
    }
    res.focus();
  }

  // Desde el web-66 no hay formulario de alta: quien llega con un enlace viejo va a la
  // página de descarga (web-67).
  const TERMINADA = "La prueba cerrada ha terminado y ya no hace falta apuntarse: Trenzia está en App Store y Google Play.";
  const DESCARGA = ["Descarga Trenzia", "/#descarga"];
  // Tras una confirmación correcta: las dos tiendas como enlaces de texto, sin data-origen.
  function tiendas() {
    const p = document.createElement("p");
    const enlace = (texto, href) => {
      const a = document.createElement("a");
      a.href = href;
      a.rel = "noopener";
      a.textContent = texto;
      return a;
    };
    p.append("Ya puedes descargarla en ",
      enlace("App Store", "https://apps.apple.com/app/id6794259784"), " y ",
      enlace("Google Play", "https://play.google.com/store/apps/details?id=com.fitsyncopo.app"), ".");
    res.appendChild(p);
  }

  if (!t) {
    mostrar("Falta el enlace", [TERMINADA], DESCARGA);
    return;
  }

  document.getElementById("confirmar").addEventListener("click", async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    b.textContent = "Confirmando…";
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accion: "confirmar", t }) });
      const d = await r.json().catch(() => ({}));
      switch (d.estado) {
        case "confirmado":
          mostrar("Plaza reservada", ["Gracias por confirmar."]);
          tiendas();
          return;
        case "ya_confirmado":
          mostrar("Tu plaza ya estaba reservada", ["Gracias por confirmar."]);
          tiendas();
          return;
        case "lista_espera":
          // Plazas cubiertas al confirmar (A-27).
          mostrar("Estás en la lista de espera", [TERMINADA], DESCARGA);
          return;
        case "caducado":
          mostrar("Este enlace ha caducado", [TERMINADA], DESCARGA);
          return;
        case "baja":
          mostrar("Te diste de baja", [TERMINADA], DESCARGA);
          return;
        case "invalido":
          mostrar("Este enlace no es válido", [TERMINADA], DESCARGA);
          return;
      }
      throw new Error(d.message || "respuesta inesperada");
    } catch {
      b.disabled = false;
      b.textContent = "Confirmar mi correo";
      alert("No hemos podido confirmar. Revisa tu conexión e inténtalo de nuevo.");
    }
  });
})();
