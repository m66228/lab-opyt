/* Химия 8 — Химические свойства кислотных оксидов. §15–16 */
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
  var SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  function sup(k) { var s = '', t = String(k); for (var i = 0; i < t.length; i++) s += SUP[+t[i]]; return s; }
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }

  var MODES = ["с водой", "со щёлочью", "сравнение"];
  var EQ = [
    'SO₃ + H₂O → H₂SO₄',
    'CO₂ + 2NaOH → Na₂CO₃ + H₂O',
    'SiO₂ + H₂O → реакция не идёт'
  ];
  var REACT = [true, true, false];
  var MOL = 22.4;

  var state = { mode: 0, a: 0.5, b: 200, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;
  var BMAX = 24;

  // pH в модели: acid = реакция с водой, base = реакция со щёлочью, 7 = SiO₂
  function phAt(nn, Vl, mode) {
    if (mode === 0) { var f = nn / Vl; return 7 - 5 * (f / (f + 1)); }
    if (mode === 1) { var g = Vl / (Vl + nn); return 7 + 5 * g; }
    return 7;
  }
  function phNow() { return phAt(state.a, Math.max(0.05, state.b / 1000), state.mode); }
  function phColor(ph) {
    if (ph < 3) return 0xdc2626;
    if (ph < 5.5) return 0xf97316;
    if (ph < 7.5) return 0x22c55e;
    return 0x6366f1;
  }
  function phName(ph) { return ph < 5.5 ? 'кислая' : (ph < 7.5 ? 'нейтральная' : 'щелочная'); }
  function indicator(ph) { return ph < 5.5 ? 'красный (кислая)' : (ph < 7.5 ? 'зелёный (нейтральная)' : 'синий (щелочная)'); }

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
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 1, xStep: 0.2, yMin: 0, yMax: 14, yStep: 2, xLabel: 'n(оксид), моль', yLabel: 'pH', xFmt: function (v) { return fmt(v, 1); } });
    if (g.plotW <= 10) return;
    var bands = [[0, 3, 'rgba(220,38,38,0.10)'], [3, 5.5, 'rgba(249,115,22,0.10)'], [5.5, 7.5, 'rgba(34,197,94,0.10)'], [7.5, 14, 'rgba(99,102,241,0.10)']];
    for (var b = 0; b < bands.length; b++) {
      var y1 = g.yOf(bands[b][1]), y2 = g.yOf(bands[b][0]);
      ctx.fillStyle = bands[b][2];
      ctx.fillRect(g.xOf(0), y1, g.xOf(1) - g.xOf(0), y2 - y1);
    }
    var Vl = Math.max(0.05, state.b / 1000);
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var i = 0; i <= 40; i++) {
      var nn = i / 40, ph = phAt(nn, Vl, state.mode);
      var px = g.xOf(nn), py = g.yOf(ph);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var nn2 = clamp(state.a, 0, 1), ph2 = phNow();
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(nn2), g.yOf(ph2), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    var ph = phNow();
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 2) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' мл';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = fmt(state.a, 2) + ' моль';
    if ($('lvB')) $('lvB').textContent = fmt(state.b, 0) + ' мл';
    if ($('lvResult')) {
      if (REACT[state.mode]) $('lvResult').textContent = 'pH = ' + fmt(ph, 2) + ' (' + phName(ph) + ' среда)';
      else $('lvResult').textContent = 'pH = 7 (реакция не идёт)';
    }
    if ($('lvEq')) $('lvEq').textContent = EQ[state.mode] || EQ[0];
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.beaker = lab.addCylinder({ radius: 1.2, height: 2.1, color: 0x94a3b8, opacity: 0.22, x: 0, y: 1.05, z: 0, openEnded: true });
    parts.liquid = lab.addCylinder({ radius: 1.08, height: 1.5, color: 0x22c55e, opacity: 0.45, x: 0, y: 0.75, z: 0 });
    // пузырьки выделяющегося газа
    for (var i = 0; i < BMAX; i++) {
      var ang = i / BMAX * Math.PI * 2;
      var r = 0.85 * Math.sqrt(((i % 5) + 1) / 5);
      var bub = lab.addSphere({ radius: 0.06, color: 0xffffff, x: Math.cos(ang) * r, y: 0.2, z: Math.sin(ang) * r, opacity: 0.75, transparent: true });
      parts.items.push({ mesh: bub, ang: ang, r: r, y0: 0.1 + (i % 6) * 0.22, speed: 0.5 + (i % 4) * 0.12, phase: i });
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
    var reacting = REACT[state.mode];
    var show = reacting ? Math.min(BMAX, Math.max(2, Math.round(state.a * 20))) : 0;
    var lh = 0.7 + (state.b / 500) * 1.15;
    if (parts.liquid) { parts.liquid.scale.y = lh / 1.5; parts.liquid.position.y = lh / 2; }
    for (var i = 0; i < parts.items.length; i++) {
      var p = parts.items[i];
      var on = i < show;
      p.mesh.visible = on;
      if (!on) continue;
      var y = p.y0 + state.animT * p.speed;
      p.mesh.position.y = 0.15 + ((y - 0.15) % (lh - 0.1));
      p.mesh.position.x = Math.cos(p.ang + state.animT * 0.4) * p.r;
      p.mesh.position.z = Math.sin(p.ang + state.animT * 0.4) * p.r;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var ph = phNow();
    if (parts.liquid && parts.liquid.material) {
      parts.liquid.material.color.setHex(phColor(ph));
      parts.liquid.material.opacity = REACT[state.mode] ? 0.5 : 0.3;
    }
    animate();
    setLabel(lab, parts.label, MODES[state.mode] + ': индикатор ' + indicator(ph), 0, 2.65, 0, 0.28);
    setLabel(lab, parts.label2, 'pH = ' + fmt(ph, 2), 0, 2.3, 0, 0.26);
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
