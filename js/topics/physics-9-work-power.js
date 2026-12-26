/* Физика 9 — §33 Работа и мощность. A = F s; N = A/t. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { F: 10, s: 4, t: 2, running: true, animT: 0, cycleT: 0 };
  var lab = null, parts = { post: null, arm: null, cable: null, load: null, label: {} };
  var graphA = null, graphN = null, T = 3.0, MAX_H = 8;

  function work() { return state.F * state.s; }
  function power() { return work() / Math.max(state.t, 0.1); }

  function update() {
    var o = $('forceOut'); if (o) o.textContent = fmt(state.F, 0) + ' Н';
    o = $('distOut'); if (o) o.textContent = fmt(state.s, 1) + ' м';
    o = $('timeOut'); if (o) o.textContent = fmt(state.t, 1) + ' с';
    var A = work(), N = power();
    $('f1').textContent = 'A = ' + fmt(state.F, 0) + ' · ' + fmt(state.s, 1) + ' = ' + fmt(A, 1) + ' Дж';
    $('f2').textContent = 'N = ' + fmt(A, 1) + ' / ' + fmt(state.t, 1) + ' = ' + fmt(N, 1) + ' Вт';
    $('f3').textContent = 's = ' + fmt(A, 1) + ' / ' + fmt(state.F, 0) + ' = ' + fmt(A / Math.max(state.F, 0.1), 1) + ' м';
    $('f4').textContent = 't = ' + fmt(A, 1) + ' / ' + fmt(N, 1) + ' = ' + fmt(A / Math.max(N, 0.1), 1) + ' с';
    state.animT = 0;
    updateScene();
    if (graphA) graphA.redraw();
    if (graphN) graphN.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.42, phi: 1.15, target: [0, 2.5, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 6, height: 0.12, depth: 2.2, color: 0x94a3b8, x: 0, y: 0.06, z: 0, opacity: 0.6 });
    lab.addBox({ width: 0.35, height: 5.2, depth: 0.35, color: 0x64748b, x: -2.2, y: 2.6, z: 0, metalness: 0.3 });
    lab.addBox({ width: 3.0, height: 0.22, depth: 0.35, color: 0x64748b, x: -0.7, y: 5.2, z: 0, metalness: 0.3 });
    parts.cable = lab.addLine([[0, 0, 0], [0, 1, 0]], { color: 0x475569 });
    parts.load = lab.addBox({ width: 0.9, height: 0.9, depth: 0.9, color: 0xf59e0b, x: -0.7, y: 0.5, z: 0, metalness: 0.15, roughness: 0.4 });
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT);
      animate();
    });
  }

  function setLine(line, pts) {
    if (!line || !lab) return;
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var tau = state.animT % T;
    var h = (state.s / MAX_H) * (0.5 * tau * tau / (0.5 * T * T));
    if (h > state.s / MAX_H) h = state.s / MAX_H;
    var yLoad = 0.45 + h * MAX_H;
    var xArm = -0.7;
    parts.load.position.x = xArm;
    parts.load.position.y = yLoad;
    setLine(parts.cable, [[xArm, 5.2, 0], [xArm, yLoad + 0.45, 0]]);
    P.setLabel(lab, parts.label, 'F = ' + fmt(state.F, 0) + ' Н; s = ' + fmt(state.s, 1) + ' м; A = ' + fmt(work(), 1) + ' Дж', xArm, yLoad + 1.35, 0, 0.3);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
  }

  function drawA(ctx, w, h, c) {
    var yMax = Math.max(1, Math.ceil(state.F * 8 * 1.15));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 8, xStep: 2, yMin: 0, yMax: yMax, xLabel: 'путь s, м', yLabel: 'A, Дж' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 8, state.F * 8, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.s), g.yOf(work()), 's = ' + fmt(state.s, 1) + '; A = ' + fmt(work(), 1), c.accent);
    P.formula(ctx, g, 'A = F·s  (F = ' + fmt(state.F, 0) + ' Н)', c.accent);
  }

  function drawN(ctx, w, h, c) {
    var A = work();
    var yMax = Math.max(1, Math.ceil((A / 0.5) * 1.15));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0.5, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, xLabel: 'время t, с', yLabel: 'N, Вт' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.curve(ctx, g, 0.5, 10, function (t) { return A / t; }, '#10b981', 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(power()), 't = ' + fmt(state.t, 1) + '; N = ' + fmt(power(), 1), '#10b981');
    P.formula(ctx, g, 'N = A/t', '#10b981');
  }

  P.init(function () {
    graphA = P.makeGraph('graphA', drawA);
    graphN = P.makeGraph('graphN', drawN);
    buildScene();
    P.range('forceRange', function (v) { state.F = v; update(); });
    P.range('distRange', function (v) { state.s = v; update(); });
    P.range('timeRange', function (v) { state.t = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
