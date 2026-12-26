/* Физика 10 — Правило Ленца. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { v: 1.0, running: true, animT: 0 };
  var lab = null, parts = { label: {}, coil: [], ready: false };
  var graphI = null;

  function inducedCurrent() { return 0.6 * state.v; }

  function drawI(ctx, w, h, c) {
    var yMax = Math.max(0.01, 0.6 * 5) * 1.05;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 5, xStep: 1, yMin: 0, yMax: yMax, xLabel: 'v, м/с', yLabel: 'I, у.е.' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 5, function (x) { return 0.6 * x; }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.v), g.yOf(inducedCurrent()), 'v = ' + fmt(state.v, 1) + ' м/с', c.accent);
    P.formula(ctx, g, 'I ∝ v (ток противодействия)', c.strong);
  }

  function update() {
    var o;
    o = $('vOut'); if (o) o.textContent = fmt(state.v, 2) + ' м/с';
    var f = $('f1');
    if (f) f.textContent = 'I ∝ v = 0,6·' + fmt(state.v, 2) + ' = ' + fmt(inducedCurrent(), 2) + ' А (ток препятствует изменению потока)';
    state.animT = 0;
    if (graphI) graphI.redraw();
    updateScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.6, phi: 1.05, target: [0, 1.2, 0] });
    if (!lab) return;
    // Катушка: витки вдоль оси X
    var i;
    for (i = 0; i < 6; i++) {
      parts.coil.push(lab.addTorus({ radius: 0.9, tube: 0.07, color: 0x64748b, x: (i - 2.5) * 0.32, y: 1.2, z: 0, ry: Math.PI / 2, emissive: 0x1d4ed8 }));
    }
    // Магнит (стержень вдоль оси X)
    parts.magnet = lab.addCylinder({ radiusTop: 0.22, radiusBottom: 0.22, height: 0.9, color: 0xef4444, x: -2.0, y: 1.2, z: 0, rz: Math.PI / 2 });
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
    var x = 2.0 * Math.sin(state.animT * state.v * 0.6);
    parts.magnet.position.x = x;
    var prox = Math.max(0, 1 - Math.abs(x) / 2.0);
    var glow = P.clamp(inducedCurrent() / 3, 0, 1) * prox;
    for (var i = 0; i < parts.coil.length; i++) {
      parts.coil[i].material.emissiveIntensity = 0.15 + 1.6 * glow;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'Индукционный ток I ≈ ' + fmt(inducedCurrent(), 2) + ' А', 0, 2.7, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphI = P.makeGraph('graphI', drawI);
    P.range('vRange', function (v) { state.v = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
