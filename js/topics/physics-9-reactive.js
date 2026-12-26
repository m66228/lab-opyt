/* Физика 9 — §32 Реактивное движение. m1 v1 = m2 v2. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { M: 100, u: 50, frac: 0.2, running: true, animT: 0, cycleT: 0 };
  var lab = null, parts = { rocket: null, exhaust: [], label: {} };
  var graph = null, T = 4.0, START = -4.0;

  function ejectedMass() { return state.M * state.frac; }
  function remainingMass() { return state.M - ejectedMass(); }
  function finalSpeed() { var m2 = ejectedMass(), m1 = remainingMass(); return m2 * state.u / Math.max(m1, 1); }

  function speedAt(tau) {
    var frac = state.frac * (tau / T);
    var m2 = state.M * frac;
    var m1 = state.M - m2;
    return m2 * state.u / Math.max(m1, 1);
  }

  function update() {
    var o = $('massOut'); if (o) o.textContent = fmt(state.M, 0) + ' кг';
    o = $('exhaustOut'); if (o) o.textContent = fmt(state.u, 0) + ' м/с';
    o = $('fractionOut'); if (o) o.textContent = fmt(state.frac, 2);
    var m2 = ejectedMass(), m1 = remainingMass(), v = finalSpeed();
    $('f1').textContent = 'm₂ = ' + fmt(m2, 1) + ' кг';
    $('f2').textContent = 'm₂·u = ' + fmt(m2, 1) + ' · ' + fmt(state.u, 0) + ' = ' + fmt(m2 * state.u, 0) + ' кг·м/с';
    $('f3').textContent = 'v = ' + fmt(m2 * state.u, 0) + ' / ' + fmt(m1, 1) + ' = ' + fmt(v, 2) + ' м/с';
    $('f4').textContent = 'm₁v₁ = m₂v₂  →  ' + fmt(m1, 1) + ' · ' + fmt(v, 2) + ' = ' + fmt(m2, 1) + ' · ' + fmt(state.u, 0);
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.38, phi: 1.12, target: [0, 1.2, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 10, height: 0.08, depth: 1.8, color: 0x94a3b8, x: 0, y: 0.03, z: 0, opacity: 0.6 });
    parts.rocket = lab.addCone({ radius: 0.45, height: 1.5, color: 0x4f46e5, x: START, y: 0.8, z: 0, ry: -Math.PI / 2, metalness: 0.25, roughness: 0.4 });
    lab.addBox({ width: 0.7, height: 0.5, depth: 0.5, color: 0x3730a3, x: START - 0.35, y: 0.8, z: 0 });
    for (var i = 0; i < 10; i++) {
      var s = lab.addSphere({ radius: 0.1, color: 0x94a3b8, x: START - 1.2, y: 0.8, z: 0, opacity: 0.75 });
      parts.exhaust.push({ mesh: s, ph: i / 10 });
    }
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

  function animate() {
    if (!lab || !parts.ready) return;
    var tau = state.animT % T;
    var frac = state.frac * (tau / T);
    var m2 = state.M * frac;
    var m1 = state.M - m2;
    var v = m2 * state.u / Math.max(m1, 1);
    var xVis = v * 0.18;
    var x = START + 0.5 * (v * 0.18 / T) * tau * tau * 0.8;
    parts.rocket.position.x = x;
    var uVis = state.u * 0.03;
    for (var i = 0; i < parts.exhaust.length; i++) {
      var e = parts.exhaust[i];
      var ph = (tau * 1.4 + e.ph * 0.9) % 1.6;
      e.mesh.position.x = x - 0.9 - ph * uVis;
      e.mesh.position.y = 0.8 + (e.ph - 0.5) * 0.35;
      e.mesh.scale.setScalar(Math.max(0.3, 1 - ph / 1.6));
    }
    P.setLabel(lab, parts.label, 'M = ' + fmt(state.M, 0) + ' кг; u = ' + fmt(state.u, 0) + ' м/с; v = ' + fmt(v, 2) + ' м/с', 0, 2.5, 0, 0.3);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(1, Math.ceil(finalSpeed() * 1.25));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: T, xStep: 1, yMin: 0, yMax: yMax, xLabel: 'время t, с', yLabel: 'v, м/с' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.curve(ctx, g, 0, T, speedAt, c.accent, 2.5);
    var tau = state.animT % T;
    P.point(ctx, g, g.xOf(tau), g.yOf(speedAt(tau)), 't = ' + fmt(tau, 1) + '; v = ' + fmt(speedAt(tau), 2), c.accent);
    P.formula(ctx, g, 'm₁v₁ = m₂v₂', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('massRange', function (v) { state.M = v; update(); });
    P.range('exhaustRange', function (v) { state.u = v; update(); });
    P.range('fractionRange', function (v) { state.frac = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
