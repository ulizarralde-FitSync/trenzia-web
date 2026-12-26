// Portada: «la semana que se monta» y «prueba tu nota» (borrador, 26/12).
//
// La semana: las sesiones caen en su día una sola vez, cuando la figura entra en
// pantalla. Sin JavaScript o con «reducir movimiento», se ve quieta desde el principio.
//
// Prueba tu nota: una prueba, una marca, los puntos. El cálculo es el de la app
// (nota.js a través de logica.js, igual que las fichas de /oposiciones). Los datos
// salen de la propia ficha, así que no hay un baremo copiado aquí. La marca no
// sale del navegador ni se guarda.
(function () {
  "use strict";
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alVer = (el, margen, fn) => {
    if (!el) return;
    if (!("IntersectionObserver" in window)) return fn();
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
    }, { rootMargin: margen });
    io.observe(el);
  };

  // ── La semana ───────────────────────────────────────────────────────────────
  const semana = document.querySelector(".semana");
  if (semana && !quieto) {
    semana.classList.add("por-montar");
    alVer(semana, "0px 0px -20% 0px", () => requestAnimationFrame(() => semana.classList.add("montada")));
  }

  // ── Prueba tu nota ──────────────────────────────────────────────────────────
  const caja = document.getElementById("nota-rapida");
  if (!caja) return;
  const $ = (id) => document.getElementById(id);
  const selOpo = $("nr-opo"), selPrueba = $("nr-prueba"), rango = $("nr-marca");
  const txtMarca = $("nr-marca-txt"), txtPuntos = $("nr-puntos"), txtVeredicto = $("nr-veredicto");
  const barra = $("nr-barra"), enlace = $("nr-enlace"), lectura = $("nr-lectura"), sexos = caja.querySelectorAll("[data-sexo]");
  const EDAD = 25;
  const fichas = {};
  let N, W, T, datos, conv, sexo = "F", pruebas = [], actual = null, mostrado = null, medido = false;
  const medir = (nombre, props) => (globalThis.trz = globalThis.trz || []).push([nombre, props]);

  const carga = (src) => new Promise((ok, mal) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = mal;
    document.head.appendChild(s);
  });
  let motor = null;
  const preparaMotor = () => motor || (motor = ["/oposiciones/nota.js", "/oposiciones/logica.js", "/oposiciones/textos.js"]
    .reduce((p, src) => p.then(() => carga(src)), Promise.resolve())
    .then(() => { N = globalThis.TrenziaNota; W = globalThis.TrenziaWeb; T = globalThis.TrenziaTextos; }));

  async function ficha(slug) {
    if (!fichas[slug]) {
      fichas[slug] = fetch(`/oposiciones/${slug}.html`).then((r) => r.text()).then((html) => {
        const el = new DOMParser().parseFromString(html, "text/html").getElementById("datos");
        return JSON.parse(el.textContent);
      });
    }
    return fichas[slug];
  }

  // Decimales del baremo (máximo 2): el deslizador nunca es más grueso que las bases.
  const decimales = (b) => Math.min(2, Math.max(...[b.marca_apto, b.marca_max].filter((x) => x != null)
    .map((x) => (String(x).split(".")[1] || "").length)));
  // Escalón del deslizador: el de las bases; en tiempos cortos, al menos décimas; en los largos, segundos.
  function paso(b) {
    const d = decimales(b), grande = Math.max(b.marca_apto, b.marca_max ?? 0) >= 100;
    if (b.metrica === "Time") return grande ? 1 : Math.pow(10, -Math.max(1, d));
    if (b.metrica === "Distance" && b.unidad === "m") return Math.pow(10, -Math.max(2, d)) * 5;
    return Math.pow(10, -d);
  }
  // El deslizador va siempre de peor (izquierda) a mejor (derecha), también en tiempos.
  // En las pruebas de solo apto (sin marca máxima), un 30 % a cada lado del mínimo.
  function extremos(b) {
    const apto = b.marca_apto, baja = b.sentido === "Down";
    const max = b.marca_max ?? (baja ? apto * 0.7 : apto * 1.5);
    const holgura = Math.abs(max - apto) * 0.6 || Math.abs(apto) * 0.3 || 1;
    return { peor: baja ? apto + holgura : Math.max(0, apto - holgura), mejor: max };
  }
  // Redondeo sin restos de coma flotante (11,6 y no 11,600000000000001, que ya no da el apto).
  const redondea = (v, s) => Number((Math.round(v / s) * s).toFixed(4));
  const marcaDe = (p, pos) => {
    const { peor, mejor } = extremos(p.b);
    return redondea(peor + (mejor - peor) * pos / 1000, paso(p.b));
  };
  const posDe = (p, marca) => {
    const { peor, mejor } = extremos(p.b);
    return Math.round(((marca - peor) / (mejor - peor)) * 1000);
  };

  async function eligeOposicion() {
    caja.classList.add("cargando");
    await preparaMotor();
    const slug = selOpo.value;
    const d = await ficha(slug);
    if (selOpo.value !== slug) return; // ya han elegido otra: manda la última
    datos = d;
    const convs = datos.organismo.convocatorias;
    let i = W.convocatoriaPorDefecto(convs);
    if (!W.tieneMarcas(convs[i])) i = Math.max(0, convs.findIndex((c) => W.tieneMarcas(c)));
    conv = convs[i];
    enlace.href = `/oposiciones/${slug}.html`;
    caja.classList.remove("cargando");
    eligeSexo(sexo, true);
  }

  function eligeSexo(s, mantenerPrueba) {
    sexo = s;
    sexos.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.sexo === s)));
    if (!conv) return;
    const antes = mantenerPrueba ? null : selPrueba.value;
    // Las pruebas de este sexo con baremo para 25 años, según nota.js.
    pruebas = W.puntuar(N, conv, sexo, EDAD, {}).pruebas
      .filter((p) => p.baremo && p.baremo.marca_apto != null && p.baremo.marca_apto !== p.baremo.marca_max)
      .map((p) => {
        const cat = datos.pruebas_catalogo[p.codigo] || {};
        return { codigo: p.codigo, nombre: cat.nombre || p.codigo, mmss: T.enMinutos(p.prueba), b: { ...p.baremo, unidad: cat.unidad } };
      });
    selPrueba.innerHTML = "";
    for (const p of pruebas) selPrueba.add(new Option(p.nombre, p.codigo));
    if (antes && pruebas.some((p) => p.codigo === antes)) selPrueba.value = antes;
    eligePrueba();
  }

  function eligePrueba() {
    actual = pruebas.find((p) => p.codigo === selPrueba.value) || null;
    caja.classList.toggle("sin-pruebas", !actual);
    if (!actual) return;
    // Empieza en el mínimo: lo primero que se ve es qué da el apto. Si el redondeo del
    // deslizador lo deja justo por fuera, un paso hacia «mejor».
    let pos = posDe(actual, actual.b.marca_apto);
    const baja = actual.b.sentido === "Down";
    while (pos < 1000 && (baja ? marcaDe(actual, pos) > actual.b.marca_apto : marcaDe(actual, pos) < actual.b.marca_apto)) pos++;
    rango.value = String(pos);
    mostrado = null;
    calcula();
  }

  function pinta(puntos, max) {
    txtPuntos.textContent = `${T.num(puntos)} de ${T.num(max)}`;
    barra.style.setProperty("--lleno", max ? Math.max(0, Math.min(1, puntos / max)) : 0);
  }
  // Lo que lee el lector de pantalla: una frase al soltar, no cada número del contador.
  let tLectura = 0;
  const lee = (frase) => { clearTimeout(tLectura); tLectura = setTimeout(() => (lectura.textContent = frase), 400); };

  function calcula() {
    if (!actual) return;
    const marca = marcaDe(actual, Number(rango.value));
    const b = actual.b;
    txtMarca.textContent = T.marca(marca, b.metrica, b.unidad, actual.mmss);
    rango.setAttribute("aria-valuetext", txtMarca.textContent);
    const p = W.puntuar(N, conv, sexo, EDAD, { [actual.codigo]: marca }).pruebas.find((x) => x.codigo === actual.codigo);
    const apto = !!(p && p.r && p.r.is_apto);
    caja.classList.toggle("apto", apto);
    const puntos = p && p.puntosBases != null ? p.puntosBases : null;
    const max = p && !p.soloApto ? p.puntosMaxBases : null;
    // Prueba de solo apto: sin puntos, el veredicto en grande.
    if (max == null || puntos == null) {
      caja.classList.add("solo-apto");
      txtPuntos.textContent = apto ? "Apto" : "No apto";
      txtVeredicto.textContent = "Esta prueba no da puntos";
      barra.style.setProperty("--lleno", apto ? 1 : 0);
      mostrado = null;
      return lee(`${txtMarca.textContent}: ${apto ? "apto" : "no apto"}`);
    }
    caja.classList.remove("solo-apto");
    txtVeredicto.textContent = apto ? "Apto" : "No llegas al mínimo";
    lee(`${txtMarca.textContent}: ${T.num(puntos)} de ${T.num(max)} puntos, ${apto ? "apto" : "no llegas al mínimo"}`);
    // Los puntos cuentan hasta el valor nuevo (un cuarto de segundo). Directos con «reducir
    // movimiento» o con la pestaña oculta, donde el navegador no anima.
    const desde = mostrado == null ? puntos : mostrado;
    mostrado = puntos;
    if (quieto || document.hidden || desde === puntos) return pinta(puntos, max);
    const t0 = performance.now();
    const cuadro = (t) => {
      if (mostrado !== puntos) return;
      const k = Math.min(1, (t - t0) / 250), e = 1 - Math.pow(1 - k, 3);
      pinta(k < 1 ? Math.round((desde + (puntos - desde) * e) * 100) / 100 : puntos, max);
      if (k < 1) requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
    // Por si el navegador deja de animar a mitad: el valor final llega igual.
    setTimeout(() => { if (mostrado === puntos) pinta(puntos, max); }, 320);
  }

  selOpo.addEventListener("change", () => eligeOposicion());
  selPrueba.addEventListener("change", () => eligePrueba());
  sexos.forEach((b) => b.addEventListener("click", () => eligeSexo(b.dataset.sexo)));
  rango.addEventListener("input", () => {
    calcula();
    if (!medido) { medido = true; medir("portada_nota", { organismo: selOpo.value }); }
  });

  // Se prepara al acercarse a la sección: la portada no carga el motor si nadie baja hasta aquí.
  caja.classList.add("lista");
  alVer(caja, "0px 0px 400px 0px", () => eligeOposicion().catch(() => caja.classList.add("fallo")));
})();
