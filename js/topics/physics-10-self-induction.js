/* Физика 10 — Самоиндукция. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { l: 0.5, di: 10, running: true, animT: 0 };
  var lab = null, parts = { label: {}, coil: [], ready: false };
  var graphE = null;

  function emf() { return -state.l * state.di; }

  function drawE(ctx, w, h, c) {
    var yMax = Math.max(1, state.l * 20) * 1.05;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 20, xStep: 5, yMin: -yMax, yMax: 0, xLabel: 'ΔI/Δt, А/с', yLabel: 'ε, В' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 20, function (x) { return -state.l * x; }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.di), g.yOf(-state.l * state.di), 'ΔI/Δt', c.accent);
    P.formula(ctx, g, 'ε = −L·ΔI/Δt', c.strong);
  }

  function update() {
    var o;
    o = $('lOut'); if (o) o.textContent = fmt(state.l, 2) + ' Гн';
    o = $('diOut'); if (o) o.textContent = fmt(state.di, 2) + ' А/с';
    var f = $('f1');
    if (f) f.textContent = 'ε = −L·ΔI/Δt = −' + fmt(state.l, 2) + '·' + fmt(state.di, 2) + ' = ' + fmt(emf(), 2) + ' В';
    state.animT = 0;
    if (graphE) graphE.redraw();
    updateScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.6, phi: 1.0, target: [0, 1.2, 0] });
    if (!lab) return;
    // Катушка: витки вдоль оси X
    var i;
    for (i = 0; i < 8; i++) {
      parts.coil.push(lab.addTorus({ radius: 0.85, tube: 0.06, color: 0xb45309, x: (i - 3.5) * 0.26, y: 1.2, z: 0, ry: Math.PI / 2, emissive: 0xf59e0b }));
    }
    // Сердечник
    parts.core = lab.addCylinder({ radiusTop: 0.16, radiusBottom: 0.16, height: 2.2, color: 0x94a3b8, x: 0, y: 1.2, z: 0, rz: Math.PI / 2, emissive: 0x64748b });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate();
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var mag = P.clamp(Math.abs(state.l * state.di) / 40, 0, 1);
    var pulse = 0.5 + 0.5 * Math.sin(state.animT * 6);
    var i;
    for (i = 0; i < parts.coil.length; i++) {
      parts.coil[i].material.emissiveIntensity = 0.1 + 2.2 * mag * pulse;
    }
    if (parts.core && parts.core.material) parts.core.material.emissiveIntensity = 0.1 + 1.2 * mag * pulse;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'ε = ' + fmt(emf(), 2) + ' В', 0, 2.7, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphE = P.makeGraph('graphE', drawE);
    P.range('lRange', function (v) { state.l = v; update(); });
    P.range('diRange', function (v) { state.di = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
