/* Физика 9 — §11–12 Ускорение. v = v₀ + a·t; s = v₀t + at²/2. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var TMAX = 10, state = { v0: 1, a: 2, t: 5, running: true, animT: 0 };
  var lab = null, parts = { ball: null, label: {}, rampY0: 5.05, rampY1: 0.65 };
  var graph = null, CYCLE = 6;

  function vel(t) { return state.v0 + state.a * t; }
  function dist(t) { return state.v0 * t + state.a * t * t / 2; }

  function update() {
    var o = $('v0Out'); if (o) o.textContent = fmt(state.v0, 1) + ' м/с';
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 1) + ' м/с²';
    o = $('tOut'); if (o) o.textContent = fmt(state.t, 1) + ' с';
    var v = vel(state.t), s = dist(state.t);
    $('f1').textContent = 'a = (' + fmt(v, 2) + ' − ' + fmt(state.v0, 1) + ') / ' + fmt(state.t, 1) + ' = ' + fmt(state.a, 1) + ' м/с²';
    $('f2').textContent = 'v = ' + fmt(state.v0, 1) + ' + ' + fmt(state.a, 1) + ' · ' + fmt(state.t, 1) + ' = ' + fmt(v, 2) + ' м/с';
    $('f3').textContent = 's = ' + fmt(state.v0, 1) + '·' + fmt(state.t, 1) + ' + ' + fmt(state.a, 1) + '·' + fmt(state.t, 1) + '²/2 = ' + fmt(s, 2) + ' м';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.42, phi: 1.14, target: [0, 2.4, 0], fov: 45 });
    if (!lab) return;
    var ang = Math.atan2(4.4, 8.6); // угол наклона доски
    lab.addBox({ width: 9.9, height: 0.18, depth: 2.1, color: 0x94a3b8, x: 0, y: 2.8, z: 0, rz: -ang, metalness: 0.25, roughness: 0.55 });
    lab.addBox({ width: 0.35, height: 0.65, depth: 1.9, color: 0x64748b, x: 3.9, y: 0.33, z: 0 });
    lab.addBox({ width: 0.35, height: 5.0, depth: 1.9, color: 0x64748b, x: -4.3, y: 2.5, z: 0 });
    lab.addBox({ width: 1.4, height: 0.14, depth: 2.0, color: 0x475569, x: -4.3, y: 5.08, z: 0 });
    lab.addBox({ width: 0.1, height: 0.3, depth: 2.1, color: 0xf59e0b, x: 4.55, y: 0.68, z: 0 });
    parts.ball = lab.addSphere({ radius: 0.32, color: 0xef4444, x: -4.2, y: 5.3, z: 0, roughness: 0.35, metalness: 0.15 });
    lab.addLabel('Старт', { x: -4.2, y: 6.1, z: 0, height: 0.25 });
    lab.addLabel('Финиш', { x: 4.5, y: 1.45, z: 0, height: 0.25 });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      if (state.animT >= CYCLE) state.animT = 0;
      P.animTime(state.animT);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var sEnd = dist(CYCLE);
    var q = sEnd > 0 ? P.clamp(dist(state.animT) / sEnd, 0, 1) : 0;
    parts.ball.position.x = -4.2 + 8.4 * q;
    parts.ball.position.y = 5.28 - 4.36 * q;
    parts.ball.rotation.z = -q * 14;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'v₀ = ' + fmt(state.v0, 1) + ' м/с; a = ' + fmt(state.a, 1) + ' м/с²; v(' + fmt(state.t, 1) + ' с) = ' + fmt(vel(state.t), 2) + ' м/с', 0, 6.2, 0, 0.3);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(5, Math.ceil((state.v0 + state.a * TMAX) * 1.12 / 5) * 5);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: TMAX, xStep: 2, yMin: 0, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'v, м/с'
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, state.v0, TMAX, vel(TMAX), c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(vel(state.t)), 'v = ' + fmt(vel(state.t), 2) + ' м/с', c.accent);
    P.formula(ctx, g, 'v = v₀ + a·t', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('v0Range', function (v) { state.v0 = v; state.animT = 0; update(); });
    P.range('aRange', function (v) { state.a = v; state.animT = 0; update(); });
    P.range('tRange', function (v) { state.t = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
