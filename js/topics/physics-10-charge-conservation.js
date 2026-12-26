/* Физика 10 — Электрический заряд. Закон сохранения. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { q: 3, n: 2, running: true, animT: 0 };
  var lab = null, parts = { label: {}, balls: [], ready: false };
  var graphQ = null;

  function qAfter() { return state.q / state.n; }

  function drawQ(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 2, xMax: 6, xStep: 1, yMin: -5, yMax: 5, xLabel: 'n, шт', yLabel: 'q/n, мкКл' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 2, 6, function (n) { return state.q / n; }, c.accent, 2.5);
    P.formula(ctx, g, 'q/n при q = ' + fmt(state.q, 1) + ' мкКл', c.strong);
    P.point(ctx, g, g.xOf(state.n), g.yOf(qAfter()), 'n=' + fmt(state.n, 0), c.accent);
  }

  function update() {
    if ($('qOut')) $('qOut').textContent = fmt(state.q, 2) + ' мкКл';
    if ($('nOut')) $('nOut').textContent = fmt(state.n, 0) + ' шт';
    if ($('f1')) $('f1').textContent = 'q_после = q/n = ' + fmt(state.q, 1) + '/' + fmt(state.n, 0) + ' = ' + fmt(qAfter(), 3) + ' мкКл';
    state.animT = 0;
    updateScene();
    if (graphQ) graphQ.redraw();
  }

  function ballColor() { return state.q >= 0 ? 0xef4444 : 0x3b82f6; }
  function ballX(i) { return (i - (state.n - 1) / 2) * 1.1; }

  function syncBalls() {
    while (parts.balls.length < state.n) {
      parts.balls.push(lab.addSphere({ radius: 0.25, color: ballColor(), x: ballX(parts.balls.length), y: 0.5, z: 0 }));
    }
    while (parts.balls.length > state.n) lab.remove(parts.balls.pop());
    var sc = 0.7 + Math.abs(state.q) * 0.12;
    for (var i = 0; i < parts.balls.length; i++) {
      parts.balls[i].position.x = ballX(i);
      parts.balls[i].material.color.setHex(ballColor());
      parts.balls[i].scale.setScalar(sc);
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.balls = [];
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
    for (var i = 0; i < parts.balls.length; i++) {
      parts.balls[i].position.y = 0.5 + Math.sin(state.animT * 2 + i) * 0.08;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    syncBalls();
    P.setLabel(lab, parts.label, 'q/n = ' + fmt(qAfter(), 2) + ' мкКл', 0, 2.2, 0, 0.3);
    animate();
  }

  P.init(function () {
    graphQ = P.makeGraph('graphQ', drawQ);
    P.range('qRange', function (v) { state.q = v; update(); });
    P.range('nRange', function (v) { state.n = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
