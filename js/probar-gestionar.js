(() => {
  "use strict";
  const API = "https://zbmtqhipmnsztplraeqk.supabase.co/functions/v1/beta-testers";
  const q = new URLSearchParams(location.search);
  const id = q.get("id") || "";
  const t = q.get("t") || "";
  if (t) history.replaceState(null, "", location.pathname);

  const elegir = document.getElementById("elegir");
  const res = document.getElementById("resultado");

  function mostrar(titulo, texto, enlace) {
    elegir.hidden = true;
    res.hidden = false;
    res.textContent = "";
    const h = document.createElement("h1");
    h.textContent = titulo;
    const p = document.createElement("p");
    p.textContent = texto;
    res.append(h, p);
    if (enlace) {
      const a = document.createElement("a");
      a.href = enlace[1];
      a.textContent = enlace[0];
      const pa = document.createElement("p");
      pa.appendChild(a);
      res.appendChild(pa);
    }
    res.focus();
  }

  const INVALIDO = ["Este enlace no es válido", "Puede que se haya copiado incompleto. Usa el enlace del último correo que te enviamos, o pídelo de nuevo.", ["Pedir el enlace otra vez", "probar.html#ya"]];

  if (!id || !t) {
    mostrar(...INVALIDO);
    return;
  }

  async function llamar(accion, boton) {
    const botones = document.querySelectorAll("#elegir button");
    botones.forEach((b) => (b.disabled = true));
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accion, id: /^\d+$/.test(id) ? Number(id) : id, t }) });
      const d = await r.json().catch(() => ({}));
      switch (d.estado) {
        case "baja":
          mostrar("Te has dado de baja", "No te volveremos a escribir. Tus datos se borran solos a los 30 días. La prueba cerrada ha terminado y ya no hace falta apuntarse: Trenzia está en App Store y Google Play.", ["Descarga Trenzia", "/#descarga"]);
          return;
        case "borrado":
          mostrar("Datos borrados", "Hemos borrado todo lo que nos diste al apuntarte. Gracias por tu interés en Trenzia.");
          return;
        case "invalido":
          mostrar(...INVALIDO);
          return;
      }
      throw new Error(d.message || "respuesta inesperada");
    } catch {
      botones.forEach((b) => (b.disabled = false));
      alert("No hemos podido hacerlo. Revisa tu conexión e inténtalo de nuevo.");
    }
  }

  document.getElementById("baja").addEventListener("click", (e) => llamar("baja", e.currentTarget));
  document.getElementById("borrar").addEventListener("click", (e) => {
    if (confirm("¿Seguro? Se borran tus datos y no se puede deshacer.")) llamar("borrar", e.currentTarget);
  });
})();
