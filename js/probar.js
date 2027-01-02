(() => {
  "use strict";
  // Página de descarga desde que la app está en las tiendas (web-66). El formulario
  // de alta ya no está; solo queda pedir el enlace de baja y borrado.
  // ?oposicion= y ?ref= pueden seguir llegando de las fichas y de las redes: no se usan aquí
  // (ref.js y analitica.js leen ?ref= por su cuenta).
  const API = "https://zbmtqhipmnsztplraeqk.supabase.co/functions/v1/beta-testers";
  const abierto = Date.now();
  const $ = (id) => document.getElementById(id);
  // probar.html#ya viene de «pedir el enlace otra vez».
  if (location.hash === "#ya") $("ya").open = true;

  // ── «¿Ya te apuntaste?»: manda el enlace de baja y borrado ──
  $("form-enlace").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("err-enlace").textContent = "";
    const boton = $("enviar-enlace");
    boton.disabled = true;
    try {
      const r = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion: "enlace", email: $("email-enlace").value, web: $("web-enlace").value, ms: Date.now() - abierto }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok) {
        $("form-enlace").hidden = true;
        const h = $("hecho-enlace");
        h.hidden = false;
        h.textContent = "Si ese correo está en la lista, te acabamos de mandar el enlace. Si no lo ves en unos minutos, mira en correo no deseado.";
      } else {
        $("err-enlace").textContent = (d.errores && d.errores.email) || d.message || "Algo ha fallado. Inténtalo de nuevo.";
      }
    } catch {
      $("err-enlace").textContent = "No hemos podido conectar. Inténtalo de nuevo.";
    } finally {
      boton.disabled = false;
    }
  });
})();
