/* Химия 8 — Окислители и восстановители. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };
  var state = { mode: 0, a: 5, b: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, center: null, electrons: [], ready: false, items: [] };
  var graph = null;

  var MODES = ["окислитель", "восстановитель", "сравнение"];

  // Вещества-окислители (принимают электроны) и их полуреакции.
  var OX = ['O₂', 'Cl₂', 'KMnO₄', 'HNO₃'];
  var OX_E = [4, 2, 5, 1];
  var HALF_OX = ['O₂ + 4e⁻ → 2O²⁻', 'Cl₂ + 2e⁻ → 2Cl⁻', 'MnO₄⁻ + 5e⁻ + 8H⁺ → Mn²⁺ + 4H₂O', 'HNO₃ + e⁻ → NO₂'];
  // Вещества-восстановители (отдают электроны) и их полуреакции.
  var RED = ['H₂', 'C', 'CO', 'Zn'];
  var RED_E = [2, 4, 2, 2];
  var HALF_RED = ['H₂ − 2e⁻ → 2H⁺', 'C − 4e⁻ → C⁴⁺', 'CO − 2e⁻ → C⁴⁺ (CO₂)', 'Zn − 2e⁻ → Zn²⁺'];

  function makeGraph(id, draw) {
    var canvas = $(id);
    if (!canvas) return null;
    var wrap = canvas.parentElement;
    var g = { w: 0, h: 0, dpr: 1 };
    function size() {
      g.dpr = Math.min(window.devicePixelRatio || 1, 2);
      g.w = wrap.clientWidth || 480;
      g.h = wrap.clientHeight || 260;
      canvas.width = Math.round(g.w * g.dpr);
      canvas.height = Math.round(g.h * g.dpr);
    }
    g.redraw = function () {
      if (!g.w) return;
      var ctx = canvas.getContext('2d');
      ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
      ctx.clearRect(0, 0, g.w, g.h);
      var c = {
        text: getComputedStyle(document.body).getPropertyValue('--text-muted').trim() || '#475569',
        strong: getComputedStyle(document.body).getPropertyValue('--text-main').trim() || '#0f172a',
        line: getComputedStyle(document.body).getPropertyValue('--border-color').trim() || '#e2e8f0',
        surface: getComputedStyle(document.body).getPropertyValue('--bg-surface').trim() || '#ffffff',
        accent: getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#4f46e5'
      };
      try { draw(ctx, g.w, g.h, c); } catch (err) { /* не ломаем страницу */ }
    };
    size(); g.redraw();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) new MutationObserver(function () { g.redraw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return g;
  }

  function frame(ctx, w, h, o) {
    var c = o.c, padL = 56, padR = 16, padT = 20, padB = 36;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || 2, yStep = o.yStep || 2;
    var xTicks = Math.max(1, Math.floor((xMax - xMin) / xStep + 1e-9));
    var yTicks = Math.max(1, Math.floor((yMax - yMin) / yStep + 1e-9));
    var xOf = function (v) { return padL + ((v - xMin) / (xMax - xMin)) * plotW; };
    var yOf = function (v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; };
    var xFmt = o.xFmt || function (v) { return fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return fmt(v, 0); };
    var i, val, x, y;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;
    for (i = 0; i <= yTicks; i++) {
      val = yMin + i * yStep; y = yOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(yFmt(val), padL - 8, y);
    }
    for (i = 0; i <= xTicks; i++) {
      val = xMin + i * xStep; x = xOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(xFmt(val), x, padT + plotH + 8);
    }
    ctx.strokeStyle = c.text; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH); ctx.lineTo(padL + plotW, padT + plotH); ctx.stroke();
    ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(o.xLabel || '', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillText(o.yLabel || '', padL + plotW, 2);
    return { xOf: xOf, yOf: yOf, xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax, padL: padL, padR: padR, padT: padT, padB: padB, plotW: plotW, plotH: plotH };
  }

  function setLabel(lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  }

  function drawGraph(ctx, w, h, c) {
    // Столбцы: число электронов в полуреакции для выбранного типа веществ.
    var idx = ((state.a - 1) % 4 + 4) % 4;
    var mode = state.mode;
    var labels, values, hl1 = -1, hl2 = -1;
    if (mode === 1) {
      labels = RED.slice(); values = RED_E.slice(); hl1 = idx;
    } else if (mode === 2) {
      labels = OX.concat(RED); values = OX_E.concat(RED_E); hl1 = idx; hl2 = idx + 4;
    } else {
      labels = OX.slice(); values = OX_E.slice(); hl1 = idx;
    }
    var n = labels.length;
    var maxV = 1;
    for (var z = 0; z < n; z++) if (values[z] > maxV) maxV = values[z];
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: n, xStep: 1, yMin: 0, yMax: maxV, yStep: 1,
      xLabel: (mode === 1 ? 'восстановители, e⁻' : (mode === 2 ? 'окислители / восстановители, e⁻' : 'окислители, e⁻')),
      yLabel: 'e⁻',
      xFmt: function () { return ''; }
    });
    if (g.plotW <= 10) return;
    for (var i = 0; i < n; i++) {
      var x0 = g.xOf(i + 0.5 - 0.32), x1 = g.xOf(i + 0.5 + 0.32);
      var y0 = g.yOf(0), y1 = g.yOf(values[i]);
      var hl = (i === hl1 || i === hl2);
      var isRed = (mode === 1) || (mode === 2 && i >= 4);
      var col = hl ? c.accent : (isRed ? '#86efac' : '#93c5fd');
      ctx.fillStyle = col;
      ctx.fillRect(x0, y1, x1 - x0, y0 - y1);
      ctx.fillStyle = hl ? c.strong : c.text;
      ctx.font = '13px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(values[i], 0), (x0 + x1) / 2, y1 - 4);
      ctx.font = '11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(labels[i], (x0 + x1) / 2, g.padT + g.plotH + 8);
    }
    ctx.fillStyle = c.text; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillText((mode === 1 ? 'RED: ' : 'OX: ') + labels[hl1] + ' → ' + fmt(values[hl1], 0) + ' e⁻', g.padL, g.padT + 2);
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    var idx = ((state.a - 1) % 4 + 4) % 4;
    var mode = state.mode;
    var oxSub = OX[idx], redSub = RED[idx];
    var halfOx = HALF_OX[idx], halfRed = HALF_RED[idx];
    if ($('lvMode')) $('lvMode').textContent = MODES[mode] || '—';
    if ($('lvA')) $('lvA').textContent = (mode === 1) ? redSub : (mode === 2 ? (oxSub + ' / ' + redSub) : oxSub);
    if ($('lvB')) $('lvB').textContent = (mode === 1) ? 'отдаёт e⁻' : 'принимает e⁻';
    if ($('lvResult')) $('lvResult').textContent = (mode === 0) ? halfOx : (mode === 1 ? halfRed : (halfOx + '  |  ' + halfRed));
    if ($('lvEq')) $('lvEq').textContent = (mode === 0) ? halfOx : (mode === 1 ? halfRed : (halfRed + '  ;  ' + halfOx));
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.6, 0] });
    if (!lab) return;
    // Центральный атом/молекула.
    parts.center = lab.addSphere({ radius: 1.1, color: 0x3b82f6, x: 0, y: 1.6, z: 0 });
    // Пул жёлтых электронов (до 5 = максимум в полуреакции).
    parts.electrons = [];
    for (var i = 0; i < 5; i++) {
      parts.electrons.push(lab.addSphere({ radius: 0.16, color: 0xfacc15, emissive: 0x7a4a00, x: 3.6, y: 1.6, z: 0 }));
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      var tEl = $('animTime');
      if (tEl) tEl.textContent = 't = ' + fmt(state.animT, 1) + ' с';
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var idx = ((state.a - 1) % 4 + 4) % 4;
    var mode = state.mode;
    var count = (mode === 1) ? RED_E[idx] : (mode === 0 ? OX_E[idx] : Math.max(OX_E[idx], RED_E[idx]));
    var T = 2.0;
    var R = 3.6;
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      var vis = i < count;
      e.visible = vis;
      if (!vis) continue;
      var u = ((state.animT / T) + i / Math.max(1, count)) % 1;
      // mode0 — электроны летят к центру (приём); mode1 — от центра (отдача);
      // mode2 — часть влетает, часть вылетает.
      var rr;
      if (mode === 1) rr = R * u;
      else if (mode === 0) rr = R * (1 - u);
      else rr = (i % 2 === 0) ? R * (1 - u) : R * u;
      var ang = i * (Math.PI * 2 / Math.max(1, count)) + state.animT * 0.6;
      e.position.x = Math.cos(ang) * rr;
      e.position.z = Math.sin(ang) * rr;
      e.position.y = 1.6 + 0.2 * Math.sin(u * Math.PI);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var idx = ((state.a - 1) % 4 + 4) % 4;
    var mode = state.mode;
    var col = (mode === 1) ? 0x60a5fa : (mode === 0 ? 0xb45309 : 0x7c3aed);
    if (parts.center && parts.center.material) parts.center.material.color.setHex(col);
    var sub = (mode === 1) ? RED[idx] : (mode === 0 ? OX[idx] : (OX[idx] + ' / ' + RED[idx]));
    var role = (mode === 1) ? 'отдаёт e⁻' : (mode === 0 ? 'принимает e⁻' : 'принимает / отдаёт e⁻');
    var half = (mode === 1) ? HALF_RED[idx] : (mode === 0 ? HALF_OX[idx] : (HALF_OX[idx] + '  ;  ' + HALF_RED[idx]));
    setLabel(lab, parts.label, sub + ' — ' + role, 0, 4.2, 0, 0.30);
    setLabel(lab, parts.label2, half, 0, 3.4, 0, 0.24);
    animate();
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode');
    if (sel) sel.addEventListener('change', function () { state.mode = Number(sel.selectedIndex); update(); });
    var ra = $('rA');
    if (ra) ra.addEventListener('input', function () { state.a = Number(ra.value); update(); });
    var rb = $('rB');
    if (rb) rb.addEventListener('input', function () { state.b = Number(rb.value); update(); });
    buildScene();
    var btn = $('animToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        state.running = !state.running;
        btn.textContent = state.running ? 'Пауза' : 'Старт';
        btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
      });
    }
    var sb = $('solutionToggle'), body = $('solutionBody');
    if (sb && body) {
      sb.addEventListener('click', function () {
        var open = body.classList.toggle('is-open');
        sb.setAttribute('aria-expanded', open ? 'true' : 'false');
        sb.textContent = open ? 'Скрыть решение' : 'Показать решение';
      });
    }
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
