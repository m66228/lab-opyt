/* Физика 9 — §31 Импульс тела. p = m v; Δp = F Δt. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { m: 0.2, v: 5, F: 2, running: true, animT: 0, cycleT: 0 };
  var lab = null, parts = { b1: null, b2: null, arrow: null, label: {} };
  var graphPv = null, graphPt = null, M2 = 1.0, START = -4.2, COLLISION = 0.65;

  function p() { return state.m * state.v; }

  function velocitiesAfter() {
    var m1 = state.m, m2 = M2, u1 = state.v, u2 = 0;
    var v1 = (m1 - m2) / (m1 + m2) * u1;
    var v2 = 2 * m1 / (m1 + m2) * u1;
    return { v1: v1, v2: v2 };
  }

  function update() {
    var o = $('massOut'); if (o) o.textContent = fmt(state.m, 1) + ' кг';
    o = $('velOut'); if (o) o.textContent = fmt(state.v, 1) + ' м/с';
    o = $('forceOut'); if (o) o.textContent = fmt(state.F, 1) + ' Н';
    var va = velocitiesAfter();
    $('f1').textContent = 'p = ' + fmt(state.m, 1) + ' · ' + fmt(state.v, 1) + ' = ' + fmt(p(), 2) + ' кг·м/с';
    $('f2').textContent = 'Δp = ' + fmt(state.F, 1) + ' · 1 = ' + fmt(state.F, 1) + ' Н·с';
    $('f3').textContent = 'v₁′ = ' + fmt(va.v1, 2) + ' м/с';
    $('f4').textContent = 'v₂′ = ' + fmt(va.v2, 2) + ' м/с';
    state.animT = 0;
    updateScene();
    if (graphPv) graphPv.redraw();
    if (graphPt) graphPt.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.35, phi: 1.1, target: [0, 1.0, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 9.5, height: 0.08, depth: 1.8, color: 0x94a3b8, x: 0, y: 0.03, z: 0, opacity: 0.6 });
    parts.b1 = lab.addSphere({ radius: 0.35, color: 0x3b82f6, x: START, y: 0.42, z: 0, metalness: 0.2, roughness: 0.35 });
    parts.b2 = lab.addSphere({ radius: 0.35, color: 0xef4444, x: 1.0, y: 0.42, z: 0, metalness: 0.2, roughness: 0.35 });
    parts.arrow = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x10b981 });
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

  function setArrow(line, x0, y, x1) {
    if (!line || !lab) return;
    var dir = x1 >= x0 ? 1 : -1, len = Math.abs(x1 - x0), hx = Math.min(0.22, len);
    var pts = [
      new lab.THREE.Vector3(x0, y, 0), new lab.THREE.Vector3(x1, y, 0),
      new lab.THREE.Vector3(x1, y, 0), new lab.THREE.Vector3(x1 - dir * hx, y + 0.12, 0),
      new lab.THREE.Vector3(x1, y, 0), new lab.THREE.Vector3(x1 - dir * hx, y - 0.12, 0)
    ];
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var vVis = state.v * 0.18;
    var va = velocitiesAfter();
    var tHit = (COLLISION - START) / Math.max(vVis, 0.01);
    var t = state.animT % (tHit + 2.2);
    var x1, x2;
    if (t < tHit) {
      x1 = START + vVis * t;
      x2 = 1.0;
    } else {
      var tau = t - tHit;
      x1 = COLLISION + va.v1 * 0.18 * tau;
      x2 = 1.0 + va.v2 * 0.18 * tau;
    }
    parts.b1.position.x = x1;
    parts.b2.position.x = x2;
    setArrow(parts.arrow, x1, 0.85, x1 + state.v * 0.12);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'p = ' + fmt(p(), 2) + ' кг·м/с; после удара v₁′ = ' + fmt(velocitiesAfter().v1, 2) + ', v₂′ = ' + fmt(velocitiesAfter().v2, 2) + ' м/с', 0, 2.3, 0, 0.3);
    animate();
  }

  function drawPv(ctx, w, h, c) {
    var yMax = Math.max(1, Math.ceil(state.m * 10 * 1.15));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, xLabel: 'скорость v, м/с', yLabel: 'p, кг·м/с' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 10, state.m * 10, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.v), g.yOf(p()), 'v = ' + fmt(state.v, 1) + '; p = ' + fmt(p(), 2), c.accent);
    P.formula(ctx, g, 'p = m·v  (m = ' + fmt(state.m, 1) + ' кг)', c.accent);
  }

  function drawPt(ctx, w, h, c) {
    var p0 = p();
    var yMax = Math.max(1, Math.ceil((p0 + state.F * 5) * 1.15));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 5, xStep: 1, yMin: 0, yMax: yMax, xLabel: 'время t, с', yLabel: 'p, кг·м/с' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.curve(ctx, g, 0, 5, function (t) { return p0 + state.F * t; }, '#10b981', 2.5);
    P.point(ctx, g, g.xOf(1), g.yOf(p0 + state.F), 'Δt = 1 с; Δp = ' + fmt(state.F, 1), '#10b981');
    P.formula(ctx, g, 'p(t) = p₀ + F·t', '#10b981');
  }

  P.init(function () {
    graphPv = P.makeGraph('graphPv', drawPv);
    graphPt = P.makeGraph('graphPt', drawPt);
    buildScene();
    P.range('massRange', function (v) { state.m = v; update(); });
    P.range('velRange', function (v) { state.v = v; update(); });
    P.range('forceRange', function (v) { state.F = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
