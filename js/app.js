/* =====================================================================
   ISAENMISA · LÓGICA DE LA WEB
   Lee el contenido de window.CONTENIDO (contenido/contenido.js) y pinta
   las páginas. No hace falta tocar este archivo para cambiar contenido.
   ===================================================================== */
(function () {
  "use strict";

  var C = window.CONTENIDO;
  var principal = document.getElementById("principal");
  var imagenesBorrador = {};           // ruta -> URL temporal (solo en vista previa)
  var galerias = {};                   // grupo -> [imágenes] para el visor
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function esPendiente(s) { return typeof s === "string" && /^\s*\[[\s\S]*\]\s*$/.test(s); }
  // Texto con marca visual si está pendiente ("[Pendiente: …]")
  function t(s) {
    if (s == null || s === "") return "";
    return esPendiente(s) ? '<span class="pendiente">' + esc(s) + "</span>" : esc(s);
  }
  function lleno(s) { return s != null && String(s).trim() !== ""; }
  function num(n) { return String(n).padStart(3, "0"); }
  function lista(a) { return Array.isArray(a) ? a : []; }
  function ruta(p) { return imagenesBorrador[p] || p; }
  function categoria(id) {
    return lista(C.categorias).filter(function (c) { return c.id === id; })[0] || { id: id, nombre: String(id || "").toUpperCase(), descripcion: "" };
  }
  function indiceProyecto(p) { return lista(C.proyectos).indexOf(p) + 1; }
  function icono(id, cls) { return '<svg class="icono ' + (cls || "") + '" aria-hidden="true" focusable="false"><use href="#' + id + '"/></svg>'; }
  function avisar(msg) {
    var a = document.getElementById("aviso");
    a.textContent = msg; a.classList.add("visible");
    clearTimeout(avisar._t); avisar._t = setTimeout(function () { a.classList.remove("visible"); }, 2600);
  }

  /* ------------------------------------------------------------------
     Recursos gráficos propios (sprite SVG reutilizable)
     ------------------------------------------------------------------ */
  function estrellaPuntos(n, rExt, rInt, cx, cy) {
    var p = [];
    for (var i = 0; i < n * 2; i++) {
      var r = i % 2 ? rInt : rExt, a = Math.PI * i / n - Math.PI / 2;
      p.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1));
    }
    return p.join(" ");
  }
  var sprite =
    '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' +
    '<symbol id="i-estrella" viewBox="0 0 100 100"><polygon points="' + estrellaPuntos(12, 50, 27, 50, 50) + '"/></symbol>' +
    '<symbol id="i-estrella-play" viewBox="0 0 100 100"><polygon points="' + estrellaPuntos(12, 50, 33, 50, 50) + '"/><polygon points="41,34 41,66 68,50" fill="#E71D1D"/></symbol>' +
    '<symbol id="i-flecha" viewBox="0 0 48 24"><path d="M2 13c9-1 20-3 40-1M33 4c4 3 7 6 11 8-4 2-8 5-11 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    '<symbol id="i-flecha-diag" viewBox="0 0 24 24"><path d="M5 19C10 14 13 10 18 6M9 5.5c3-.3 6-.4 9.5.1.4 3.4.3 6.6 0 9.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    "</svg>";
  document.body.insertAdjacentHTML("afterbegin", sprite);

  // Trazo a mano alzada (círculo) para marcar palabras, con unas gotas salpicadas
  var nMarcado = 0;
  function trazoCirculo() {
    nMarcado++;
    return '<svg class="marcado__trazo" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M150 9C114 1 46 3 18 22 -4 37 9 63 58 72c46 8 112 3 132-20 15-18-7-38-58-44-30-3-60-1-82 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>' +
      salpicadura(40 + nMarcado, { sinMancha: true, gotas: 9, radio: 40, clase: "marcado__gotas" });
  }

  /* ------------------------------------------------------------------
     Dibujos a mano (referencias visuales: garabato rojo, salpicadura,
     manchas de acuarela). Se generan con una semilla fija, así que son
     siempre iguales, y se trazan al entrar en pantalla ([data-dibujar]).
     ------------------------------------------------------------------ */
  var ROJO = "#E71D1D", ROSA = "#EE6EA9", idDibujo = 0;
  function azar(semilla) {
    return function () {
      semilla = (semilla + 0x6D2B79F5) | 0;
      var t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function f1(n) { return Math.round(n * 10) / 10; }
  function filtroCera(id, escala) {
    return '<filter id="' + id + '" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="' + (escala || 2.4) + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
  }
  // Trazo animado: duración y retardo propios para que no se dibuje todo a la vez
  function trazo(d, ancho, op, dur, ret, color) {
    return '<path pathLength="1" d="' + d + '" stroke="' + (color || "currentColor") + '" stroke-width="' + f1(ancho) + '"' + (op < 1 ? ' stroke-opacity="' + f1(op * 100) / 100 + '"' : "") + ' style="--d:' + f1(dur) + "s;--r:" + f1(ret * 100) / 100 + 's"/>';
  }

  // Garabato rojo: marco torcido, líneas largas, una zona rellena a rayones y un estallido de trazos gruesos
  function garabatoRojo(semilla) {
    var r = azar(semilla || 11), id = "cera-" + (++idDibujo), p = [], t = 0;
    function J(n) { return (r() - 0.5) * 2 * n; }
    function sigue(dur, solape) { var ret = t; t += dur * (solape == null ? 0.32 : solape) + r() * 0.06; return ret; }
    // marco (dos pasadas)
    for (var pasada = 0; pasada < 2; pasada++) {
      var x0 = 70 + J(10), y0 = 48 + J(8), x1 = 575 + J(12), y1 = 375 + J(10), d = "M" + f1(x0 - 14) + " " + f1(y0 + J(6));
      [[x1, y0], [x1, y1], [x0, y1], [x0, y0 - 6]].forEach(function (q, k) {
        d += " Q" + f1((q[0] + (k ? [x1, x1, x0, x0][k - 1] : x0)) / 2 + J(14)) + " " + f1((q[1] + (k ? [y0, y1, y1, y0][k - 1] : y0)) / 2 + J(14)) + " " + f1(q[0] + J(9)) + " " + f1(q[1] + J(9));
      });
      var du = 1.1 + r() * 0.3; p.push(trazo(d, 2.2 + r() * 1.4, 0.9, du, sigue(du, 0.45)));
    }
    // mancha rellena a rayones (arriba a la izquierda)
    var cx = 175, cy = 118, d2 = "M" + (cx - 60) + " " + (cy + 10);
    for (var i = 0; i < 16; i++) {
      var a = i % 2 ? 1 : -1, ox = -62 + i * 8 + J(4);
      d2 += " L" + f1(cx + ox + 26 * a + J(6)) + " " + f1(cy - 30 * a + ox * -0.35 + J(6));
    }
    var dm = 0.9; p.push(trazo(d2, 11, 0.95, dm, sigue(dm, 0.5)));
    // líneas largas cruzadas
    for (i = 0; i < 24; i++) {
      var ax = 40 + r() * 560, ay = 30 + r() * 360, bx = 40 + r() * 560, by = 30 + r() * 360;
      var dl = "M" + f1(ax) + " " + f1(ay) + " Q" + f1((ax + bx) / 2 + J(70)) + " " + f1((ay + by) / 2 + J(70)) + " " + f1(bx) + " " + f1(by);
      var dd = 0.35 + r() * 0.5; p.push(trazo(dl, 0.8 + r() * 1.8, 0.55 + r() * 0.4, dd, sigue(dd, 0.28)));
    }
    // estallido de trazos gruesos (abajo a la derecha)
    var ex = 430, ey = 290;
    for (i = 0; i < 15; i++) {
      var an = r() * Math.PI * 2, l1 = 10 + r() * 50, l2 = 60 + r() * 120, g = r() > 0.6;
      var dx = Math.cos(an), dy = Math.sin(an) * 0.75;
      var de = "M" + f1(ex - dx * (g ? l1 : 0) + J(10)) + " " + f1(ey - dy * (g ? l1 : 0) + J(10)) + " Q" + f1(ex + dx * l2 * 0.5 + J(16)) + " " + f1(ey + dy * l2 * 0.5 + J(16)) + " " + f1(ex + dx * l2) + " " + f1(ey + dy * l2);
      var db = 0.25 + r() * 0.3; p.push(trazo(de, 3 + r() * 6.5, 0.85 + r() * 0.15, db, sigue(db, 0.5)));
    }
    // rizos pequeños
    for (i = 0; i < 5; i++) {
      var lx = 90 + r() * 460, ly = 80 + r() * 260, rr = 10 + r() * 18;
      var dr = "M" + f1(lx) + " " + f1(ly) + " c" + f1(rr) + " " + f1(-rr) + " " + f1(rr * 2) + " " + f1(rr * 0.4) + " " + f1(rr * 0.6) + " " + f1(rr) + " s" + f1(-rr * 1.6) + " " + f1(-rr * 0.2) + " " + f1(rr * 0.2) + " " + f1(-rr * 1.3) + " l" + f1(rr * 2.2) + " " + f1(J(rr));
      var dc = 0.5 + r() * 0.3; p.push(trazo(dr, 1.4 + r(), 0.8, dc, sigue(dc, 0.3)));
    }
    return '<svg class="dib dib--garabato" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><defs>' + filtroCera(id, 2.6) + '</defs><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#' + id + ')">' + p.join("") + "</g></svg>";
  }

  // Contorno irregular y suave (para manchas)
  function contorno(cx, cy, rad, r, irregular, n) {
    n = n || 16; var pts = [];
    for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * irregular; pts.push([cx + Math.cos(a) * rad * k, cy + Math.sin(a) * rad * k * (0.82 + r() * 0.2)]); }
    var d = "M" + f1((pts[0][0] + pts[1][0]) / 2) + " " + f1((pts[0][1] + pts[1][1]) / 2);
    for (i = 1; i <= n; i++) { var a1 = pts[i % n], b1 = pts[(i + 1) % n]; d += " Q" + f1(a1[0]) + " " + f1(a1[1]) + " " + f1((a1[0] + b1[0]) / 2) + " " + f1((a1[1] + b1[1]) / 2); }
    return d + "Z";
  }

  // Salpicadura de gotas de sangre: mancha central y gotas que salen despedidas
  function salpicadura(semilla, opciones) {
    opciones = opciones || {};
    var r = azar(semilla || 5), id = "cera-" + (++idDibujo), cx = 200, cy = 160, R = opciones.radio || 62, o = [], g = [];
    var capas = opciones.sinMancha ? [] : [[1.25, 0.32, ROSA], [1.05, 0.5, ROJO], [0.82, 0.85, ROJO], [0.45, 0.9, ROJO]];
    capas.forEach(function (c, k) {
      o.push('<path class="dib-mancha" d="' + contorno(cx + (r() - 0.5) * 14, cy + (r() - 0.5) * 10, R * c[0], r, 0.28, 18) + '" fill="' + c[2] + '" fill-opacity="' + c[1] + '" style="--r:' + f1(k * 0.08 * 100) / 100 + 's"/>');
    });
    var n = opciones.gotas || 46;
    for (var i = 0; i < n; i++) {
      var an = r() * Math.PI * 2, dist = R * (1.05 + Math.pow(r(), 1.6) * 1.9), rad = Math.max(1.1, (7.5 - (dist / R) * 2.6) * (0.4 + r() * 0.8));
      if (opciones.sinMancha) { dist = R * (0.35 + r() * 1.5); rad = 1 + r() * 3.4; }
      var x = cx + Math.cos(an) * dist, y = cy + Math.sin(an) * dist * 0.8, vx = -Math.cos(an) * dist * 0.55, vy = -Math.sin(an) * dist * 0.44;
      var estilo = ' style="--vx:' + f1(vx) + "px;--vy:" + f1(vy) + "px;--r:" + f1((0.18 + (dist / R) * 0.12 + r() * 0.18) * 100) / 100 + 's"';
      var op = r() > 0.25 ? 1 : 0.7;
      if (r() < 0.22 && !opciones.sinMancha) {
        var largo = rad * (2.2 + r() * 2.4), gr = (an * 180) / Math.PI;
        g.push('<g class="dib-gota"' + estilo + '><g transform="translate(' + f1(x) + " " + f1(y) + ") rotate(" + f1(gr) + ')"><ellipse cx="' + f1(-largo * 0.45) + '" cy="0" rx="' + f1(largo * 0.55) + '" ry="' + f1(rad * 0.45) + '" fill="' + ROJO + '" fill-opacity="' + op + '"/><circle cx="0" cy="0" r="' + f1(rad * 0.75) + '" fill="' + ROJO + '"/></g></g>');
      } else {
        g.push('<circle class="dib-gota" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(rad) + '" fill="' + ROJO + '" fill-opacity="' + op + '"' + estilo + "/>");
      }
    }
    return '<svg class="dib dib--salpicadura' + (opciones.clase ? " " + opciones.clase : "") + '" viewBox="0 0 400 320" aria-hidden="true" focusable="false"><defs>' + filtroCera(id, 3) + '</defs><g filter="url(#' + id + ')">' + o.join("") + g.join("") + "</g></svg>";
  }

  // Salpicaduras de sangre del Archivo visual: misma construcción que salpicadura()
  // (contorno irregular + gotas que salen despedidas), en rojo pleno, con varios
  // impactos de distinto tamaño, regueros afilados y sin filtro: bordes nítidos.
  function salpicaduraArchivo(semilla) {
    var r = azar(semilla || 21), o = [], g = [];
    var impactos = [[430, 225, 80, 0], [168, 128, 46, 0.32], [578, 92, 26, 0.55], [292, 350, 20, 0.7], [70, 300, 14, 0.85]];
    impactos.forEach(function (im) {
      var cx = im[0], cy = im[1], R = im[2], base = im[3];
      function ret(x) { return ' style="--r:' + f1((base + x) * 100) / 100 + 's"'; }
      // mancha central con un lóbulo desplazado: forma orgánica, no un círculo
      o.push('<path class="dib-mancha" d="' + contorno(cx, cy, R, r, 0.34, 22) + '" fill="' + ROJO + '"' + ret(0) + "/>");
      var la = r() * Math.PI * 2;
      o.push('<path class="dib-mancha" d="' + contorno(cx + Math.cos(la) * R * 0.6, cy + Math.sin(la) * R * 0.45, R * (0.45 + r() * 0.2), r, 0.3, 16) + '" fill="' + ROJO + '"' + ret(0.06) + "/>");
      // regueros afilados que salen del impacto
      var nr = Math.round(5 + R / 12);
      for (var k = 0; k < nr; k++) {
        var a = r() * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a) * 0.85, px = -sa, py = ca;
        var r0 = R * 0.75, r1 = R * (1.35 + r() * 0.9), w = R * (0.07 + r() * 0.08);
        var bx = cx + ca * r0, by = cy + sa * r0, tx = cx + ca * r1, ty = cy + sa * r1;
        var d = "M" + f1(bx + px * w) + " " + f1(by + py * w) + " Q" + f1((bx + tx) / 2 + px * w * 0.35) + " " + f1((by + ty) / 2 + py * w * 0.35) + " " + f1(tx) + " " + f1(ty) +
          " Q" + f1((bx + tx) / 2 - px * w * 0.35) + " " + f1((by + ty) / 2 - py * w * 0.35) + " " + f1(bx - px * w) + " " + f1(by - py * w) + "Z";
        g.push('<g class="dib-gota" style="--vx:' + f1(-ca * R * 0.5) + "px;--vy:" + f1(-sa * R * 0.5) + "px;--r:" + f1((base + 0.08 + r() * 0.1) * 100) / 100 + 's"><path d="' + d + '" fill="' + ROJO + '"/><circle cx="' + f1(tx) + '" cy="' + f1(ty) + '" r="' + f1(w * (0.9 + r() * 0.6)) + '" fill="' + ROJO + '"/></g>');
      }
      // gotas sueltas de distintos tamaños
      var n = Math.round(10 + R / 2.2);
      for (var i = 0; i < n; i++) {
        var an = r() * Math.PI * 2, dist = R * (1.1 + Math.pow(r(), 1.5) * 2.1), rad = Math.max(1.2, (R / 9) * (1.6 - dist / (R * 3.4)) * (0.35 + r() * 0.9));
        var x = cx + Math.cos(an) * dist, y = cy + Math.sin(an) * dist * 0.8;
        g.push('<circle class="dib-gota" cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(rad) + '" fill="' + ROJO + '" style="--vx:' + f1(-Math.cos(an) * dist * 0.55) + "px;--vy:" + f1(-Math.sin(an) * dist * 0.44) + "px;--r:" + f1((base + 0.12 + (dist / R) * 0.08 + r() * 0.12) * 100) / 100 + 's"/>');
      }
    });
    return '<svg class="dib dib--salpicadura dib--sangre" viewBox="0 0 640 420" aria-hidden="true" focusable="false">' + o.join("") + g.join("") + "</svg>";
  }

  // Manchas de acuarela: círculos con el borde cargado de pigmento y grumos en el centro
  function manchas(semilla) {
    var r = azar(semilla || 3), id = "cera-" + (++idDibujo), out = [];
    var sitios = [[120, 110, 46], [196, 92, 40], [262, 128, 44], [150, 182, 42], [228, 196, 50], [306, 200, 36], [90, 230, 34], [330, 110, 30], [190, 262, 36]];
    sitios.forEach(function (s, k) {
      var rosa = r() < 0.3, c = rosa ? ROSA : ROJO, cx = s[0] + (r() - 0.5) * 16, cy = s[1] + (r() - 0.5) * 16;
      var grumos = "";
      if (r() < 0.55) for (var j = 0; j < 14; j++) { var a = r() * 6.28, d = r() * s[2] * 0.35; grumos += '<circle cx="' + f1(cx + Math.cos(a) * d) + '" cy="' + f1(cy + Math.sin(a) * d) + '" r="' + f1(0.8 + r() * 2.6) + '" fill="' + ROJO + '" fill-opacity=".8"/>'; }
      out.push('<g class="dib-mancha" style="--r:' + f1((k * 0.16 + r() * 0.1) * 100) / 100 + 's"><path d="' + contorno(cx, cy, s[2], r, 0.08, 14) + '" fill="' + c + '" fill-opacity="' + f1((rosa ? 0.3 : 0.16) + r() * 0.12) + '" stroke="' + c + '" stroke-opacity="' + (rosa ? 0.6 : 0.55) + '" stroke-width="' + f1(2 + r() * 3) + '"/>' + grumos + "</g>");
    });
    return '<svg class="dib dib--manchas" viewBox="0 0 400 300" aria-hidden="true" focusable="false"><defs>' + filtroCera(id, 4) + '</defs><g filter="url(#' + id + ')">' + out.join("") + "</g></svg>";
  }

  // Estrella del logo: la estrella (y su sombra rosa) gira despacio detrás de la cabeza, que no se mueve
  var ESTRELLA = "734.3,388.4 594.1,445.4 690.8,576.9 528.1,538.6 536.5,681.7 427.7,594 371.7,745.6 315.8,594 188.9,713 208.4,547.9 68.8,560.8 144.7,442.8 -6.4,383.3 146.2,320.9 45.4,203.9 202,214 167.6,44.3 312.6,148 358.7,-8 431.1,148.1 559.6,70.3 541.2,214.1 716.3,193.8 597.2,322.8";
  function logoEstrella(clase) {
    return '<span class="' + clase + '" aria-hidden="true"><svg class="logo-estrella__estrella" viewBox="0 0 750 758" focusable="false">' +
      '<g transform="translate(23 19)"><polygon class="estrella-giro" points="' + ESTRELLA + '" fill="' + ROSA + '"/></g>' +
      '<polygon class="estrella-giro" points="' + ESTRELLA + '" fill="' + ROJO + '"/></svg>' +
      '<img src="assets/marca/logo-isa-estrella-cabeza-360.png" width="356" height="360" alt=""></span>';
  }

  /* ------------------------------------------------------------------
     Medios: imágenes reales o marcadores de posición
     ------------------------------------------------------------------ */
  function marcador(img, etiqueta) {
    var w = +img.ancho || 1600, h = +img.alto || 1000, fs = Math.max(w, h) * 0.024, m = w * 0.035;
    var proporcion = (function () {
      function mcd(a, b) { return b ? mcd(b, a % b) : a; }
      var d = mcd(w, h); var a = w / d, b = h / d;
      return a > 40 ? (w / h).toFixed(2) + ":1" : a + ":" + b;
    })();
    return '<svg class="marcador" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Marcador de posición: sustituir por fotografía (' + proporcion + ')" preserveAspectRatio="xMidYMid meet">' +
      '<rect width="100%" height="100%" fill="#F7F5EF"/>' +
      '<path d="M0 0L' + w + " " + h + "M" + w + " 0L0 " + h + '" stroke="currentColor" stroke-width="' + fs * 0.06 + '" opacity=".35"/>' +
      '<rect x="' + m + '" y="' + m + '" width="' + (w - 2 * m) + '" height="' + (h - 2 * m) + '" fill="none" stroke="currentColor" stroke-width="' + fs * 0.08 + '" stroke-dasharray="' + fs * 0.5 + " " + fs * 0.35 + '"/>' +
      '<rect x="' + (w / 2 - fs * 7.5) + '" y="' + (h / 2 - fs * 2.6) + '" width="' + fs * 15 + '" height="' + fs * 5.2 + '" fill="#F7F5EF" stroke="currentColor" stroke-width="' + fs * 0.08 + '"/>' +
      '<text x="50%" y="' + (h / 2 - fs * 0.9) + '" text-anchor="middle" font-size="' + fs * 0.95 + '" font-weight="700">MARCADOR DE POSICIÓN</text>' +
      '<text x="50%" y="' + (h / 2 + fs * 0.45) + '" text-anchor="middle" font-size="' + fs * 0.75 + '">' + esc(etiqueta || "Sustituir por fotografía") + "</text>" +
      '<text x="50%" y="' + (h / 2 + fs * 1.65) + '" text-anchor="middle" font-size="' + fs * 0.7 + '">' + proporcion + " · " + w + "×" + h + " PX</text>" +
      "</svg>";
  }
  function imagenHTML(img, opciones) {
    opciones = opciones || {};
    img = img || {};
    if (!lleno(img.archivo)) return marcador(img, opciones.etiqueta);
    var src = ruta(img.archivo), srcset = "";
    if (lleno(img.movil)) srcset = ' srcset="' + esc(ruta(img.movil)) + " 900w, " + esc(src) + " " + (+img.ancho || 2000) + 'w" sizes="' + (opciones.sizes || "(max-width: 760px) 100vw, 60vw") + '"';
    var dims = img.ancho && img.alto ? ' width="' + +img.ancho + '" height="' + +img.alto + '"' : "";
    var carga = opciones.prioridad ? ' fetchpriority="high"' : ' loading="lazy"';
    return '<img src="' + esc(src) + '"' + srcset + dims + ' alt="' + esc(img.alt || "") + '"' + carga + ' decoding="async">';
  }
  function medio(img, opciones) {
    opciones = opciones || {};
    var pie = opciones.pie !== false && lleno(img && img.pie) ? "<figcaption>" + (opciones.prefijo || "") + t(img.pie) + "</figcaption>" : "";
    var interior = imagenHTML(img, opciones);
    if (opciones.grupo) {
      galerias[opciones.grupo] = galerias[opciones.grupo] || [];
      var i = galerias[opciones.grupo].push(img) - 1;
      interior = '<button class="medio--boton" type="button" data-visor="' + esc(opciones.grupo) + '" data-indice="' + i + '" aria-label="Ampliar imagen ' + (i + 1) + '">' + interior + "</button>";
    }
    var giros = [-1.3, 1.1, -0.7, 1.5, -1, 0.8], suelta = opciones.suelta != null;
    return '<figure class="medio' + (suelta ? " medio--suelta" : "") + '"' + (suelta ? ' style="--giro:' + giros[opciones.suelta % giros.length] + 'deg"' : "") + (opciones.revelar === false ? "" : " data-revelar") + ">" + interior + pie + "</figure>";
  }

  /* ------------------------------------------------------------------
     Vídeo: YouTube, Vimeo o archivo propio. Nunca se reproduce solo.
     ------------------------------------------------------------------ */
  function analizarVideo(url) {
    if (!lleno(url)) return null;
    var m;
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)))
      return { tipo: "youtube", src: "https://www.youtube-nocookie.com/embed/" + m[1] + "?autoplay=1&rel=0&modestbranding=1" };
    if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/)))
      return { tipo: "vimeo", src: "https://player.vimeo.com/video/" + m[1] + "?autoplay=1&dnt=1" + (m[2] ? "&h=" + m[2] : "") };
    if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return { tipo: "archivo", src: url };
    return { tipo: "enlace", src: url };
  }
  function videoHTML(v) {
    v = v || {};
    var info = analizarVideo(v.url), titulo = lleno(v.titulo) ? v.titulo : "Vídeo";
    var tituloHTML = lleno(v.titulo) ? '<p class="video-titulo">' + t(v.titulo) + "</p>" : "";
    if (!info) return '<div data-revelar><div class="video video--vacio"><div>' + icono("i-estrella", "") + "<p>Marcador de posición · vídeo<br>Añade un enlace de YouTube, Vimeo o un archivo .mp4</p></div></div>" + tituloHTML + "</div>";
    if (info.tipo === "archivo")
      return '<div data-revelar><div class="video"><video controls preload="metadata" playsinline src="' + esc(ruta(info.src)) + '"></video></div>' + tituloHTML + "</div>";
    if (info.tipo === "enlace")
      return '<div data-revelar><a class="boton" href="' + esc(info.src) + '" target="_blank" rel="noopener">Ver vídeo ' + icono("i-flecha-diag") + "</a>" + tituloHTML + "</div>";
    return '<div data-revelar><div class="video"><button class="video__boton" type="button" data-video="' + esc(info.src) + '" data-titulo="' + esc(esPendiente(titulo) ? "Vídeo" : titulo) + '">' +
      icono("i-estrella-play") + "<span>Reproducir vídeo</span><small>" + (info.tipo === "youtube" ? "YouTube" : "Vimeo") + " · se carga al pulsar</small></button></div>" + tituloHTML + "</div>";
  }

  /* ------------------------------------------------------------------
     Componentes
     ------------------------------------------------------------------ */
  function etiquetaSeccion(n, nombre, extra) {
    return '<div class="etiqueta-seccion">' + icono("i-estrella") + "<b>" + n + "</b><span>" + esc(nombre) + "</span>" + (extra ? "<span>" + extra + "</span>" : "") + "</div>";
  }
  function ficha(p) {
    var cat = categoria(p.categoria), n = num(indiceProyecto(p));
    var formato = ["grande", "mediano", "pequeno", "ancho"].indexOf(p.formato) > -1 ? p.formato : "mediano";
    return '<article class="ficha ficha--' + formato + '" data-revelar><a href="#/proyecto/' + encodeURIComponent(p.id) + '">' +
      medio(p.portada, { pie: false, revelar: false, etiqueta: "Portada · " + cat.nombre + " · Nº " + n, sizes: formato === "ancho" ? "100vw" : "(max-width: 760px) 100vw, 50vw" }) +
      '<div class="ficha__meta"><span class="ficha__num">' + n + '</span><span class="chip">' + esc(cat.nombre) + '</span><span class="ficha__fecha">' + t(p.fecha) + "</span></div>" +
      "<h3>" + t(p.titulo) + "</h3>" + (lleno(p.resumen) ? "<p>" + t(p.resumen) + "</p>" : "") +
      '<span class="leer">Abrir proyecto ' + icono("i-flecha-diag") + "</span></a></article>";
  }

  /* ------------------------------------------------------------------
     001 · PORTADA
     ------------------------------------------------------------------ */
  function titularExperimental(frase) {
    var palabras = String(frase || "").trim().split(/\s+/).filter(Boolean);
    if (!palabras.length) return "";
    var ultima = palabras.pop(), lineas = [];
    for (var i = 0; i < palabras.length; i += 2) lineas.push(palabras.slice(i, i + 2));
    var cuentas = [1, 3, 6];
    var html = lineas.map(function (par, k) {
      var n = cuentas[k % 3], caras = "";
      for (var j = 0; j < n; j++) {
        caras += k === 0 && j === 0
          ? logoEstrella("cara cara--estrella logo-estrella")
          : '<img class="cara" src="assets/marca/logo-isa-cara-roja-360.png" width="360" height="208" alt="">';
      }
      var grupo = '<span class="caras caras--' + n + '" aria-hidden="true">' + caras + "</span>";
      return '<span class="linea"><span>' + esc(par[0]) + "</span>" + (par[1] ? grupo + "<span>" + esc(par[1]) + "</span>" : grupo) + "</span>";
    }).join("");
    html += '<span class="linea"><span>' + esc(ultima) + "</span></span>";
    return '<h1 aria-label="' + esc(frase) + '">' + html + "</h1>";
  }
  function vistaInicio() {
    var I = C.inicio || {}, S = C.sitio || {};
    var cinta = lista(I.cinta).map(function (w) { return "<span>" + esc(w) + "</span>" + icono("i-estrella"); }).join("");
    var cats = lista(C.categorias);
    var destacados = lista(C.proyectos).filter(function (p) { return p.destacado; });
    var protagonista = lleno(I.videoPortada && I.videoPortada.url)
      ? '<div class="video-bloque">' + videoHTML(I.videoPortada) + "</div>"
      : medio(I.imagenPortada, { prioridad: false, etiqueta: "Imagen o vídeo protagonista de portada", sizes: "92vw" });

    return '<div class="vista portada"><div class="envoltorio">' +
      '<div class="portada__cabecera"><p class="mono"><b>Nº 001</b> — ' + esc(S.nombre || "Isa Cuadros") + " — Archivo audiovisual — " + esc(S.anio || "") + "</p>" +
      '<p class="mono">' + lista(S.especialidades).map(esc).join(" · ") + "</p></div>" +
      '<div class="titular-exp">' + titularExperimental(I.titular) + "</div>" +
      '<div class="portada__cuerpo">' +
        '<div class="portada__presentacion" data-revelar><p>' + t(I.presentacion) + "</p></div>" +
        '<ol class="portada__pilares" data-revelar aria-label="Pilares">' + lista(I.pilares).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ol>" +
        '<div class="portada__cta" data-revelar><p class="mono">' + lista(C.proyectos).length + " proyectos · " + cats.length + ' categorías</p><a class="boton boton--rojo" href="#/archivo">' + esc(I.botonArchivo || "Entrar al archivo visual") + " " + icono("i-flecha") + "</a></div>" +
      "</div>" +
      '<div class="portada__protagonista"><p class="lateral">Fig. 001 — Portada</p>' + protagonista + "</div>" +
      "</div>" +
      (cinta ? '<div class="cinta" aria-hidden="true"><div class="cinta__pista"><div class="cinta__grupo">' + cinta + '</div><div class="cinta__grupo">' + cinta + "</div></div></div>" : "") +
      '<section class="indice envoltorio" aria-labelledby="t-indice">' + etiquetaSeccion("003", "Índice del archivo visual", cats.length + " categorías") +
        '<div class="indice__cabeza"><h2 id="t-indice" class="titulo-medio">Cuatro maneras de <span class="marcado" data-dibujar>mirar' + trazoCirculo() + "</span></h2></div>" +
        '<ol class="indice__lista">' + cats.map(function (c, i) {
          var cuenta = lista(C.proyectos).filter(function (p) { return p.categoria === c.id; }).length;
          return '<li class="indice__item" data-revelar><a href="#/archivo/' + encodeURIComponent(c.id) + '"><span class="indice__num"><span>0' + (i + 1) + " / " + esc(c.nombre) + "</span>" + icono("i-flecha-diag") + "</span>" +
            medio(c.portada, { pie: false, revelar: false, etiqueta: "Portada de categoría · " + c.nombre, sizes: "(max-width: 760px) 50vw, 25vw" }) +
            '<span class="indice__nombre">' + esc(c.nombre) + "</span><p>" + t(c.descripcion) + '</p><span class="cuenta">' + num(cuenta) + " proyectos</span></a></li>";
        }).join("") + "</ol></section>" +
      (destacados.length ? '<section class="seleccion envoltorio" aria-labelledby="t-sel">' + etiquetaSeccion("—", "Selección", '<a href="#/archivo">Ver todo el archivo</a>') +
        '<h2 id="t-sel" class="oculto">Proyectos seleccionados</h2><div class="rejilla" style="margin-top:2rem">' + destacados.map(ficha).join("") + "</div></section>" : "") +
      "</div>";
  }

  /* ------------------------------------------------------------------
     002 · SOBRE MÍ
     ------------------------------------------------------------------ */
  function vistaSobreMi() {
    var A = C.sobreMi || {};
    var tit = String(A.titular || "Sobre mí").trim().split(/\s+/);
    var ult = tit.pop();
    function tabla(id, titulo, items, campos) {
      if (!lista(items).length) return "";
      return '<section class="tabla-cv" aria-labelledby="' + id + '"><h2 id="' + id + '" class="titulo-medio" data-revelar>' + titulo + "</h2><ol data-revelar>" +
        lista(items).map(function (it) { return '<li><span class="mono">' + t(it.anio) + "</span><strong>" + t(it.titulo) + "</strong><span>" + t(it[campos]) + "</span></li>"; }).join("") + "</ol></section>";
    }
    return '<div class="vista sobre envoltorio">' + etiquetaSeccion("002", "Sobre mí", "Isa Cuadros · @isaenmisa") +
      '<div class="sobre__cabeza"><h1 class="titulo-grande">' + esc(tit.join(" ")) + ' <span class="rojo marcado" data-dibujar>' + esc(ult) + trazoCirculo() + '</span></h1></div>' +
      '<div class="sobre__intro"><div class="sobre__retrato" data-revelar>' + medio(A.retrato, { revelar: false, etiqueta: "Retrato · Isa Cuadros", sizes: "(max-width: 760px) 100vw, 40vw" }) + "</div>" +
        '<div class="sobre__texto" data-revelar><p class="entradilla">' + t(A.entradilla) + '</p><div class="cuerpo' + (lista(A.texto).length < 2 ? " cuerpo--uno" : "") + '">' + lista(A.texto).map(function (p) { return "<p>" + t(p) + "</p>"; }).join("") + "</div></div></div>" +
      '<section class="pilares3" aria-label="Pilares">' + lista(A.pilares).map(function (p, i) {
        return '<article data-revelar><span class="num">0' + (i + 1) + "</span><h3>" + esc(p.nombre) + "</h3><p>" + t(p.texto) + "</p></article>";
      }).join("") + "</section>" +
      tabla("t-formacion", "Formación", A.formacion, "lugar") +
      (lista(A.intereses).length ? '<section class="tabla-cv" aria-labelledby="t-intereses"><h2 id="t-intereses" class="titulo-medio" data-revelar>Intereses e influencias</h2><ul class="intereses" style="grid-column:5 / span 8" data-revelar>' + lista(A.intereses).map(function (x) { return "<li>" + t(x) + "</li>"; }).join("") + "</ul></section>" : "") +
      "</div>" +
      (lleno(A.filosofia) ? '<section class="filosofia" aria-label="Filosofía creativa"><span class="filosofia__manchas" data-dibujar>' + manchas(3) + '</span><span class="filosofia__salpicadura" data-dibujar>' + salpicadura(9) + '</span><blockquote data-revelar>' + t(A.filosofia) + '</blockquote><span class="mono">— Filosofía creativa</span></section>' : "") +
      (lista(A.fotos).length ? '<div class="envoltorio"><div class="fotos-sobre">' + lista(A.fotos).map(function (f, i) { return medio(f, { grupo: "sobre", etiqueta: "Foto de proceso " + num(i + 1), suelta: i }); }).join("") + "</div></div>" : "");
  }

  /* ------------------------------------------------------------------
     003 · ARCHIVO VISUAL
     ------------------------------------------------------------------ */
  function vistaArchivo(filtro) {
    var cats = lista(C.categorias), todos = lista(C.proyectos);
    var cat = filtro ? categoria(filtro) : null;
    var proyectos = filtro ? todos.filter(function (p) { return p.categoria === filtro; }) : todos;
    var filtros = '<a href="#/archivo"' + (!filtro ? ' aria-current="true"' : "") + ">Todo<sup>" + todos.length + "</sup></a>" +
      cats.map(function (c) {
        var n = todos.filter(function (p) { return p.categoria === c.id; }).length;
        return '<a href="#/archivo/' + encodeURIComponent(c.id) + '"' + (filtro === c.id ? ' aria-current="true"' : "") + ">" + esc(c.nombre) + "<sup>" + n + "</sup></a>";
      }).join("");
    return '<div class="vista archivo envoltorio">' + etiquetaSeccion("003", "Archivo visual", num(proyectos.length) + " proyectos") +
      '<div class="archivo__cabeza"><span class="garabato garabato--sangre" aria-hidden="true" data-dibujar>' + salpicaduraArchivo(21) + '</span><h1 class="titulo-grande">Archivo<br><span class="rojo">' + (cat ? esc(cat.nombre) : "Visual") + "</span></h1></div>" +
      '<div class="archivo__barra"><nav class="filtros" aria-label="Filtrar por categoría">' + filtros + '</nav><p class="archivo__desc">' + (cat ? t(cat.descripcion) : "Events · Photography · Film · Art Direction. Todo el trabajo, ordenado como una revista.") + "</p></div>" +
      '<div class="rejilla">' + (proyectos.length ? proyectos.map(ficha).join("") : '<p class="vacio">Todavía no hay proyectos en esta categoría.</p>') + "</div></div>";
  }

  /* ------------------------------------------------------------------
     PROYECTO INDIVIDUAL
     ------------------------------------------------------------------ */
  function vistaProyecto(id) {
    var todos = lista(C.proyectos), i = -1;
    todos.forEach(function (p, k) { if (p.id === id) i = k; });
    if (i < 0) return vista404();
    var p = todos[i], cat = categoria(p.categoria), n = num(i + 1);
    var ant = todos[(i - 1 + todos.length) % todos.length], sig = todos[(i + 1) % todos.length];
    var galeria = lista(p.galeria), videos = lista(p.videos);
    var datos = [["Fecha", p.fecha], ["Lugar", p.lugar], ["Rol", p.rol], ["Categoría", cat.nombre]].filter(function (d) { return lleno(d[1]); });
    var grupo = "p-" + p.id;
    return '<article class="vista proyecto envoltorio">' +
      '<nav class="migas mono" aria-label="Ruta"><a href="#/archivo">Archivo</a> / <a href="#/archivo/' + encodeURIComponent(cat.id) + '">' + esc(cat.nombre) + "</a> / <span>Nº " + n + "</span></nav>" +
      '<header class="proyecto__cabeza"><span class="proyecto__num" aria-hidden="true">' + n + "</span><h1>" + t(p.titulo) + "</h1></header>" +
      '<dl class="proyecto__ficha">' + datos.map(function (d) { return "<div><dt>" + d[0] + "</dt><dd>" + t(d[1]) + "</dd></div>"; }).join("") + "</dl>" +
      '<div class="proyecto__portada">' + medio(p.portada, { grupo: grupo, etiqueta: "Portada del proyecto Nº " + n, sizes: "100vw", prioridad: true }) + "</div>" +
      '<div class="proyecto__cuerpo"><div class="proyecto__texto" data-revelar>' + lista(p.descripcion).map(function (x) { return "<p>" + t(x) + "</p>"; }).join("") + "</div>" +
        '<aside class="proyecto__creditos" data-revelar><h2>Créditos</h2><dl>' + lista(p.creditos).map(function (c) { return "<div><dt>" + t(c.rol) + "</dt><dd>" + t(c.nombre) + "</dd></div>"; }).join("") + "</dl>" +
        (lista(p.enlaces).length ? '<div class="proyecto__enlaces">' + lista(p.enlaces).filter(function (e) { return lleno(e.url); }).map(function (e) { return '<a href="' + esc(e.url) + '" target="_blank" rel="noopener">' + esc(e.texto || e.url) + " ↗</a>"; }).join("") + "</div>" : "") +
        "</aside></div>" +
      (videos.length ? '<section class="proyecto__bloque" aria-label="Vídeos"><h2>Material audiovisual <span class="mono">' + num(videos.length) + '</span></h2><div class="videos">' + videos.map(videoHTML).join("") + "</div></section>" : "") +
      (galeria.length ? '<section class="proyecto__bloque" aria-label="Galería"><h2>Galería <span class="mono">' + num(galeria.length) + ' imágenes</span></h2><div class="galeria">' +
        galeria.map(function (g, k) {
          var tot = String(galeria.length).padStart(2, "0"), nn = String(k + 1).padStart(2, "0");
          var img = Object.assign({}, g, { pie: g.pie || " " });
          return medio(img, { grupo: grupo, etiqueta: "Galería · " + nn + " / " + tot, prefijo: "<b>" + nn + "/" + tot + "</b>", sizes: "(max-width: 760px) 100vw, 50vw", suelta: k % 3 === 1 ? null : k });
        }).join("") + "</div></section>" : "") +
      (todos.length > 1 ? '<nav class="proyecto__nav" aria-label="Otros proyectos"><a href="#/proyecto/' + encodeURIComponent(ant.id) + '"><span class="mono">← Anterior · Nº ' + num(indiceProyecto(ant)) + "</span><strong>" + t(ant.titulo) + '</strong></a><a href="#/proyecto/' + encodeURIComponent(sig.id) + '"><span class="mono">Siguiente · Nº ' + num(indiceProyecto(sig)) + " →</span><strong>" + t(sig.titulo) + "</strong></a></nav>" : "") +
      "</article>";
  }

  /* ------------------------------------------------------------------
     004 · APLICACIONES Y HERRAMIENTAS
     ------------------------------------------------------------------ */
  var NIVELES = { experto: 3, avanzado: 2, moderado: 1 };
  function nivelApp(nivel) {
    var n = NIVELES[String(nivel || "").toLowerCase()] || 0, estrellas = "";
    for (var i = 1; i <= 3; i++) estrellas += icono("i-estrella", i <= n ? "nivel__on" : "nivel__off");
    return '<p class="app__nivel"><span class="nivel" aria-hidden="true">' + estrellas + '</span><span class="mono">' + esc(nivel || "") + "</span></p>";
  }
  function vistaAplicaciones() {
    var A = C.aplicaciones || {}, grupos = lista(A.grupos), n = 0;
    var total = grupos.reduce(function (s, g) { return s + lista(g.herramientas).length; }, 0);
    var leyenda = [["Experto"], ["Avanzado"], ["Moderado"]].map(function (x) { return "<li>" + nivelApp(x[0]) + "</li>"; }).join("");
    return '<div class="vista aplicaciones envoltorio">' + etiquetaSeccion("004", "Aplicaciones", num(total) + " herramientas") +
      '<div class="apps__cabeza"><h1 class="titulo-grande">' + esc(A.titular || "Aplicaciones") + (lleno(A.subtitular) ? '<br><span class="rojo">' + esc(A.subtitular) + "</span>" : "") + "</h1></div>" +
      '<div class="apps__barra"><p class="mono">Nivel de dominio</p><ul class="apps__leyenda" aria-label="Niveles de dominio">' + leyenda + "</ul></div>" +
      grupos.map(function (g, gi) {
        var hs = lista(g.herramientas), idg = "t-apps-" + (gi + 1);
        return '<section class="apps__grupo" aria-labelledby="' + idg + '"><header class="apps__grupo-cabeza" data-revelar><span class="mono">0' + (gi + 1) + " / 0" + grupos.length + '</span><h2 id="' + idg + '" class="titulo-medio">' + esc(g.nombre) + '</h2><span class="mono">' + num(hs.length) + " herramientas</span></header>" +
          '<ol class="apps__lista">' + hs.map(function (h) {
            n++;
            var ancho = /flow/i.test(h.logo || "") ? " app__logo--palabra" : "";
            return '<li class="app" data-revelar><span class="app__num mono">Nº ' + num(n) + "</span>" +
              '<span class="app__logo' + ancho + '">' + (lleno(h.logo) ? '<img src="' + esc(h.logo) + '" alt="Logotipo de ' + esc(h.nombre) + '" loading="lazy" decoding="async">' : "") + "</span>" +
              '<h3 class="app__nombre">' + esc(h.nombre) + "</h3>" + nivelApp(h.nivel) +
              '<p class="app__desc">' + t(h.descripcion) + "</p></li>";
          }).join("") + "</ol></section>";
      }).join("") + "</div>";
  }

  /* ------------------------------------------------------------------
     005 · CONTACTO
     ------------------------------------------------------------------ */
  function enlacesContacto() {
    var K = C.contacto || {};
    var tel = String(K.telefono || "").replace(/[^\d+]/g, "");
    var ig = String(K.instagram || "").replace(/^@/, "");
    var filas = [];
    if (lleno(K.email)) filas.push({ id: "email", et: "Email", txt: K.email, url: "mailto:" + K.email, copiar: K.email });
    if (lleno(K.telefono)) filas.push({ id: "telefono", et: "Teléfono", txt: K.telefono, url: "tel:" + tel, copiar: K.telefono });
    if (lleno(ig)) filas.push({ id: "instagram", et: "Instagram", txt: "@" + ig, url: "https://www.instagram.com/" + encodeURIComponent(ig) + "/", externo: true });
    if (lleno(K.vimeo)) filas.push({ id: "vimeo", et: "Vimeo", txt: K.vimeo.replace(/^https?:\/\/(www\.)?/, ""), url: K.vimeo, externo: true });
    if (lleno(K.youtube)) filas.push({ id: "youtube", et: "YouTube", txt: K.youtube.replace(/^https?:\/\/(www\.)?/, ""), url: K.youtube, externo: true });
    if (lleno(K.ubicacion)) filas.push({ id: "ubicacion", et: "Ubicación", txt: K.ubicacion, url: "https://www.openstreetmap.org/search?query=" + encodeURIComponent(K.ubicacion), externo: true });
    return filas;
  }
  function vistaContacto() {
    var K = C.contacto || {}, F = K.formulario || {};
    return '<div class="vista contacto envoltorio">' + etiquetaSeccion("005", "Contacto", esc(K.ubicacion || "")) +
      '<div class="contacto__cabeza"><h1 class="titulo-grande"><span class="marcado" data-dibujar>' + esc(K.titular || "Hablemos") + trazoCirculo() + '</span></h1><p class="contacto__bienvenida" data-revelar>' + t(K.bienvenida) + "</p></div>" +
      '<div class="contacto__rejilla"><ul class="datos" data-revelar>' + enlacesContacto().map(function (f) {
        return '<li><span class="mono">' + f.et + '</span><a href="' + esc(f.url) + '"' + (f.externo ? ' target="_blank" rel="noopener"' : "") + ">" + esc(f.txt) + (f.externo ? " ↗" : "") + "</a>" +
          (f.copiar ? '<button class="copiar" type="button" data-copiar="' + esc(f.copiar) + '">Copiar</button>' : "<span></span>") + "</li>";
      }).join("") + "</ul>" +
      '<form class="formulario" id="formulario" novalidate data-revelar><h2>Escríbeme</h2>' +
        '<div class="campo"><label for="f-nombre">Nombre *</label><input id="f-nombre" name="nombre" autocomplete="name" required></div>' +
        '<div class="campo"><label for="f-email">Email *</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>' +
        '<div class="campo"><label for="f-tipo">Tipo de proyecto</label><select id="f-tipo" name="tipo"><option value="">Selecciona una opción</option>' + lista(F.tipos).map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + "</select></div>" +
        '<div class="campo"><label for="f-mensaje">Mensaje *</label><textarea id="f-mensaje" name="mensaje" required placeholder="Cuéntame la idea, fechas, lugar…"></textarea></div>' +
        '<div class="trampa" aria-hidden="true"><label for="f-web">No rellenar</label><input id="f-web" name="_gotcha" tabindex="-1" autocomplete="off"></div>' +
        '<div class="campo campo--check"><input id="f-acepto" name="acepto" type="checkbox" required><label for="f-acepto">Acepto que se usen estos datos solo para responder a mi mensaje. *</label></div>' +
        '<button class="boton boton--rojo" type="submit">Enviar mensaje ' + icono("i-flecha") + "</button>" +
        '<p class="formulario__estado" id="formulario-estado" role="status" aria-live="polite"></p>' +
        '<p class="formulario__nota">' + (lleno(F.endpoint) ? "El mensaje se envía directamente desde esta página." : "Al enviar se abrirá tu aplicación de correo con el mensaje ya preparado para " + esc(K.email) + ".") + "</p>" +
      "</form></div></div>";
  }

  function vista404() {
    return '<div class="vista envoltorio" style="padding-top:3rem">' + etiquetaSeccion("404", "Página no encontrada") +
      '<h1 class="titulo-grande" style="margin-top:2rem">Fuera de <span class="marcado" data-dibujar style="color:var(--rojo)">plano' + trazoCirculo() + '</span></h1><p style="margin-top:2rem"><a class="boton" href="#/">Volver a la portada</a></p></div>';
  }

  /* ------------------------------------------------------------------
     Pie de página
     ------------------------------------------------------------------ */
  function pintarPie() {
    var S = C.sitio || {}, K = C.contacto || {};
    var indice = [["#/", "001", "Inicio"], ["#/sobre-mi", "002", "Sobre mí"], ["#/archivo", "003", "Archivo visual"], ["#/aplicaciones", "004", "Aplicaciones"], ["#/contacto", "005", "Contacto"]];
    var colofon = [K.ubicacion, S.profesion, lista(S.especialidades).join(" · ")].filter(lleno).map(esc).join(" " + icono("i-estrella", "pie__sep") + " ");
    document.getElementById("pie").innerHTML =
      '<div class="pie__marca"><span class="marca-texto" role="img" aria-label="ISAENMISA"></span></div>' +
      '<div class="pie__rejilla">' +
        '<nav class="pie__bloque pie__bloque--indice" aria-labelledby="pie-indice"><h2 id="pie-indice" class="pie__titulo">' + icono("i-estrella") + "Índice</h2><ol>" +
          indice.map(function (x) { return '<li><a href="' + x[0] + '"><span class="mono">' + x[1] + "</span>" + x[2] + "</a></li>"; }).join("") + "</ol></nav>" +
        '<div class="pie__bloque"><h2 class="pie__titulo">' + icono("i-estrella") + "Archivo</h2><ul>" + lista(C.categorias).map(function (c, i) { return '<li><a href="#/archivo/' + encodeURIComponent(c.id) + '"><span class="mono">0' + (i + 1) + "</span>" + esc(c.nombre) + "</a></li>"; }).join("") + "</ul></div>" +
        '<div class="pie__bloque"><h2 class="pie__titulo">' + icono("i-estrella") + "Contacto</h2><ul>" + enlacesContacto().filter(function (f) { return f.id !== "ubicacion"; }).map(function (f) { return '<li><span class="mono">' + f.et + '</span><a href="' + esc(f.url) + '"' + (f.externo ? ' target="_blank" rel="noopener"' : "") + ">" + esc(f.txt) + "</a></li>"; }).join("") + "</ul></div>" +
      "</div>" +
      '<div class="pie__colofon">' + (colofon ? '<p class="mono">' + colofon + "</p>" : "") +
        '<p class="mono">© ' + esc(S.anio || new Date().getFullYear()) + " " + esc(S.nombre || "") + ' · Todas las imágenes pertenecen a su autora</p><button class="pie__subir" type="button" data-subir>Volver arriba ↑</button></div>';
  }

  /* ------------------------------------------------------------------
     Enrutador
     ------------------------------------------------------------------ */
  var rutas = {
    "inicio": { n: "001", titulo: null },
    "sobre-mi": { n: "002", titulo: "Sobre mí" },
    "archivo": { n: "003", titulo: "Archivo visual" },
    "proyecto": { n: "003", titulo: "Proyecto" },
    "aplicaciones": { n: "004", titulo: "Aplicaciones" },
    "contacto": { n: "005", titulo: "Contacto" }
  };
  function navegar() {
    // Anclas internas (p. ej. "Saltar al contenido") no cambian de página
    if (location.hash && location.hash.indexOf("#/") !== 0 && navegar.yaIniciada) return;
    var partes = ((location.hash.indexOf("#/") === 0 ? location.hash : "").replace(/^#\/?/, "") || "").split("/").map(decodeURIComponent);
    var nombre = partes[0] || "inicio", html, titulo;
    galerias = {};
    if (nombre === "inicio" || nombre === "") html = vistaInicio();
    else if (nombre === "sobre-mi") html = vistaSobreMi();
    else if (nombre === "archivo") { html = vistaArchivo(partes[1]); if (partes[1]) titulo = "Archivo · " + categoria(partes[1]).nombre; }
    else if (nombre === "proyecto") {
      html = vistaProyecto(partes[1]);
      var p = lista(C.proyectos).filter(function (x) { return x.id === partes[1]; })[0];
      if (p) titulo = (esPendiente(p.titulo) ? "Proyecto Nº " + num(indiceProyecto(p)) : p.titulo) + " · " + categoria(p.categoria).nombre;
    }
    else if (nombre === "aplicaciones") html = vistaAplicaciones();
    else if (nombre === "contacto") html = vistaContacto();
    else { html = vista404(); nombre = "404"; titulo = "Página no encontrada"; }

    principal.innerHTML = html;
    var info = rutas[nombre] || { n: "000" };
    titulo = titulo || info.titulo;
    var S = C.sitio || {};
    document.title = titulo ? titulo + " — " + (S.nombre || "") + " · @" + String((C.contacto || {}).instagram || "").replace(/^@/, "") : (S.tituloSEO || document.title);
    var md = document.querySelector('meta[name="description"]'); if (md && S.descripcionSEO) md.setAttribute("content", S.descripcionSEO);
    var numSeccion = document.querySelector("[data-num-seccion]"); if (numSeccion) numSeccion.textContent = info.n;
    var raiz = nombre === "proyecto" ? "archivo" : nombre;
    document.querySelectorAll(".nav__lista a").forEach(function (a) {
      if (a.getAttribute("data-ruta") === raiz) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    cerrarMenu();
    window.scrollTo(0, 0);
    if (navegar.yaIniciada) principal.focus({ preventScroll: true });
    navegar.yaIniciada = true;
    activar();
  }

  /* ------------------------------------------------------------------
     Interacciones tras pintar
     ------------------------------------------------------------------ */
  var observador = "IntersectionObserver" in window && !reducido ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); observador.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }) : null;

  function ajustarTitular() {
    var h1 = document.querySelector(".titular-exp h1");
    if (!h1) return;
    h1.style.fontSize = "";
    var tamano = parseFloat(getComputedStyle(h1).fontSize), intentos = 0;
    function desborda() {
      return Array.prototype.some.call(h1.querySelectorAll(".linea"), function (l) { return l.scrollWidth > l.clientWidth + 1; });
    }
    while (desborda() && intentos++ < 30) { tamano *= 0.97; h1.style.fontSize = tamano + "px"; }
  }

  // Dibujos y tipografía "montada a mano": se activan al entrar en pantalla
  var observadorDibujos = "IntersectionObserver" in window && !reducido ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("en-vista"); observadorDibujos.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }) : null;
  var TIPO_SUELTA = ".indice__nombre, .pilares3 h3, .tabla-cv > h2, .archivo__cabeza h1 .rojo, .indice__cabeza h2, .apps__grupo-cabeza h2, .proyecto__nav strong, .portada__pilares li, .formulario h2";
  var desajustes = [[-0.6, 0.02], [0.5, -0.03], [-0.3, 0.04], [0.8, 0.01], [-0.9, -0.02], [0.35, 0.03]];
  function activarDibujos(raiz) {
    raiz.querySelectorAll(TIPO_SUELTA).forEach(function (el, i) {
      var d = desajustes[i % desajustes.length];
      el.classList.add("tipo-suelta"); el.style.setProperty("--tr", d[0] + "deg"); el.style.setProperty("--tx", d[1] + "em");
    });
    raiz.querySelectorAll("[data-dibujar], .tipo-suelta").forEach(function (el) { if (observadorDibujos) observadorDibujos.observe(el); else el.classList.add("en-vista"); });
  }

  function activar() {
    principal.querySelectorAll("[data-revelar]").forEach(function (el) { if (observador) observador.observe(el); else el.classList.add("visible"); });
    activarDibujos(principal);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarTitular);
    ajustarTitular();
    var form = document.getElementById("formulario");
    if (form) form.addEventListener("submit", enviarFormulario);
  }

  // Delegación de eventos (sirve para todo el contenido pintado)
  document.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("[data-video]"))) {
      var cont = b.parentNode;
      cont.innerHTML = '<iframe src="' + esc(b.getAttribute("data-video")) + '" title="' + esc(b.getAttribute("data-titulo")) + '" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen loading="lazy"></iframe>';
    } else if ((b = e.target.closest("[data-visor]"))) {
      abrirVisor(b.getAttribute("data-visor"), +b.getAttribute("data-indice"), b);
    } else if ((b = e.target.closest("[data-copiar]"))) {
      var texto = b.getAttribute("data-copiar");
      (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject()).then(function () { avisar("Copiado: " + texto); }, function () { avisar("No se pudo copiar. Selecciona el texto: " + texto); });
    } else if ((b = e.target.closest("[data-subir]"))) {
      window.scrollTo({ top: 0, behavior: reducido ? "auto" : "smooth" });
      document.querySelector(".cabecera__marca").focus();
    }
  });

  /* ------------------------------------------------------------------
     Menú móvil
     ------------------------------------------------------------------ */
  var botonMenu = document.querySelector(".nav__boton"), listaMenu = document.getElementById("nav-lista");
  function cerrarMenu() {
    if (!listaMenu.classList.contains("abierta")) return;
    listaMenu.classList.remove("abierta"); botonMenu.setAttribute("aria-expanded", "false");
    botonMenu.querySelector(".nav__boton-texto").textContent = "Menú"; document.body.style.overflow = "";
  }
  botonMenu.addEventListener("click", function () {
    var abrir = !listaMenu.classList.contains("abierta");
    if (!abrir) { cerrarMenu(); return; }
    listaMenu.classList.add("abierta"); botonMenu.setAttribute("aria-expanded", "true");
    botonMenu.querySelector(".nav__boton-texto").textContent = "Cerrar"; document.body.style.overflow = "hidden";
    listaMenu.querySelector("a").focus();
  });
  listaMenu.addEventListener("click", function (e) { if (e.target.closest("a")) cerrarMenu(); });

  /* ------------------------------------------------------------------
     Visor de imágenes (galerías interactivas)
     ------------------------------------------------------------------ */
  var visor = document.getElementById("visor"), visorEstado = { grupo: null, i: 0, origen: null };
  function pintarVisor() {
    var items = galerias[visorEstado.grupo] || [], img = items[visorEstado.i] || {};
    visor.querySelector(".visor__media").innerHTML = lleno(img.archivo)
      ? '<img src="' + esc(ruta(img.archivo)) + '" alt="' + esc(img.alt || "") + '">'
      : marcador(img, "Sustituir por fotografía");
    visor.querySelector(".visor__pie").innerHTML = String(visorEstado.i + 1).padStart(2, "0") + " / " + String(items.length).padStart(2, "0") + (lleno(img.pie) && img.pie.trim() ? " — " + t(img.pie) : "");
    var varias = items.length > 1;
    visor.querySelectorAll(".visor__nav").forEach(function (b) { b.hidden = !varias; });
  }
  function abrirVisor(grupo, i, origen) {
    visorEstado = { grupo: grupo, i: i, origen: origen };
    pintarVisor(); visor.hidden = false; document.body.style.overflow = "hidden";
    visor.querySelector(".visor__cerrar").focus();
  }
  function cerrarVisor() {
    visor.hidden = true; document.body.style.overflow = "";
    if (visorEstado.origen) visorEstado.origen.focus();
  }
  function moverVisor(d) {
    var n = (galerias[visorEstado.grupo] || []).length; if (!n) return;
    visorEstado.i = (visorEstado.i + d + n) % n; pintarVisor();
  }
  visor.querySelector(".visor__cerrar").addEventListener("click", cerrarVisor);
  visor.querySelector(".visor__nav--ant").addEventListener("click", function () { moverVisor(-1); });
  visor.querySelector(".visor__nav--sig").addEventListener("click", function () { moverVisor(1); });
  visor.addEventListener("click", function (e) { if (e.target === visor) cerrarVisor(); });
  var toqueX = null;
  visor.addEventListener("touchstart", function (e) { toqueX = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener("touchend", function (e) {
    if (toqueX == null) return; var dx = e.changedTouches[0].clientX - toqueX; toqueX = null;
    if (Math.abs(dx) > 50) moverVisor(dx < 0 ? 1 : -1);
  });
  document.addEventListener("keydown", function (e) {
    if (!visor.hidden) {
      if (e.key === "Escape") cerrarVisor();
      else if (e.key === "ArrowLeft") moverVisor(-1);
      else if (e.key === "ArrowRight") moverVisor(1);
      else if (e.key === "Tab") { // mantener el foco dentro del visor
        var f = Array.prototype.filter.call(visor.querySelectorAll("button"), function (b) { return !b.hidden; });
        var idx = f.indexOf(document.activeElement);
        if (e.shiftKey && idx <= 0) { f[f.length - 1].focus(); e.preventDefault(); }
        else if (!e.shiftKey && idx === f.length - 1) { f[0].focus(); e.preventDefault(); }
      }
    } else if (e.key === "Escape") cerrarMenu();
  });

  /* ------------------------------------------------------------------
     Formulario de contacto
     - Si contacto.formulario.endpoint tiene una URL (Formspree, Getform,
       Basin…), el mensaje se envía por POST desde la propia página.
     - Si está vacío, se abre el correo del visitante con el mensaje listo.
     ------------------------------------------------------------------ */
  function enviarFormulario(e) {
    e.preventDefault();
    var f = e.target, K = C.contacto || {}, estado = document.getElementById("formulario-estado");
    f.querySelectorAll(".error-campo").forEach(function (x) { x.remove(); });
    f.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var errores = [];
    function error(campo, msg) {
      campo.setAttribute("aria-invalid", "true");
      var s = document.createElement("span"); s.className = "error-campo"; s.id = campo.id + "-error"; s.textContent = msg;
      campo.setAttribute("aria-describedby", s.id);
      (campo.type === "checkbox" ? campo.parentNode : campo.parentNode).appendChild(s); errores.push(campo);
    }
    if (!f.nombre.value.trim()) error(f.nombre, "Escribe tu nombre.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) error(f.email, "Escribe un email válido.");
    if (f.mensaje.value.trim().length < 5) error(f.mensaje, "Escribe tu mensaje.");
    if (!f.acepto.checked) error(f.acepto, "Necesito tu permiso para responderte.");
    if (errores.length) { estado.className = "formulario__estado error"; estado.textContent = "Revisa los campos marcados."; errores[0].focus(); return; }
    if (f._gotcha.value) return; // bots

    var datos = { nombre: f.nombre.value.trim(), email: f.email.value.trim(), tipo: f.tipo.value, mensaje: f.mensaje.value.trim() };
    var endpoint = ((K.formulario || {}).endpoint || "").trim();
    var boton = f.querySelector("button[type=submit]");

    if (endpoint) {
      boton.disabled = true; estado.className = "formulario__estado"; estado.textContent = "Enviando…";
      var fd = new FormData(); Object.keys(datos).forEach(function (k) { fd.append(k, datos[k]); });
      fd.append("_subject", "Contacto web — " + (datos.tipo || "Mensaje") + " — " + datos.nombre);
      fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () { f.reset(); estado.className = "formulario__estado ok"; estado.textContent = "Mensaje enviado. Te responderé pronto. ✶"; })
        .catch(function () { estado.className = "formulario__estado error"; estado.innerHTML = 'No se pudo enviar. Escríbeme directamente a <a href="mailto:' + esc(K.email) + '">' + esc(K.email) + "</a>."; })
        .then(function () { boton.disabled = false; });
      return;
    }
    var asunto = "Contacto web — " + (datos.tipo || "Mensaje") + " — " + datos.nombre;
    var cuerpo = datos.mensaje + "\n\n— \n" + datos.nombre + "\n" + datos.email + (datos.tipo ? "\nTipo de proyecto: " + datos.tipo : "");
    window.location.href = "mailto:" + K.email + "?subject=" + encodeURIComponent(asunto) + "&body=" + encodeURIComponent(cuerpo);
    estado.className = "formulario__estado ok";
    estado.innerHTML = 'Se ha abierto tu aplicación de correo con el mensaje preparado. Si no se abre, escribe a <a href="mailto:' + esc(K.email) + '">' + esc(K.email) + "</a>.";
  }

  /* ------------------------------------------------------------------
     Vista previa desde el editor (admin.html): usa el borrador guardado
     en este navegador sin tocar los archivos publicados.
     ------------------------------------------------------------------ */
  function cargarBorrador() {
    return new Promise(function (resolver) {
      if (!/[?&]vista-previa\b/.test(location.search)) return resolver();
      try {
        var b = localStorage.getItem("isaenmisa-borrador");
        if (b) C = JSON.parse(b);
        if (C && !C.aplicaciones && window.CONTENIDO) C.aplicaciones = window.CONTENIDO.aplicaciones;
      } catch (err) { /* sin borrador */ }
      if (!window.indexedDB) return resolver();
      var pet = indexedDB.open("isaenmisa-editor", 1);
      pet.onupgradeneeded = function () { pet.result.createObjectStore("imagenes"); };
      pet.onerror = function () { resolver(); };
      pet.onsuccess = function () {
        try {
          var tx = pet.result.transaction("imagenes", "readonly"), st = tx.objectStore("imagenes"), cur = st.openCursor();
          cur.onsuccess = function () {
            var c = cur.result;
            if (c) { imagenesBorrador[c.key] = URL.createObjectURL(c.value); c.continue(); } else resolver();
          };
          cur.onerror = function () { resolver(); };
        } catch (err) { resolver(); }
      };
    }).then(function () {
      if (/[?&]vista-previa\b/.test(location.search)) {
        var b = document.createElement("div");
        b.setAttribute("role", "note");
        b.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:700;background:#000;color:#fff;font:13px/1.3 'Anonymous Pro',monospace;text-transform:uppercase;padding:.6rem 1rem;text-align:center";
        b.textContent = "Vista previa del borrador · Estos cambios aún no están publicados";
        document.body.appendChild(b);
      }
    });
  }

  /* ------------------------------------------------------------------
     Arranque
     ------------------------------------------------------------------ */
  if (!C) { principal.innerHTML = '<p style="padding:2rem">No se encontró contenido/contenido.js.</p>'; return; }
  cargarBorrador().then(function () {
    pintarPie();
    navegar();
    window.addEventListener("hashchange", navegar);
    var temporizador;
    window.addEventListener("resize", function () { clearTimeout(temporizador); temporizador = setTimeout(ajustarTitular, 120); });
  });
})();
