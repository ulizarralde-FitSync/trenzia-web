// Página de un organismo: selector de convocatorias y calculadora (encargos
// web-01 y web-05).
//
// Solo pinta. La edad, qué baremo toca, los puntos, el apto y la nota los
// calcula TrenziaNota (nota.js, el código de la app), a través de TrenziaWeb
// (logica.js). La edad, la fecha de nacimiento y las marcas no salen del
// navegador ni se guardan.
(function () {
  "use strict";
  const N = TrenziaNota, W = TrenziaWeb, T = TrenziaTextos;
  const D = JSON.parse(document.getElementById("datos").textContent);
  const convs = D.organismo.convocatorias;
  const cat = D.pruebas_catalogo;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  let conv = W.convocatoriaPorDefecto(convs);
  let sexo = "M";
  let nacimiento = null, edadEscrita = null;
  const marcasPulifano = {};

  // Estadísticas sin cookies (web-52, /analitica.js): códigos y resultado, nunca las marcas ni la edad.
  const medir = (nombre, props) => (globalThis.trz = globalThis.trz || []).push([nombre, props]);
  const org = D.organismo.codigo;
  let medidaUsada = false, medidaNota = false;
  medir("ficha_vista", { organismo: org, tipo: D.organismo.tipo, ambito: D.organismo.ambito });

  // ── Selector de convocatorias ───────────────────────────────────────────────
  function eligeConvocatoria(i) {
    conv = i;
    document.querySelectorAll("[data-conv]").forEach((b) => b.setAttribute("aria-checked", String(Number(b.dataset.conv) === i)));
    document.querySelectorAll("[data-detalle]").forEach((s) => (s.hidden = Number(s.dataset.detalle) !== i));
    pintaCalculadora();
  }
  document.querySelectorAll("[data-conv]").forEach((b) => b.addEventListener("click", () => eligeConvocatoria(Number(b.dataset.conv))));

  // ── Edad ────────────────────────────────────────────────────────────────────
  function edadActual(c) {
    const ref = c.edad_referencia || {};
    if (ref.fecha) return W.edadEn(N, nacimiento, ref.fecha);
    return edadEscrita;
  }
  function pintaEdad(c) {
    const caja = $("edad-caja");
    if (!N.necesitaEdad(c)) { caja.innerHTML = ""; return; }
    const ref = c.edad_referencia || {};
    if (ref.fecha) {
      const sinConfirmar = ref.confirmada === false ? ` ${T.SIN_CONFIRMAR}.` : "";
      caja.innerHTML = `<div class="fecha-nac"><label for="nac">Fecha de nacimiento</label>
        <input id="nac" type="date" value="${esc(nacimiento ?? "")}" autocomplete="off">
        <span class="unidad" id="edad-dice"></span></div>
        <p class="nota-edad">Las marcas cambian según la edad que tengas el ${esc(T.fecha(ref.fecha))}.${esc(sinConfirmar)} Tu fecha no sale de este navegador.</p>`;
      $("nac").addEventListener("input", (e) => { nacimiento = e.target.value || null; pintaPruebas(); });
    } else {
      const cuando = T.cuando(ref.regla);
      caja.innerHTML = `<div class="fecha-nac"><label for="edad">¿Qué edad tendrás ${esc(cuando)}?</label>
        <input id="edad" inputmode="numeric" autocomplete="off" value="${esc(edadEscrita ?? "")}" style="max-width:90px"> <span class="unidad">años</span></div>
        <p class="nota-edad">Las bases cuentan la edad ${esc(cuando)} y todavía no tenemos esa fecha. No sale de este navegador.</p>`;
      $("edad").addEventListener("input", (e) => {
        const v = parseInt(e.target.value, 10);
        edadEscrita = Number.isFinite(v) && v > 0 && v < 120 ? v : null;
        pintaPruebas();
      });
    }
  }

  // ── Calculadora ─────────────────────────────────────────────────────────────
  function pintaCalculadora() {
    const c = convs[conv];
    $("calc").hidden = false;
    if (!W.tieneMarcas(c)) {
      $("calc-cuerpo").innerHTML = `<p class="msg">Esta convocatoria aún no tiene marcas cargadas.</p>`;
      $("edad-caja").innerHTML = "";
      $("total").hidden = true;
      return;
    }
    pintaEdad(c);
    pintaPruebas();
  }

  function pintaPruebas() {
    const c = convs[conv];
    if (!W.tieneMarcas(c)) return pintaCalculadora();
    const necesita = N.necesitaEdad(c);
    const edad = necesita ? edadActual(c) : null;
    if ($("edad-dice")) $("edad-dice").textContent = edad != null ? `${edad} años` : "";
    if (necesita && edad == null) {
      $("calc-cuerpo").innerHTML = `<p class="msg">Escribe tu ${c.edad_referencia && c.edad_referencia.fecha ? "fecha de nacimiento" : "edad"} para ver tus marcas.</p>`;
      $("total").hidden = true;
      return;
    }
    const res = W.puntuar(N, c, sexo, edad, {});
    if (res.pruebas.every((p) => !p.baremo)) {
      $("calc-cuerpo").innerHTML = `<p class="msg">Esta convocatoria no tiene marcas para ${sexo === "M" ? "hombres" : "mujeres"}${edad != null ? ` de ${edad} años` : ""}.</p>`;
      $("total").hidden = true;
      return;
    }
    $("calc-cuerpo").innerHTML = res.pruebas.map((p) => {
      const nombre = (cat[p.codigo] && cat[p.codigo].nombre) || p.codigo;
      if (!p.baremo) {
        return `<section class="prueba"><h3>${esc(nombre)}</h3><p class="msg">No hay marca para ${sexo === "M" ? "hombres" : "mujeres"}${edad != null ? ` de ${edad} años` : ""} en esta prueba.</p></section>`;
      }
      const b = p.baremo, uni = cat[p.codigo] && cat[p.codigo].unidad;
      // El ejemplo, con el formato y el tamaño de esta prueba: «p. ej. 11:14» en un 2.000 m (web-46).
      const ayuda = T.ejemploCampo(b, uni);
      // En metros (balón medicinal, web-29), con decimales.
      const entero = b.metrica === "Reps" || ((b.metrica === "Distance" || b.metrica === "Height") && uni !== "m");
      return `<section class="prueba" aria-labelledby="t-${p.codigo}">
        <div class="prueba-cab"><h3 id="t-${p.codigo}">${esc(nombre)}</h3><span class="pts" id="pts-${p.codigo}"></span></div>
        ${T.comoSeHace(p.prueba.baremos).map((t) => `<p class="como">${esc(t)}</p>`).join("")}
        <p class="cond">${esc(T.condicion(b, uni, T.noElimina(c), T.enMinutos(p.prueba)))}</p>
        <div class="entrada"><input id="in-${p.codigo}" inputmode="${entero ? "numeric" : "decimal"}" autocomplete="off" placeholder="${ayuda}" value="${esc(marcasPulifano[p.codigo] ?? "")}" aria-label="Tu marca en ${esc(nombre)}, en ${esc(T.unidadCampo(b.metrica, uni))}" aria-describedby="msg-${p.codigo}"><span class="unidad">${esc(T.unidadCampo(b.metrica, uni))}</span></div>
        <div class="barra" aria-hidden="true"><i id="bar-${p.codigo}"></i></div>
        <p class="msg" id="msg-${p.codigo}" aria-live="polite"></p>
      </section>`;
    }).join("");
    res.pruebas.forEach((p) => {
      const i = $("in-" + p.codigo);
      if (i) i.addEventListener("input", (e) => { marcasPulifano[p.codigo] = e.target.value; calcula(); });
    });
    calcula();
  }

  const faltan = (x, met, uni) => `${x === 1 ? "Te falta" : "Te faltan"} ${T.cantidad(x, met, uni)}`;

  function mensaje(p, marcaTxt, notaTipo) {
    const b = p.baremo, met = b.metrica, uni = cat[p.codigo] && cat[p.codigo].unidad;
    if (marcaTxt && Number.isNaN(p.marcaLeida)) {
      return { cls: "msg no", txt: met === "Reps" ? "Escribe un número entero de repeticiones." : met === "Periods" ? "Escribe los periodos en medios (9 o 9,5)." : met === "Time" ? "Escribe segundos (31,5) o minutos y segundos (3:45)." : (met === "Distance" || met === "Height") && uni === "m" ? "Escribe los metros (5,40)." : met === "Distance" || met === "Height" ? "Escribe los centímetros, sin decimales." : "Escribe solo el número." };
    }
    const q = W.queFalta(p);
    if (!q) return { cls: "msg", txt: "Escribe tu marca." };
    // Por debajo de la tabla, pero esta convocatoria no elimina por una prueba (web-26).
    if (p.noElimina) return { cls: "msg", txt: `0 puntos (en esta convocatoria no elimina: cuenta en la ${notaTipo === "media" ? "media" : "nota"}). Con ${T.cantidad(q.falta, met, uni)} ${b.sentido === "Up" ? "más" : "menos"} subes a ${T.puntos(p.puntosMinBases)}.` };
    if (!q.apto) return { cls: "msg no", txt: `No apto. ${faltan(q.falta, met, uni)} para el apto.` };
    // Donde el 0 no elimina, ninguna prueba tiene apto propio: solo los puntos (web-27).
    if (T.noElimina(convs[conv])) {
      if (q.maximo) return { cls: "msg ok", txt: "Puntuación máxima." };
      if (q.falta != null) return { cls: "msg ok", txt: `Con ${T.cantidad(q.falta, met, uni)} ${q.up ? "más" : "menos"} subes a ${T.puntos(q.puntos)}.` };
      return { cls: "msg ok", txt: "" };
    }
    if (q.maximo) return { cls: "msg ok", txt: "Apto con la nota máxima." };
    if (q.falta != null) return { cls: "msg ok", txt: `Apto. Con ${T.cantidad(q.falta, met, uni)} ${q.up ? "más" : "menos"} subes a ${T.num(q.puntos)} puntos.` };
    return { cls: "msg ok", txt: "Apto." };
  }

  function calcula() {
    const c = convs[conv];
    const edad = N.necesitaEdad(c) ? edadActual(c) : null;
    const marcas = {}, leidas = {};
    for (const p of c.pruebas) {
      const b = p.baremos[0];
      const v = W.leeMarca(marcasPulifano[p.codigo], b && b.metrica, cat[p.codigo] && cat[p.codigo].unidad);
      leidas[p.codigo] = v;
      marcas[p.codigo] = Number.isNaN(v) ? null : v;
    }
    // Una marca que no puede ser lo que se quería («11,6» en un 2.000 m, «1:5», «0»…) no se
    // puntúa: cuenta como vacía y sale un aviso. Se mira con el baremo de esta persona (web-46).
    const avisos = {};
    for (const p of W.puntuar(N, c, sexo, edad, marcas).pruebas) {
      const a = p.baremo && T.revisaMarca(marcasPulifano[p.codigo], marcas[p.codigo], p.baremo, cat[p.codigo] && cat[p.codigo].unidad);
      if (a) { avisos[p.codigo] = a; marcas[p.codigo] = null; }
    }
    const res = W.puntuar(N, c, sexo, edad, marcas);
    // Una vez por página: la primera marca válida y la primera nota o apto completo.
    if (!medidaUsada && Object.values(marcas).some((v) => v != null)) {
      medidaUsada = true;
      medir("calculadora_usada", { organismo: org, convocatoria: c.clave });
    }
    if (!medidaNota && res.nota.completas) {
      medidaNota = true;
      medir("calculadora_nota", { organismo: org, resultado: res.nota.apto === true ? "apto" : res.nota.apto === false ? "no_apto" : "puntos" });
    }
    for (const p of res.pruebas) {
      if (!p.baremo) continue;
      p.marcaLeida = leidas[p.codigo];
      const ptsEl = $("pts-" + p.codigo), bar = $("bar-" + p.codigo), msg = $("msg-" + p.codigo);
      if (avisos[p.codigo]) {
        ptsEl.textContent = "–";
        bar.style.width = "0";
        msg.className = "msg aviso";
        msg.textContent = avisos[p.codigo].txt;
        continue;
      }
      if (!p.soloApto && res.modelo === "points") {
        // En la escala de las bases (Cuenca: de 5 a 10), como los da nota.js.
        ptsEl.innerHTML = `${p.puntosBases == null ? "–" : T.num(p.puntosBases)}<small> / ${T.num(p.puntosMaxBases)}</small>`;
        const span = p.puntosMax - (p.puntosMin ?? 0);
        bar.style.width = p.r.is_apto && p.puntos != null && span > 0 ? `${Math.max(4, ((p.puntos - p.puntosMin) / span) * 100)}%` : "0";
      } else {
        ptsEl.textContent = p.r.label === "Sin marca" ? "–" : p.r.is_apto ? "Apto" : "No apto";
        bar.style.width = p.r.is_apto ? "100%" : "0";
      }
      const m = mensaje(p, marcasPulifano[p.codigo], res.nota.tipo);
      msg.className = m.cls;
      msg.textContent = m.txt;
    }
    pintaTotal(c, res);
    pintaResultado(res);
  }

  /**
   * La frase de encima de «Prepáralas con Trenzia» (web-61). El caso lo decide nota.js (apto,
   * porDebajo y cada prueba); la diferencia es la misma «te faltan…» de la prueba. La web no calcula nada nuevo.
   */
  function pintaResultado(res) {
    const n = res.nota, el = $("resultado");
    if (!el) return;
    const sigue = "Trenzia te dice qué entrenar cada día para";
    // Las pruebas con marca que quedan por debajo, con lo que les falta para el apto.
    const bajo = res.pruebas
      .filter((p) => p.baremo && p.marca != null && p.r.label !== "Sin marca" && (n.porDebajo.includes(p.codigo) || p.r.is_apto === false))
      .map((p) => ({ p, q: W.queFalta(p) }))
      .filter((x) => x.q && !x.q.apto && x.q.falta > 0);
    if (bajo.length) {
      // La más lejos del apto, en proporción a su marca: segundos, repeticiones y centímetros no se comparan tal cual.
      const rel = (x) => x.q.falta / (Math.abs(Number(x.p.baremo.marca_apto)) || 1);
      const peor = bajo.reduce((a, b) => (rel(b) > rel(a) ? b : a));
      const nombre = ((cat[peor.p.codigo] && cat[peor.p.codigo].nombre) || peor.p.codigo).replace(/^\p{Lu}(?!\p{Lu})/u, (x) => x.toLowerCase());
      const otras = bajo.length - 1;
      const y = otras ? `, y ${otras === 1 ? "otra prueba está" : `otras ${otras} pruebas están`} por debajo` : "";
      el.textContent = `${faltan(peor.q.falta, peor.p.baremo.metrica, cat[peor.p.codigo] && cat[peor.p.codigo].unidad)} en ${nombre}${y}. ${sigue} recortarlo.`;
      return;
    }
    // Por puntos con mínimo total o de media (Ertzaintza): ninguna prueba por debajo, pero no llega.
    if (res.modelo === "points" && n.completas && n.apto === false && n.faltan > 0) {
      el.textContent = `${n.faltan === 1 ? "Te falta" : "Te faltan"} ${T.puntos(n.faltan)} ${n.tipo === "media" ? "de media" : "para el total"}. ${sigue} subirlos.`;
      return;
    }
    if (n.apto === true && n.completas && !(n.sinCargar && n.sinCargar.length) && !n.sinBaremo) {
      el.textContent = "Con estas marcas hoy tendrías el apto. Trenzia te ayuda a mantenerlo y a subir nota hasta el examen.";
      return;
    }
    // Las pruebas oficiales para este sexo, cargadas o no.
    const total = n.total + (n.sinCargar ? n.sinCargar.length : 0);
    el.textContent = total === 1 ? "Trenzia mete esta prueba en un plan y lo ajusta cada día." : `Trenzia reparte estas ${total} pruebas en un plan y lo ajusta cada día.`;
  }

  function pintaTotal(c, res) {
    const n = res.nota, regla = c.nota.regla_global;
    $("total").hidden = false;
    if (res.modelo === "points") {
      const etiqueta = n.tipo === "media" ? "Tu media" : "Tu nota";
      $("total-titulo").textContent = etiqueta;
      $("tot").innerHTML = `${n.valor == null ? "–" : T.num(n.valor)}<small> de ${T.num(n.maximo)}</small>`;
    } else {
      $("total-titulo").textContent = "Pruebas aptas";
      // Las oficiales sin cargar también cuentan en el total (aún no se pueden aprobar aquí).
      $("tot").innerHTML = `${n.aptas}<small> de ${n.total + n.sinCargar.length}</small>`;
    }
    const coef = T.coeficiente(c);
    $("coef").textContent = coef ?? "";
    $("coef").hidden = !coef;
    const li = [];
    if (regla && regla.min_por_prueba != null) {
      // Con excepciones o ceros (A-61, web-59) cambia la frase; el verde o el rojo sigue saliendo de nota.porDebajo.
      const minimo = T.minimoEnCadaPrueba(regla);
      const frase = minimo ? minimo.charAt(0).toUpperCase() + minimo.slice(1) : T.cerosTexto(regla);
      li.push(`<li class="${n.porDebajo.length ? "no" : n.completas ? "ok" : ""}">${esc(frase)}</li>`);
    }
    if (regla && regla.min_total != null) {
      const cls = n.porDebajo.length ? "" : !n.completas ? "" : n.apto ? "ok" : "no";
      const falta = n.valor != null && n.faltan > 0 ? ` (te faltan ${T.num(n.faltan)})` : "";
      li.push(`<li class="${cls}">${n.tipo === "media" ? "Media" : "Total"} de al menos ${T.num(regla.min_total)}${falta}</li>`);
    }
    if (res.pruebas.some((p) => p.baremo && p.soloApto && res.modelo === "points")) {
      li.push(`<li class="${n.porDebajo.length ? "no" : n.completas ? "ok" : ""}">Apto en las pruebas que no dan puntos</li>`);
    }
    // Sin mínimos de puntos (Madrid), el apto es llegar al apto en todas, como en nota.js.
    const sinMinimos = !regla || (regla.min_por_prueba == null && regla.min_total == null);
    if (sinMinimos || res.modelo !== "points") li.push(`<li class="${n.porDebajo.length ? "no" : !n.completas || n.apto == null ? "" : n.apto ? "ok" : "no"}">Apto en todas las pruebas</li>`);
    $("regla").innerHTML = li.join("");
    $("veredicto").textContent = T.veredicto(n, (codigo) => (cat[codigo] && cat[codigo].nombre) || codigo);
  }

  document.querySelectorAll("[data-sexo]").forEach((b) => b.addEventListener("click", () => {
    sexo = b.dataset.sexo;
    document.querySelectorAll("[data-sexo]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    pintaPruebas();
  }));

  eligeConvocatoria(conv);
})();
