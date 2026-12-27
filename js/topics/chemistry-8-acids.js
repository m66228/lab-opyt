/* Химия 8 — Кислоты. Состав, классификация, названия. §21–22 */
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

  var MODES = ["HCl", "H₂SO₄", "HNO₃", "H₃PO₄", "H₂CO₃", "H₂S"];
  // основность (число атомов H, дающих H⁺) и тип кислоты
  var ACID = [
    { name: 'HCl', base: 1, anion: 'Cl⁻', O: false, ic: 0x22c55e },
    { name: 'H₂SO₄', base: 2, anion: 'SO₄²⁻', O: true, ic: 0xf59e0b },
    { name: 'HNO₃', base: 1, anion: 'NO₃⁻', O: true, ic: 0x3b82f6 },
    { name: 'H₃PO₄', base: 3, anion: 'PO₄³⁻', O: true, ic: 0xa855f7 },
    { name: 'H₂CO₃', base: 2, anion: 'CO₃²⁻', O: true, ic: 0x14b8a6 },
    { name: 'H₂S', base: 2, anion: 'S²⁻', O: false, ic: 0xeab308 }
  ];
  var EQ = ['HCl → H⁺ + Cl⁻', 'H₂SO₄ → 2H⁺ + SO₄²⁻', 'HNO₃ → H⁺ + NO₃⁻', 'H₃PO₄ → 3H⁺ + PO₄³⁻', 'H₂CO₃ → 2H⁺ + CO₃²⁻', 'H₂S → 2H⁺ + S²⁻'];
  var TYPE = [
    'одноосновная, бескислородная',
    'двухосновная, кислородсодержащая',
    'одноосновная, кислородсодержащая',
    'трёхосновная, кислородсодержащая',
    'двухосновная, кислородсодержащая',
    'двухосновная, бескислородная'
  ];

  var state = { mode: 0, a: 5, b: 80, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;
  var NION = 16;

  function aAcid() { return ACID[state.mode]; }
  function nH() { return state.a * aAcid().base * state.b / 100; }
  function nAnion() { return state.a * state.b / 100; }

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
    // n(H⁺) = n(кислоты) · основность · α. Наклон = основность · α.
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: 20, yStep: 4, xLabel: 'n(кислоты), моль', yLabel: 'n(H⁺), моль' });
    if (g.plotW <= 10) return;
    var slope = aAcid().base * state.b / 100;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(0), g.yOf(0));
    ctx.lineTo(g.xOf(10), g.yOf(clamp(slope * 10, 0, 20)));
    ctx.stroke();
    var nn = clamp(state.a, 0, 10);
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(nn), g.yOf(clamp(nH(), 0, 20)), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' %';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'n(кислоты) = ' + fmt(state.a, 0) + ' моль';
    if ($('lvB')) $('lvB').textContent = 'степень диссоциации α = ' + fmt(state.b, 0) + ' %';
    if ($('lvResult')) $('lvResult').textContent = TYPE[state.mode] + '; n(H⁺) = ' + fmt(nH(), 1) + ' моль, n(' + aAcid().anion + ') = ' + fmt(nAnion(), 1) + ' моль';
    if ($('lvEq')) $('lvEq').textContent = EQ[state.mode] || EQ[0];
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.1, 0] });
    if (!lab) return;
    var i;
    // центральный фрагмент молекулы кислоты
    parts.core = lab.addSphere({ radius: 0.55, color: 0x22c55e, x: 0, y: 1.4, z: 0 });
    // атомы водорода H (число = основность)
    parts.hA = lab.addSphere({ radius: 0.2, color: 0xf8fafc, x: 0, y: 2.05, z: 0 });
    parts.hB = lab.addSphere({ radius: 0.2, color: 0xf8fafc, x: 0, y: 0.75, z: 0 });
    // свободные ионы H⁺ (раствор)
    parts.ions = [];
    for (i = 0; i < NION; i++) {
      var ang = i / NION * Math.PI * 2, r = 1.1 + (i % 3) * 0.25;
      var ion = lab.addSphere({ radius: 0.1, color: 0xf59e0b, x: Math.cos(ang) * r, y: 0.4 + (i % 4) * 0.2, z: Math.sin(ang) * r, opacity: 0.9 });
      parts.ions.push({ mesh: ion, base: ang, r: r, y: 0.4 + (i % 4) * 0.2, speed: 0.6 + (i % 4) * 0.1, phase: i });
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
    if (parts.core) parts.core.rotation.y = state.animT * 1.4;
    if (parts.hA) parts.hA.position.y = 2.05 + 0.05 * Math.sin(state.animT * 3);
    if (parts.hB) parts.hB.position.y = 0.75 + 0.05 * Math.sin(state.animT * 3 + 1.6);
    var show = Math.max(0, Math.round(nH() / 20 * parts.ions.length));
    for (var i = 0; i < parts.ions.length; i++) {
      var p = parts.ions[i];
      var on = i < show;
      p.mesh.visible = on;
      if (!on) continue;
      var a = p.base + state.animT * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      p.mesh.position.y = p.y + 0.12 * Math.sin(state.animT * 2 + p.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var ic = aAcid().ic;
    if (parts.core && parts.core.material) parts.core.material.color.setHex(ic);
    if (parts.hA) parts.hA.visible = true;
    if (parts.hB) parts.hB.visible = aAcid().base >= 2;
    for (var i = 0; i < parts.ions.length; i++) {
      if (parts.ions[i].mesh.material) parts.ions[i].mesh.material.color.setHex(0xf59e0b);
    }
    animate();
    setLabel(lab, parts.label, aAcid().name + ' — ' + (aAcid().O ? 'кислородсодержащая' : 'бескислородная'), 0, 2.75, 0, 0.26);
    setLabel(lab, parts.label2, EQ[state.mode] || EQ[0], 0, 2.4, 0, 0);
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
