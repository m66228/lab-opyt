/* Химия 8 — Химические свойства оснований. §27–28. */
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
    liquid: null, ions: [], precip: []
  };
  var graph = null;

  var MODES = ["щёлочь", "нерастворимое основание", "нагревание"];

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

  // Масса продукта (г) при количестве основания x моль
  function value(x) {
    if (state.mode === 0) return Math.min(x, state.b) * 58.5;       // NaCl
    if (state.mode === 1) return Math.min(x, state.b / 2) * 135;    // CuCl₂
    return x * 80;                                                  // CuO
  }
  function resSym() { return state.mode === 0 ? 'm(NaCl)' : state.mode === 1 ? 'm(CuCl₂)' : 'm(CuO)'; }
  function equation() {
    if (state.mode === 0) return 'NaOH + HCl → NaCl + H₂O';
    if (state.mode === 1) return 'Cu(OH)₂ + 2HCl → CuCl₂ + 2H₂O';
    return 'Cu(OH)₂ →(t) CuO + H₂O';
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = niceMax(value(10));
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, yStep: yMax / 5,
      xLabel: 'n(основания), моль', yLabel: 'm продукта, г'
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
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = state.mode === 2 ? (fmt(state.b * 10, 0) + ' °C') : (fmt(state.b, 0) + ' моль');
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = fmt(state.a, 0) + ' моль основания';
    if ($('lvB')) $('lvB').textContent = state.mode === 2 ? ('t ≈ ' + fmt(state.b * 10, 0) + ' °C') : (fmt(state.b, 0) + ' моль кислоты');
    var v = value(state.a);
    if ($('lvResult')) $('lvResult').textContent = resSym() + ' = ' + fmt(v, 1) + ' г';
    if ($('lvEq')) $('lvEq').textContent = equation() + '  (' + resSym() + ' = ' + fmt(v, 1) + ' г)';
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
    parts.liquid = lab.addCylinder({ radius: 1.05, height: 1.05, color: 0xdbeafe, opacity: 0.45, x: 0, y: 0.6, z: 0 });
    var i, ang, r, m;
    // Ионы в растворе (щёлочь и продукт реакции)
    for (i = 0; i < 16; i++) {
      ang = i / 16 * Math.PI * 2; r = 0.2 + (i % 4) * 0.2;
      m = lab.addSphere({ radius: 0.1, color: (i % 2 ? 0x3b82f6 : 0x22c55e), opacity: 0.92, transparent: true, x: Math.cos(ang) * r, y: 0.4 + (i % 5) * 0.2, z: Math.sin(ang) * r });
      parts.ions.push({ mesh: m, base: ang, r: r, y0: 0.4 + (i % 5) * 0.2, phase: i, speed: 0.45 + (i % 3) * 0.2 });
    }
    // Осадок Cu(OH)₂ → CuO
    for (i = 0; i < 26; i++) {
      ang = i / 26 * Math.PI * 2; r = 0.15 + (i % 6) * 0.14;
      m = lab.addSphere({ radius: 0.08, color: 0x38bdf8, x: Math.cos(ang) * r, y: 0.4, z: Math.sin(ang) * r });
      parts.precip.push({ mesh: m, base: Math.cos(ang) * r, z0: Math.sin(ang) * r, phase: i * 0.4, speed: 0.3 + (i % 4) * 0.1 });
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
    var ion = state.mode === 0 || state.mode === 1;
    for (i = 0; i < parts.ions.length; i++) {
      p = parts.ions[i]; p.mesh.visible = ion;
      if (!ion) continue;
      var a = p.base + t * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      p.mesh.position.y = p.y0 + 0.1 * Math.sin(t * 2 + p.phase);
    }
    var showP = state.mode === 1 || state.mode === 2;
    for (i = 0; i < parts.precip.length; i++) {
      p = parts.precip[i]; p.mesh.visible = showP;
      if (!showP) continue;
      var k = Math.min(1, t * p.speed);
      if (state.mode === 2) {
        // Нагревание: осадок садится на дно
        p.mesh.position.y = 0.9 - k * 0.7 + 0.02 * Math.sin(t * 3 + p.phase);
        p.mesh.position.x = p.base * (0.85 + 0.15 * k);
        p.mesh.position.z = p.z0 * (0.85 + 0.15 * k);
        p.mesh.scale.setScalar(1);
      } else {
        // С кислотой Cu(OH)₂ растворяется (поднимается и уменьшается)
        p.mesh.position.y = 0.35 + k * 0.7;
        p.mesh.position.x = p.base;
        p.mesh.position.z = p.z0;
        p.mesh.scale.setScalar(1 - k * 0.75);
      }
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    if (parts.liquid) {
      if (state.mode === 0) parts.liquid.material.color.setHex(0xdbeafe);       // бесцветный
      else if (state.mode === 1) parts.liquid.material.color.setHex(0x3b82f6);  // синий CuCl₂
      else parts.liquid.material.color.setHex(0xe2e8f0);                        // чёрный CuO на дне
    }
    var pcol = state.mode === 2 ? 0x111827 : 0x38bdf8; // CuO чёрный, Cu(OH)₂ голубой
    for (var i = 0; i < parts.precip.length; i++) parts.precip[i].mesh.material.color.setHex(pcol);
    animate();
    var txt;
    if (state.mode === 0) txt = 'щёлочь NaOH + HCl → соль + вода';
    else if (state.mode === 1) txt = 'Cu(OH)₂ + HCl → синий раствор CuCl₂';
    else txt = 'Cu(OH)₂ →(t) CuO (чёрный) + H₂O';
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
