/* =====================================================================
   ISAENMISA · DETALLES DE INTERACCIÓN
   - Cursor de estrella roja (solo ratón; en táctil se usa el nativo)
   - Huella al hacer clic: 3–4 puntitos rojos que se desvanecen
   - Fotografías sueltas que se pueden desplazar un poco, como en una mesa
   - Lupa: al pasar el cursor por una fotografía aparece una zona ampliada
   No cambia ningún contenido: solo añade capas de interacción.
   ===================================================================== */
(function () {
  "use strict";

  var raton = window.matchMedia("(hover: hover) and (pointer: fine)");
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ESTRELLA = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#i-estrella"/></svg>';
  var CAMPOS = "input, textarea, select, [contenteditable], iframe, video";
  var INTERACTIVOS = "a, button, label, summary, [role='button'], [data-visor], .medio--suelta";

  /* ------------------------------------------------------------------
     Cursor de estrella
     ------------------------------------------------------------------ */
  var cursor = null, x = -100, y = -100, pendiente = false, quieto;

  function pintar() {
    pendiente = false;
    cursor.style.transform = "translate3d(" + x + "px," + y + "px,0)";
  }
  function crearCursor() {
    if (cursor) return;
    cursor = document.createElement("div");
    cursor.className = "cursor-estrella oculto-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<span class="cursor-estrella__forma">' + ESTRELLA + "</span>";
    document.body.appendChild(cursor);
    document.documentElement.classList.add("cursor-propio");
  }
  function quitarCursor() {
    if (!cursor) return;
    cursor.remove(); cursor = null;
    document.documentElement.classList.remove("cursor-propio");
  }

  function alMover(e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    if (!cursor) return;
    x = e.clientX; y = e.clientY;
    if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); }
    var t = e.target instanceof Element ? e.target : null;
    var enCampo = !!(t && t.closest(CAMPOS));
    cursor.classList.toggle("oculto-cursor", enCampo);
    cursor.classList.toggle("sobre", !enCampo && !!(t && t.closest(INTERACTIVOS)));
    cursor.classList.remove("quieta");
    clearTimeout(quieto);
    quieto = setTimeout(function () { if (cursor) cursor.classList.add("quieta"); }, 2200);
  }

  // Huella: unos puntitos rojos que se quedan un instante donde se hace clic
  function huella(e) {
    if (!cursor || reducido.matches || e.button !== 0) return;
    if (e.target instanceof Element && e.target.closest(CAMPOS)) return;
    var n = 3 + Math.round(Math.random()), base = Math.random() * Math.PI * 2;
    for (var i = 0; i < n; i++) {
      var p = document.createElement("span"), a = base + i * (2.2 + Math.random() * 0.6), d = 9 + Math.random() * 9;
      p.className = "huella";
      p.style.left = e.clientX + Math.cos(a) * d + "px";
      p.style.top = e.clientY + Math.sin(a) * d + "px";
      p.style.setProperty("--t", (2.5 + Math.random() * 3).toFixed(1) + "px");
      p.style.animationDelay = i * 55 + "ms";
      document.body.appendChild(p);
      p.addEventListener("animationend", function () { this.remove(); });
    }
  }

  function preparar() {
    if (raton.matches) crearCursor(); else quitarCursor();
  }
  preparar();
  if (raton.addEventListener) raton.addEventListener("change", preparar);
  document.addEventListener("pointermove", alMover, { passive: true });
  document.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && cursor) { cursor.classList.add("pulsa"); huella(e); }
  }, { passive: true });
  document.addEventListener("pointerup", function () { if (cursor) cursor.classList.remove("pulsa"); }, { passive: true });
  document.documentElement.addEventListener("mouseleave", function () { if (cursor) cursor.classList.add("oculto-cursor"); });
  document.documentElement.addEventListener("mouseenter", function () { if (cursor) cursor.classList.remove("oculto-cursor"); });
  window.addEventListener("blur", function () { if (cursor) cursor.classList.add("oculto-cursor"); });

  /* ------------------------------------------------------------------
     Lupa sobre fotografías
     ------------------------------------------------------------------ */
  var lupa = document.createElement("div"), lupaFuente = null, lupaPendiente = false, lupaEvento = null;
  lupa.className = "lupa"; lupa.setAttribute("aria-hidden", "true");
  document.body.appendChild(lupa);
  var AUMENTO = 2.2, cacheSVG = new WeakMap();

  function fuente(el) {
    if (el.tagName === "IMG") return el.currentSrc || el.src;
    if (cacheSVG.has(el)) return cacheSVG.get(el);
    // marcador de posición (SVG): se convierte en imagen con sus colores reales
    var color = getComputedStyle(el).color;
    var s = new XMLSerializer().serializeToString(el).replace(/currentColor/g, color);
    if (s.indexOf("xmlns=") < 0) s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    s = s.replace(/<text /g, '<text font-family="Anonymous Pro, monospace" fill="' + color + '" ');
    var url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    cacheSVG.set(el, url);
    return url;
  }
  function moverLupa() {
    lupaPendiente = false;
    var e = lupaEvento; if (!e || !lupaFuente) return;
    var r = lupaFuente.getBoundingClientRect();
    var px = e.clientX - r.left, py = e.clientY - r.top;
    if (px < 0 || py < 0 || px > r.width || py > r.height) { esconderLupa(); return; }
    var tam = lupa.offsetWidth / 2;
    lupa.style.transform = "translate3d(" + (e.clientX - tam) + "px," + (e.clientY - tam) + "px,0)";
    lupa.style.backgroundSize = r.width * AUMENTO + "px " + r.height * AUMENTO + "px";
    lupa.style.backgroundPosition = -(px * AUMENTO - tam) + "px " + -(py * AUMENTO - tam) + "px";
  }
  function esconderLupa() { lupa.classList.remove("visible"); lupaFuente = null; }
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse" || arrastre) return;
    var el = e.target instanceof Element && e.target.closest(".medio img, .medio svg.marcador");
    if (!el || el === lupaFuente) return;
    lupaFuente = el;
    lupa.style.backgroundImage = 'url("' + fuente(el).replace(/"/g, "%22") + '")';
    lupa.classList.add("visible");
  });
  document.addEventListener("pointermove", function (e) {
    if (!lupaFuente || e.pointerType !== "mouse") return;
    lupaEvento = e;
    if (!lupaPendiente) { lupaPendiente = true; requestAnimationFrame(moverLupa); }
  }, { passive: true });
  document.addEventListener("pointerout", function (e) {
    if (!lupaFuente) return;
    var a = e.relatedTarget instanceof Element ? e.relatedTarget.closest(".medio img, .medio svg.marcador") : null;
    if (a !== lupaFuente) esconderLupa();
  });
  window.addEventListener("scroll", esconderLupa, { passive: true });

  /* ------------------------------------------------------------------
     Fotografías sueltas: se pueden mover un poco con el ratón
     ------------------------------------------------------------------ */
  var arrastre = null, LIMITE = 80, anularClic = false;

  document.addEventListener("pointerdown", function (e) {
    anularClic = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    var foto = e.target instanceof Element && e.target.closest(".medio--suelta");
    if (!foto) return;
    var dx = parseFloat(foto.dataset.dx) || 0, dy = parseFloat(foto.dataset.dy) || 0;
    arrastre = { foto: foto, x0: e.clientX - dx, y0: e.clientY - dy, sx: e.clientX, sy: e.clientY, movido: false, id: e.pointerId };
  });
  document.addEventListener("pointermove", function (e) {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    if (!arrastre.movido) {
      if (Math.abs(e.clientX - arrastre.sx) + Math.abs(e.clientY - arrastre.sy) < 6) return;
      arrastre.movido = true;
      arrastre.foto.classList.add("arrastrando");
      document.documentElement.classList.add("arrastrando-foto");
      esconderLupa();
    }
    var dx = Math.max(-LIMITE, Math.min(LIMITE, e.clientX - arrastre.x0));
    var dy = Math.max(-LIMITE, Math.min(LIMITE, e.clientY - arrastre.y0));
    arrastre.foto.dataset.dx = dx; arrastre.foto.dataset.dy = dy;
    arrastre.foto.style.translate = dx + "px " + dy + "px";
    arrastre.foto.style.setProperty("--empuje", (dx * 0.02).toFixed(2) + "deg");
  }, { passive: true });
  function soltar() {
    if (!arrastre) return;
    if (arrastre.movido) {
      anularClic = true;
      arrastre.foto.classList.remove("arrastrando");
      document.documentElement.classList.remove("arrastrando-foto");
    }
    arrastre = null;
  }
  document.addEventListener("pointerup", soltar);
  document.addEventListener("pointercancel", soltar);
  // Si se ha arrastrado, el clic que llega al soltar no abre el visor
  document.addEventListener("click", function (e) {
    if (anularClic) { e.preventDefault(); e.stopPropagation(); anularClic = false; }
  }, true);
  // Las imágenes no se arrastran como archivo
  document.addEventListener("dragstart", function (e) {
    if (e.target instanceof Element && e.target.closest(".medio--suelta")) e.preventDefault();
  });
})();
