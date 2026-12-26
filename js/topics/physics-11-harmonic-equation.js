/* Физика 11 — Уравнение гармонических колебаний. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 0.1, b: 2.0, c: 0.0, mode: 'синус', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function omega() { return 2 * Math.PI / Math.max(0.1, state.b); }
  function useCos() { return state.mode === 'косинус'; }
  function xAt(t) {
    var arg = omega() * t + state.c;
    return state.a * (useCos() ? Math.cos(arg) : Math.sin(arg));
  }
  function ampScene() { return 0.3 + 1.7 * P.clamp(state.a, 0.1, 10) / 10; }

  function drawGraph(ctx, w, h, c) {
    var T = Math.max(0.1, state.b), A = Math.max(0.1, state.a);
    var tMax = T * 3, yM = A * 1.15;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tMax, yMin: -yM, yMax: yM,
      xStep: P.niceStep(tMax / 4), yStep: P.niceStep(2 * yM / 4),
      xLabel: 't, с', yLabel: 'x, м',
      xFmt: function (v) { return fmt(v, 1); }, yFmt: function (v) { return fmt(v, 2); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, tMax, xAt, c.accent, 2.5, 170);
    var t0 = xAt(0), x0 = 0;
    P.seg(ctx, g, 0, x0, 0, t0, c.line, 1.2);
    var tm = state.animT % tMax;
    P.point(ctx, g, g.xOf(tm), g.yOf(xAt(tm)), 'x=' + fmt(xAt(tm), 2) + ' м', c.accent);
    P.formula(ctx, g, 'x(t) = A·' + (useCos() ? 'cos' : 'sin') + '(2πt/T + φ₀)', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 2) + ' м';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 2) + ' с';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 2) + ' рад';
    var w = omega();
    if ($('result')) $('result').textContent =
      'x(t) = ' + fmt(state.a, 2) + '·' + (useCos() ? 'cos' : 'sin') + '(' + fmt(w, 2) + '·t + ' +
      fmt(state.c, 2) + ') м; x(0) = ' + fmt(xAt(0), 2) + ' м';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.05, target: [0, 3.0, 0] });
    if (!lab) return;
    parts.support = lab.addBox({ width: 3, height: 0.25, depth: 1.4, color: 0x94a3b8, x: 0, y: 5, z: 0 });
    parts.spring = lab.addCylinder({ radius: 0.12, height: 2.4, color: 0x22c55e, x: 0, y: 3.8, z: 0 });
    parts.bob = lab.addBox({ width: 1.1, height: 1.1, depth: 1.1, color: 0x0ea5e9, x: 0, y: 2.6, z: 0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      P.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var disp = ampScene() * xAt(state.animT) / Math.max(0.1, state.a);
    var len = P.clamp(2.4 - disp, 0.5, 4.6);
    parts.spring.scale.y = len / 2.4;
    parts.spring.position.y = 5 - len / 2;
    parts.bob.position.y = 5 - len;
    parts.bob.rotation.y += 0.012;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.bob.material.color.setHex(useCos() ? 0xf59e0b : 0x0ea5e9);
    P.setLabel(lab, parts.label,
      state.mode + ': A=' + fmt(state.a, 2) + ' м, T=' + fmt(state.b, 2) + ' с, φ₀=' + fmt(state.c, 2),
      0, 5.7, 0, 0.3);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
