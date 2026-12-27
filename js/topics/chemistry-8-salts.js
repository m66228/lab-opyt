/* Химия 8 — Соли. Состав, названия, растворимость. §30–31. */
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
    liquid: null, grid: [], free: []
  };
  var graph = null;

  // Данные солей: M — молярная масса; S(t) = s0 + sK·t (не ниже sMin), г/100 г воды.
  var SALTS = [
    { name: 'NaCl', M: 58.5, soluble: true, s0: 35.7, sK: 0.02, sMin: 0.4, cat: 0x818cf8, an: 0x22c55e, liq: 0xdbeafe, eq: 'NaCl = Na⁺ + Cl⁻', comp: 'металл Na + кислотный остаток Cl', note: 'растворимая, белая' },
    { name: 'KCl', M: 74.5, soluble: true, s0: 28, sK: 0.25, sMin: 0.4, cat: 0xf472b6, an: 0x22c55e, liq: 0xdbeafe, eq: 'KCl = K⁺ + Cl⁻', comp: 'металл K + кислотный остаток Cl', note: 'растворимая, белая' },
    { name: 'CaCO₃', M: 100, soluble: false, s0: 1.4, sK: -0.005, sMin: 0.4, cat: 0xf8fafc, an: 0xfbbf24, liq: 0xeef2f6, eq: 'CaCO₃ — нерастворимая соль', comp: 'металл Ca + кислотный остаток CO₃', note: 'нерастворимая, белая' },
    { name: 'Na₂CO₃', M: 106, soluble: true, s0: 7, sK: 0.45, sMin: 0.4, cat: 0x818cf8, an: 0xfbbf24, liq: 0xdbeafe, eq: 'Na₂CO₃ = 2Na⁺ + CO₃²⁻', comp: 'металл Na + кислотный остаток CO₃', note: 'растворимая, белая' },
    { name: 'BaSO₄', M: 233, soluble: false, s0: 0.05, sK: -0.0002, sMin: 0.02, cat: 0xfbbf24, an: 0xf59e0b, liq: 0xeef2f6, eq: 'BaSO₄ — нерастворимая соль', comp: 'металл Ba + кислотный остаток SO₄', note: 'нерастворимая, белая' },
    { name: 'CuSO₄', M: 160, soluble: true, s0: 14, sK: 0.35, sMin: 0.4, cat: 0x38bdf8, an: 0xfbbf24, liq: 0x3b82f6, eq: 'CuSO₄ = Cu²⁺ + SO₄²⁻', comp: 'металл Cu + кислотный остаток SO₄', note: 'растворимая, синяя' },
    { name: 'Na₂SO₄', M: 142, soluble: true, s0: 5, sK: 0.4, sMin: 0.4, cat: 0x818cf8, an: 0xfbbf24, liq: 0xdbeafe, eq: 'Na₂SO₄ = 2Na⁺ + SO₄²⁻', comp: 'металл Na + кислотный остаток SO₄', note: 'растворимая, белая' },
    { name: 'KNO₃', M: 101, soluble: true, s0: 13, sK: 2.1, sMin: 0.4, cat: 0xf472b6, an: 0x3b82f6, liq: 0xdbeafe, eq: 'KNO₃ = K⁺ + NO₃⁻', comp: 'металл K + кислотный остаток NO₃', note: 'растворимая, белая' },
    { name: 'AgNO₃', M: 170, soluble: true, s0: 122, sK: 2.5, sMin: 0.4, cat: 0xcbd5e1, an: 0x3b82f6, liq: 0xdbeafe, eq: 'AgNO₃ = Ag⁺ + NO₃⁻', comp: 'металл Ag + кислотный остаток NO₃', note: 'растворимая, белая' },
    { name: 'CaCl₂', M: 111, soluble: true, s0: 60, sK: 0.6, sMin: 0.4, cat: 0xf8fafc, an: 0x22c55e, liq: 0xdbeafe, eq: 'CaCl₂ = Ca²⁺ + 2Cl⁻', comp: 'металл Ca + кислотный остаток Cl', note: 'растворимая, белая' },
    { name: 'FeCl₃', M: 162.5, soluble: true, s0: 74, sK: 0.5, sMin: 0.4, cat: 0xb45309, an: 0x22c55e, liq: 0xfed7aa, eq: 'FeCl₃ = Fe³⁺ + 3Cl⁻', comp: 'металл Fe + кислотный остаток Cl', note: 'растворимая, жёлто-бурая' }
  ];
  var MODES = SALTS.map(function (s) { return s.name; });
  function salt() { return SALTS[state.mode] || SALTS[0]; }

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

  function molarMass() { return salt().M; }
  function soluble() { return !!salt().soluble; }
  // Растворимость S, г на 100 г воды (при t °C)
  function solubilityAt(t) { var s = salt(); return Math.max(s.sMin, s.s0 + s.sK * t); }
  function equation() { return salt().eq; }
  function composition() { return salt().comp; }

  function drawGraph(ctx, w, h, c) {
    var yMax = niceMax(solubilityAt(100));
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 100, xStep: 20, yMin: 0, yMax: yMax, yStep: yMax / 5,
      xLabel: 't, °C', yLabel: 'S, г/100 г воды'
    });
    if (g.plotW <= 10) return;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var i = 0; i <= 100; i++) {
      var t = i;
      var y = Math.min(yMax, solubilityAt(t));
      var px = g.xOf(t), py = g.yOf(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var t0 = Math.max(0, Math.min(100, state.b * 10));
    var y0 = Math.min(yMax, solubilityAt(t0));
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(t0), g.yOf(y0), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b * 10, 0) + ' °C';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = fmt(state.a, 0) + ' моль (M = ' + fmt(molarMass(), 0) + ' г/моль)';
    if ($('lvB')) $('lvB').textContent = 't = ' + fmt(state.b * 10, 0) + ' °C';
    if ($('lvResult')) $('lvResult').textContent = 'm = n·M = ' + fmt(state.a * molarMass(), 1) + ' г; S ≈ ' + fmt(solubilityAt(state.b * 10), 1) + ' г/100 г';
    if ($('lvEq')) $('lvEq').textContent = equation() + '  (' + composition() + ')';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.95, 0] });
    if (!lab) return;
    lab.addCylinder({ radius: 1.15, height: 2.0, color: 0x94a3b8, opacity: 0.22, x: 0, y: 1.0, z: 0, openEnded: true });
    parts.liquid = lab.addCylinder({ radius: 1.05, height: 1.05, color: 0xdbeafe, opacity: 0.4, x: 0, y: 0.6, z: 0 });
    var i, j, k, m;
    // Ионная решётка 3×3×3 (чередование катион/анион)
    for (i = 0; i < 3; i++) {
      for (j = 0; j < 3; j++) {
        for (k = 0; k < 3; k++) {
          var cation = (i + j + k) % 2 === 0;
          var hx = (i - 1) * 0.42, hy = 0.7 + j * 0.42, hz = (k - 1) * 0.42;
          m = lab.addSphere({ radius: cation ? 0.14 : 0.1, color: 0x94a3b8, x: hx, y: hy, z: hz });
          parts.grid.push({ mesh: m, hx: hx, hy: hy, hz: hz, cation: cation, phase: (i + j + k) * 1.3 });
        }
      }
    }
    // Свободные ионы в растворе (растворение)
    for (i = 0; i < 14; i++) {
      var ang = i / 14 * Math.PI * 2, r = 0.35 + (i % 4) * 0.18;
      m = lab.addSphere({ radius: 0.09, color: 0x94a3b8, opacity: 0.9, transparent: true, x: Math.cos(ang) * r, y: 0.4 + (i % 5) * 0.2, z: Math.sin(ang) * r });
      parts.free.push({ mesh: m, base: ang, r: r, y0: 0.4 + (i % 5) * 0.2, phase: i, speed: 0.5 + (i % 3) * 0.2 });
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
    for (i = 0; i < parts.grid.length; i++) {
      p = parts.grid[i];
      p.mesh.position.x = p.hx + 0.03 * Math.sin(t * 4 + p.phase);   // колебания решётки
      p.mesh.position.y = p.hy + 0.03 * Math.cos(t * 4 + p.phase * 0.7);
      p.mesh.position.z = p.hz + 0.03 * Math.sin(t * 4 + p.phase * 1.3);
    }
    var free = soluble();
    for (i = 0; i < parts.free.length; i++) {
      p = parts.free[i]; p.mesh.visible = free;
      if (!free) continue;
      var a = p.base + t * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      p.mesh.position.y = p.y0 + 0.1 * Math.sin(t * 2 + p.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var s = salt();
    var catCol = s.cat, anCol = s.an;
    for (var i = 0; i < parts.grid.length; i++) {
      parts.grid[i].mesh.material.color.setHex(parts.grid[i].cation ? catCol : anCol);
    }
    for (i = 0; i < parts.free.length; i++) {
      parts.free[i].mesh.material.color.setHex(i % 2 ? anCol : catCol);
    }
    if (parts.liquid) {
      parts.liquid.material.color.setHex(s.liq);
    }
    animate();
    setLabel(lab, parts.label, s.name + ': ' + (soluble() ? '' : 'осадок, ') + s.note, 0, 2.45, 0, 0.24);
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
