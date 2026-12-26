/* Физика 9 — §34–35 Энергия. E_k = m v²/2; E_p = m g h. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt, G = 9.8;
  var state = { m: 1, v: 4, h: 2, running: true, animT: 0, cycleT: 0 };
  var lab = null, parts = { ball: null, weight: null, cable: null, label: {} };
  var graphK = null, graphP = null, T = 3.0;

  function ek() { return 0.5 * state.m * state.v * state.v; }
  function ep() { return state.m * G * state.h; }

  function update() {
    var o = $('massOut'); if (o) o.textContent = fmt(state.m, 1) + ' кг';
    o = $('velOut'); if (o) o.textContent = fmt(state.v, 1) + ' м/с';
    o = $('heightOut'); if (o) o.textContent = fmt(state.h, 1) + ' м';
    var K = ek(), Pp = ep();
    $('f1').textContent = 'E_k = ' + fmt(state.m, 1) + ' · ' + fmt(state.v, 1) + '² / 2 = ' + fmt(K, 1) + ' Дж';
    $('f2').textContent = 'E_p = ' + fmt(state.m, 1) + ' · 9,8 · ' + fmt(state.h, 1) + ' = ' + fmt(Pp, 1) + ' Дж';
    $('f3').textContent = 'v = √(2 · ' + fmt(K, 1) + ' / ' + fmt(state.m, 1) + ') = ' + fmt(Math.sqrt(2 * K / Math.max(state.m, 0.1)), 1) + ' м/с';
    $('f4').textContent = 'h = ' + fmt(Pp, 1) + ' / (' + fmt(state.m, 1) + ' · 9,8) = ' + fmt(Pp / (state.m * G), 1) + ' м';
    state.animT = 0;
    updateScene();
    if (graphK) graphK.redraw();
    if (graphP) graphP.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.4, phi: 1.14, target: [0, 2.4, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 9, height: 0.1, depth: 2.0, color: 0x94a3b8, x: 0, y: 0.05, z: 0, opacity: 0.6 });
    parts.ball = lab.addSphere({ radius: 0.35, color: 0x3b82f6, x: -3.5, y: 0.45, z: 0, metalness: 0.2, roughness: 0.35 });
    lab.addBox({ width: 0.35, height: 5.0, depth: 0.35, color: 0x64748b, x: 2.6, y: 2.5, z: 0, metalness: 0.3 });
    lab.addBox({ width: 1.4, height: 0.2, depth: 0.35, color: 0x64748b, x: 1.9, y: 5.0, z: 0, metalness: 0.3 });
    parts.cable = lab.addLine([[0, 0, 0], [0, 1, 0]], { color: 0x475569 });
    parts.weight = lab.addBox({ width: 0.8, height: 0.8, depth: 0.8, color: 0xf59e0b, x: 1.9, y: 0.5, z: 0, metalness: 0.15, roughness: 0.4 });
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
    var x = -3.5 + 7.0 * (tau / T);
    parts.ball.position.x = x;
    var yLoad = 0.4 + state.h * 0.55;
    parts.weight.position.x = 1.9;
    parts.weight.position.y = yLoad;
    setLine(parts.cable, [[1.9, 5.0, 0], [1.9, yLoad + 0.4, 0]]);
    P.setLabel(lab, parts.label, 'E_k = ' + fmt(ek(), 1) + ' Дж; E_p = ' + fmt(ep(), 1) + ' Дж', 0, 4.3, 0, 0.3);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
  }

  function drawK(ctx, w, h, c) {
    var yMax = Math.max(1, Math.ceil(0.5 * state.m * 100 * 1.15));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, xLabel: 'скорость v, м/с', yLabel: 'E_k, Дж' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.curve(ctx, g, 0, 10, function (v) { return 0.5 * state.m * v * v; }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.v), g.yOf(ek()), 'v = ' + fmt(state.v, 1) + '; E_k = ' + fmt(ek(), 1), c.accent);
    P.formula(ctx, g, 'E_k = m v² / 2', c.accent);
  }

  function drawP(ctx, w, h, c) {
    var yMax = Math.max(1, Math.ceil(state.m * G * 5 * 1.15));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 5, xStep: 1, yMin: 0, yMax: yMax, xLabel: 'высота h, м', yLabel: 'E_p, Дж' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 5, state.m * G * 5, '#10b981', 2.5);
    P.point(ctx, g, g.xOf(state.h), g.yOf(ep()), 'h = ' + fmt(state.h, 1) + '; E_p = ' + fmt(ep(), 1), '#10b981');
    P.formula(ctx, g, 'E_p = m g h', '#10b981');
  }

  P.init(function () {
    graphK = P.makeGraph('graphK', drawK);
    graphP = P.makeGraph('graphP', drawP);
    buildScene();
    P.range('massRange', function (v) { state.m = v; update(); });
    P.range('velRange', function (v) { state.v = v; update(); });
    P.range('heightRange', function (v) { state.h = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
