/* Физика 10 — Действие магнитного поля на проводник. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { i: 2, b: 0.5, running: true, animT: 0 };
  var lab = null, parts = { label: {}, field: [], ready: false };
  var graphF = null;
  var L = 0.1; // длина проводника, м (α = 90°)

  function force() { return state.b * state.i * L; }

  function drawF(ctx, w, h, c) {
    var yMax = Math.max(0.01, state.b * 10 * L) * 1.05;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, xLabel: 'I, А', yLabel: 'F, Н' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 10, function (I) { return state.b * I * L; }, c.accent, 2.5, 120);
    P.point(ctx, g, g.xOf(state.i), g.yOf(force()), 'I = ' + fmt(state.i, 1) + ' А', c.accent);
    P.formula(ctx, g, 'F = B·I·L,  L = ' + fmt(L, 2) + ' м', c.strong);
  }

  function update() {
    var o;
    o = $('iOut'); if (o) o.textContent = fmt(state.i, 1) + ' А';
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 2) + ' Тл';
    var f = $('f1');
    if (f) f.textContent = 'F = B·I·L = ' + fmt(state.b, 2) + '·' + fmt(state.i, 1) + '·' + fmt(L, 2) + ' = ' + fmt(force(), 3) + ' Н';
    if (graphF) graphF.redraw();
    updateScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.0, target: [0, 1.2, 0] });
    if (!lab) return;
    parts.wire = lab.addCylinder({ radius: 0.07, height: 2.4, color: 0xb45309, x: 0, y: 1.2, z: 0 });
    var ys = [0.5, 1.0, 1.5, 2.0], zs = [-0.8, 0.8], a, b;
    for (a = 0; a < ys.length; a++) {
      for (b = 0; b < zs.length; b++) {
        parts.field.push(lab.addLine([[-3, ys[a], zs[b]], [3, ys[a], zs[b]]], { color: 0x38bdf8, opacity: 0.6 }));
      }
    }
    parts.forceShaft = lab.addCylinder({ radius: 0.05, height: 1, color: 0xef4444, x: 0, y: 1.2, z: 0, rx: Math.PI / 2 });
    parts.forceHead = lab.addCone({ radius: 0.12, height: 0.28, color: 0xef4444, x: 0, y: 1.2, z: 0, rx: Math.PI / 2 });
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
    parts.wire.rotation.x = 0.25 * P.clamp(force(), 0, 1) * Math.sin(state.animT * 4);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var F = force();
    var len = 0.3 + P.clamp(F, 0, 1) * 2.0;
    parts.forceShaft.scale.y = len;
    parts.forceShaft.position.z = len / 2;
    parts.forceHead.position.z = len + 0.14;
    var i;
    for (i = 0; i < parts.field.length; i++) parts.field[i].material.opacity = 0.12 + 0.7 * P.clamp(state.b, 0, 1);
    P.setLabel(lab, parts.label, 'F = ' + fmt(F, 3) + ' Н (B = ' + fmt(state.b, 2) + ' Тл)', 0, 2.7, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphF = P.makeGraph('graphF', drawF);
    P.range('iRange', function (v) { state.i = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
