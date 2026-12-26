/* Физика 10 — Сила Ампера. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { b: 0.5, i: 2, l: 0.1, a: 90, running: true, animT: 0 };
  var lab = null, parts = { label: {}, field: [], ready: false };
  var graphF = null;

  function force() { return state.b * state.i * state.l * Math.sin(state.a * Math.PI / 180); }

  function drawF(ctx, w, h, c) {
    var yMax = Math.max(0.01, state.b * state.i * state.l) * 1.05;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 180, xStep: 30, yMin: 0, yMax: yMax, xLabel: 'α, °', yLabel: 'F, Н' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 180, function (a) { return state.b * state.i * state.l * Math.sin(a * Math.PI / 180); }, c.accent, 2.5, 160);
    P.point(ctx, g, g.xOf(state.a), g.yOf(force()), 'α = ' + fmt(state.a, 0) + '°', c.accent);
  }

  function update() {
    var o;
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 2) + ' Тл';
    o = $('iOut'); if (o) o.textContent = fmt(state.i, 2) + ' А';
    o = $('lOut'); if (o) o.textContent = fmt(state.l, 2) + ' м';
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 0) + ' °';
    var f = $('f1');
    if (f) f.textContent = 'F = B·I·L·sinα = ' + fmt(state.b, 2) + '·' + fmt(state.i, 2) + '·' + fmt(state.l, 2) + '·sin' + fmt(state.a, 0) + '° = ' + fmt(force(), 3) + ' Н';
    state.animT = 0;
    updateScene();
    if (graphF) graphF.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 1.2, 0] });
    if (!lab) return;
    parts.wire = lab.addCylinder({ radius: 0.06, height: 1.6, color: 0xb45309, x: 0, y: 1.2, z: 0 });
    var ys = [0.6, 1.2, 1.8], zs = [-0.9, 0.9], a, b;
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
    var arad = state.a * Math.PI / 180;
    parts.wire.rotation.z = Math.PI / 2 - arad + 0.04 * P.clamp(state.b * state.i * state.l, 0, 1) * Math.sin(state.animT * 6);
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
    P.setLabel(lab, parts.label, 'F = ' + fmt(F, 3) + ' Н, α = ' + fmt(state.a, 0) + '°', 0, 2.7, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphF = P.makeGraph('graphF', drawF);
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('iRange', function (v) { state.i = v; update(); });
    P.range('lRange', function (v) { state.l = v; update(); });
    P.range('aRange', function (v) { state.a = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
