/* Физика 10 — Масса и размеры молекул. Количество вещества. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { nu: 1.0, sub: 'вода', running: true, animT: 0 };
  var lab = null, parts = { label: {} };
  var graphN = null;

  var NA = 6.02e23;
  // Молярные массы, кг/моль.
  var Mtab = {
    'вода': 0.018, 'кислород': 0.032, 'водород': 0.002, 'азот': 0.028, 'CO2': 0.044,
    'гелий': 0.004, 'аргон': 0.040, 'железо': 0.056, 'медь': 0.064, 'алюминий': 0.027, 'свинец': 0.207
  };
  var colTab = {
    'вода': 0x3b82f6, 'кислород': 0xef4444, 'водород': 0x94a3b8, 'азот': 0x22c55e, 'CO2': 0x64748b,
    'гелий': 0xf59e0b, 'аргон': 0xa855f7, 'железо': 0x78716c, 'медь': 0xb45309, 'алюминий': 0xcbd5e1, 'свинец': 0x475569
  };

  var MAXS = 60;

  function sup(n) {
    var map = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(n).split('').map(function (ch) { return map[ch] || ch; }).join('');
  }
  function sci(v, d) {
    if (!isFinite(v) || v === 0) return '0';
    var e = Math.floor(Math.log(Math.abs(v)) / Math.LN10);
    return fmt(v / Math.pow(10, e), d) + '·10' + sup(e);
  }

  function drawN(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 5, xStep: 1, yMin: 0, yMax: 35, xLabel: 'ν, моль', yLabel: 'N, ×10²³' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 5, function (x) { return x * 6.02; }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.nu), g.yOf(state.nu * 6.02), 'ν', c.accent);
  }

  function visibleCount() { return P.clamp(Math.round(state.nu * 10) + 6, 6, MAXS); }

  function particleRadius() {
    var m0 = (Mtab[state.sub] || 0.018) / NA;
    return P.clamp(0.10 + Math.cbrt(m0 / 3.32e-27) * 0.055, 0.08, 0.42);
  }

  function update() {
    var o = $('nuOut'); if (o) o.textContent = fmt(state.nu, 2) + ' моль';
    var M = Mtab[state.sub] || 0.018;
    var N = state.nu * NA;
    var m0 = M / NA;
    var f1 = $('f1'); if (f1) f1.textContent = 'N = ' + sci(N, 3);
    var f2 = $('f2'); if (f2) f2.textContent = 'm₀ = ' + sci(m0, 3) + ' кг';
    state.animT = 0;
    updateScene();
    if (graphN) graphN.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.6, 0] });
    if (!lab) return;
    parts.spheres = [];
    for (var i = 0; i < MAXS; i++) {
      var x = (i % 5 - 2) * 0.9;
      var y = (Math.floor(i / 5) % 4) * 0.9 + 0.6;
      var z = (Math.floor(i / 20) - 1) * 0.9;
      var sp = lab.addSphere({ radius: 0.2, color: 0x3b82f6, x: x, y: y, z: z });
      sp.userData.base = { x: x, y: y, z: z };
      parts.spheres.push(sp);
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (state.running) { state.animT += dt; animate(); P.animTime(state.animT, 'animTime'); }
    });
    applyScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    for (var i = 0; i < parts.spheres.length; i++) {
      var sp = parts.spheres[i];
      if (!sp.visible) continue;
      var b = sp.userData.base;
      sp.position.y = b.y + Math.sin(state.animT * 2 + i) * 0.06;
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var c = colTab[state.sub] || 0x3b82f6;
    var n = visibleCount();
    var sc = particleRadius() / 0.2;
    for (var i = 0; i < parts.spheres.length; i++) {
      var sp = parts.spheres[i];
      sp.visible = i < n;
      if (sp.material) sp.material.color.setHex(c);
      sp.scale.setScalar(sc);
      sp.position.y = sp.userData.base.y;
    }
    P.setLabel(lab, parts.label, state.sub + ' · ' + fmt(state.nu, 1) + ' моль', 0, 4.4, 0, 0.3);
    animate();
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphN = P.makeGraph('graphN', drawN);
    P.range('nuRange', function (v) { state.nu = v; update(); });
    P.chosen('subSelect', function (v) { state.sub = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
