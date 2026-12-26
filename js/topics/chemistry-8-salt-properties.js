/* Химия 8 — Химические свойства солей. §32–33. */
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
  var state = { mode: 0, a: 5, b: 3, running: true, animT: 0 };
  var lab = null, parts = {
    label: {}, label2: {}, ready: false, items: [],
    liquid: null, bubbles: [], precip: [], metal: [], copper: [], ions: []
  };
  var graph = null;

  var MODES = ["с металлом", "с кислотой", "с щёлочью", "с солью"];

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

  function niceMax(v) {
    if (!isFinite(v) || v <= 10) return 10;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var n = v / p;
    var m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return m * p;
  }

  function saltName() { return state.mode === 0 ? 'CuSO₄' : state.mode === 1 ? 'CaCO₃' : state.mode === 2 ? 'CuSO₄' : 'BaCl₂'; }
  function partnerName() { return state.mode === 0 ? 'Fe' : state.mode === 1 ? 'HCl' : state.mode === 2 ? 'NaOH' : 'Na₂SO₄'; }
  // Сколько моль продукта при количестве исходной соли x (с учётом партнёра b)
  function molesAt(x) {
    if (state.mode === 1 || state.mode === 2) return Math.min(x, state.b / 2); // CaCO₃+2HCl; CuSO₄+2NaOH
    return Math.min(x, state.b);                                               // Fe+CuSO₄; BaCl₂+Na₂SO₄
  }
  function value(x) {
    var n = molesAt(x);
    if (state.mode === 0) return n * 64;   // m(Cu), г
    if (state.mode === 1) return n * 22.4; // V(CO₂), л
    if (state.mode === 2) return n * 98;   // m(Cu(OH)₂), г
    return n * 233;                        // m(BaSO₄), г
  }
  function yAxisLabel() { return state.mode === 1 ? 'V(CO₂), л' : 'm продукта, г'; }
  function resSym() { return state.mode === 0 ? 'm(Cu)' : state.mode === 1 ? 'V(CO₂)' : state.mode === 2 ? 'm(Cu(OH)₂)' : 'm(BaSO₄)'; }
  function resUnit() { return state.mode === 1 ? 'л' : 'г'; }
  function equation() {
    if (state.mode === 0) return 'Fe + CuSO₄ → FeSO₄ + Cu';
    if (state.mode === 1) return 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑';
    if (state.mode === 2) return 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄';
    return 'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl';
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = niceMax(value(10));
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, yStep: yMax / 5,
      xLabel: 'n(' + saltName() + '), моль', yLabel: yAxisLabel()
    });
    if (g.plotW <= 10) return;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var i = 0; i <= 100; i++) {
      var x = i / 10;
      var y = Math.min(yMax, value(x));
      var px = g.xOf(x), py = g.yOf(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var xa = Math.min(10, state.a), ya = Math.min(yMax, value(xa));
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(xa), g.yOf(ya), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль ' + saltName();
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' моль ' + partnerName();
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = fmt(state.a, 0) + ' моль (' + saltName() + ')';
    if ($('lvB')) $('lvB').textContent = fmt(state.b, 0) + ' моль (' + partnerName() + ')';
    var v = value(state.a);
    if ($('lvResult')) $('lvResult').textContent = resSym() + ' = ' + fmt(v, 1) + ' ' + resUnit();
    if ($('lvEq')) $('lvEq').textContent = equation() + '  (' + resSym() + ' = ' + fmt(v, 1) + ' ' + resUnit() + ')';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.9, 0] });
    if (!lab) return;
    lab.addCylinder({ radius: 1.15, height: 2.0, color: 0x94a3b8, opacity: 0.22, x: 0, y: 1.0, z: 0, openEnded: true });
    parts.liquid = lab.addCylinder({ radius: 1.05, height: 1.05, color: 0x3b82f6, opacity: 0.45, x: 0, y: 0.6, z: 0 });
    var i, ang, r, m;
    // Пузырьки газа CO₂ (режим «с кислотой»)
    for (i = 0; i < 26; i++) {
      ang = i / 26 * Math.PI * 2; r = 0.15 + (i % 6) * 0.14;
      m = lab.addSphere({ radius: 0.055, color: 0xe0f2fe, opacity: 0.9, transparent: true, x: Math.cos(ang) * r, y: 0.3, z: Math.sin(ang) * r });
      parts.bubbles.push({ mesh: m, base: Math.cos(ang) * r, z0: Math.sin(ang) * r, phase: i * 0.37, speed: 0.5 + (i % 5) * 0.12 });
    }
    // Осадок: голубой Cu(OH)₂ (щёлочь) и белый BaSO₄ (соль)
    for (i = 0; i < 26; i++) {
      ang = i / 26 * Math.PI * 2; r = 0.15 + (i % 6) * 0.14;
      m = lab.addSphere({ radius: 0.08, color: 0x38bdf8, x: Math.cos(ang) * r, y: 0.35, z: Math.sin(ang) * r });
      parts.precip.push({ mesh: m, base: Math.cos(ang) * r, z0: Math.sin(ang) * r, phase: i * 0.4, speed: 0.3 + (i % 4) * 0.1 });
    }
    // Железные кусочки Fe
    for (i = 0; i < 8; i++) {
      var mx = (i % 4 - 1.5) * 0.34, mz = (Math.floor(i / 4) - 0.5) * 0.42;
      m = lab.addSphere({ radius: 0.15, color: 0x64748b, x: mx, y: 0.2, z: mz });
      parts.metal.push({ mesh: m, x: mx, z: mz, phase: i });
    }
    // Красная медь Cu, оседающая на железе
    for (i = 0; i < 8; i++) {
      var cx = (i % 4 - 1.5) * 0.34, cz = (Math.floor(i / 4) - 0.5) * 0.42;
      m = lab.addSphere({ radius: 0.12, color: 0xb45309, x: cx, y: 0.34, z: cz });
      parts.copper.push({ mesh: m, x: cx, z: cz, phase: i });
    }
    // Свободные ионы в растворе
    for (i = 0; i < 16; i++) {
      ang = i / 16 * Math.PI * 2; r = 0.2 + (i % 4) * 0.2;
      m = lab.addSphere({ radius: 0.1, color: (i % 2 ? 0x3b82f6 : 0x22c55e), opacity: 0.9, transparent: true, x: Math.cos(ang) * r, y: 0.4 + (i % 5) * 0.2, z: Math.sin(ang) * r });
      parts.ions.push({ mesh: m, base: ang, r: r, y0: 0.4 + (i % 5) * 0.2, phase: i, speed: 0.5 + (i % 3) * 0.2 });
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
    var t = state.animT, i, p;
    // Пузырьки CO₂
    var bub = state.mode === 1;
    for (i = 0; i < parts.bubbles.length; i++) {
      p = parts.bubbles[i]; p.mesh.visible = bub;
      if (!bub) continue;
      var frac = ((t * p.speed + p.phase * 0.1) % 1.5) / 1.5;
      p.mesh.position.y = 0.25 + frac * 1.25;
      p.mesh.position.x = p.base + 0.07 * Math.sin(t * 3 + p.phase);
      p.mesh.position.z = p.z0 + 0.07 * Math.cos(t * 2.6 + p.phase);
      p.mesh.scale.setScalar(0.8 + 0.5 * frac);
    }
    // Осадок: Cu(OH)₂ (щёлочь) и BaSO₄ (соль) — выпадает вниз
    var pr = state.mode === 2 || state.mode === 3;
    for (i = 0; i < parts.precip.length; i++) {
      p = parts.precip[i]; p.mesh.visible = pr;
      if (!pr) continue;
      var fall = Math.min(1, t * p.speed);
      p.mesh.position.y = 0.95 - fall * 0.72 + 0.02 * Math.sin(t * 3 + p.phase);
      p.mesh.position.x = p.base * (0.85 + 0.15 * fall);
      p.mesh.position.z = p.z0 * (0.85 + 0.15 * fall);
    }
    // Металл + красная медь (режим «с металлом»)
    var mt = state.mode === 0;
    var grow = Math.min(1, t * 0.35);
    for (i = 0; i < parts.metal.length; i++) {
      p = parts.metal[i]; p.mesh.visible = mt;
      if (!mt) continue;
      p.mesh.position.y = 0.19 + 0.03 * Math.sin(t * 2 + p.phase);
      p.mesh.rotation.y = t * 0.4 + p.phase;
    }
    for (i = 0; i < parts.copper.length; i++) {
      p = parts.copper[i];
      p.mesh.visible = mt && grow > 0.02;
      if (!p.mesh.visible) continue;
      p.mesh.position.y = 0.19 + 0.03 * Math.sin(t * 2 + p.phase);
      p.mesh.scale.setScalar(0.4 + 0.6 * grow);
    }
    // Ионы в растворе
    for (i = 0; i < parts.ions.length; i++) {
      p = parts.ions[i];
      var a = p.base + t * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      p.mesh.position.y = p.y0 + 0.1 * Math.sin(t * 2 + p.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    if (parts.liquid) {
      if (state.mode === 0) parts.liquid.material.color.setHex(0x3b82f6);       // синий CuSO₄
      else if (state.mode === 1) parts.liquid.material.color.setHex(0xdbeafe);  // бесцветный раствор
      else if (state.mode === 2) parts.liquid.material.color.setHex(0x60a5fa);  // синий с осадком
      else parts.liquid.material.color.setHex(0xeef2f6);                        // мутный от BaSO₄
    }
    var pcol = state.mode === 2 ? 0x38bdf8 : 0xffffff; // Cu(OH)₂ голубой, BaSO₄ белый
    for (var i = 0; i < parts.precip.length; i++) parts.precip[i].mesh.material.color.setHex(pcol);
    animate();
    var txt;
    if (state.mode === 0) txt = 'Fe + CuSO₄ → FeSO₄ + Cu (красная медь)';
    else if (state.mode === 1) txt = 'CaCO₃ + 2HCl → ... + CO₂↑ (газ)';
    else if (state.mode === 2) txt = 'CuSO₄ + 2NaOH → Cu(OH)₂↓ (голубой осадок)';
    else txt = 'BaCl₂ + Na₂SO₄ → BaSO₄↓ (белый осадок)';
    setLabel(lab, parts.label, txt, 0, 2.45, 0, 0.24);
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
