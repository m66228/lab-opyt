/* Физика 8 — §24 Последовательное соединение. R = R₁+R₂, I = U/R. График I(R₂). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { r1: 4, r2: 6, U: 12, running: true };
  var lab = null, parts = { dots: [], loop: null, r1: null, r2: null, label: {} };
  var graph = null;

  function totalR(r2) { return state.r1 + (r2 != null ? r2 : state.r2); }
  function currentAt(r2) { return state.U / totalR(r2); }
  function current() { return currentAt(state.r2); }

  function update() {
    var o = P8.$('r1Out'); if (o) o.textContent = P8.fmt(state.r1, 0) + ' Ом';
    o = P8.$('r2Out'); if (o) o.textContent = P8.fmt(state.r2, 0) + ' Ом';
    o = P8.$('uOut'); if (o) o.textContent = P8.fmt(state.U, 0) + ' В';
    var R = totalR(), I = current(), U1 = I * state.r1, U2 = I * state.r2;
    P8.$('f1').textContent = 'R = ' + P8.fmt(state.r1, 0) + ' + ' + P8.fmt(state.r2, 0) + ' = ' + P8.fmt(R, 0) + ' Ом';
    P8.$('f2').textContent = 'I = ' + P8.fmt(state.U, 0) + ' / ' + P8.fmt(R, 0) + ' = ' + P8.fmt(I, 2) + ' А';
    P8.$('f3').textContent = 'U₁ = ' + P8.fmt(I, 2) + ' · ' + P8.fmt(state.r1, 0) + ' = ' + P8.fmt(U1, 2) +
      ' В;  U₂ = ' + P8.fmt(I, 2) + ' · ' + P8.fmt(state.r2, 0) + ' = ' + P8.fmt(U2, 2) + ' В';
    P8.$('f4').textContent = 'U₁ + U₂ = ' + P8.fmt(U1, 2) + ' + ' + P8.fmt(U2, 2) + ' = ' + P8.fmt(U1 + U2, 2) + ' В';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.45, phi: 1.2, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 0.8, z: 0, metalness: 0.4 });
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 2.4, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.07, height: 1.6, depth: 0.07, color: 0x64748b, x: -2, y: 1.6, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.07, height: 1.6, depth: 0.07, color: 0x64748b, x: 2, y: 1.6, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.8, height: 0.38, depth: 0.32, color: 0xf59e0b, x: 0, y: 0.8, z: 0, metalness: 0.3, roughness: 0.4 });
    parts.r1 = lab.addCylinder({ radius: 0.22, height: 1.05, color: 0x3b82f6, x: -0.95, y: 2.4, z: 0, rz: Math.PI / 2, metalness: 0.2, roughness: 0.5 });
    parts.r2 = lab.addCylinder({ radius: 0.22, height: 1.05, color: 0xef4444, x: 0.95, y: 2.4, z: 0, rz: Math.PI / 2, metalness: 0.2, roughness: 0.5 });
    lab.addLabel('R₁', { x: -0.95, y: 3.0, z: 0, height: 0.24 });
    lab.addLabel('R₂', { x: 0.95, y: 3.0, z: 0, height: 0.24 });
    lab.addLabel('Источник', { x: 0, y: 0.3, z: 0, height: 0.24 });
    parts.loop = P8.loopPath(-2, 0.8, 2, 2.4, 0, 3);
    for (var i = 0; i < 6; i++) {
      var d = lab.addSphere({ radius: 0.08, color: 0x38bdf8, emissive: 0x0369a1, x: -2, y: 0.8, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, ph: i / 6 });
    }
    parts.t = 0;
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var speed = 0.04 + current() * 0.05;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var p = P8.pathPoint(parts.loop, parts.t * speed + d.ph);
      if (p) d.mesh.position.set(p[0], p[1], p[2]);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var k = P8.clamp(current() / 5, 0, 1);
    if (parts.r1.material.emissive) parts.r1.material.emissive.setRGB(0.25 * k, 0.08 * k, 0.35 * k);
    if (parts.r2.material.emissive) parts.r2.material.emissive.setRGB(0.35 * k, 0.06 * k, 0);
    P8.setLabel(lab, parts.label,
      'R = ' + P8.fmt(totalR(), 0) + ' Ом, I = ' + P8.fmt(current(), 2) + ' А, U₁ + U₂ = ' + P8.fmt(state.U, 0) + ' В',
      0, 3.5, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(currentAt(1) * 1.1, 0.05);
    var g = P8.frame(ctx, w, h, {
      xMin: 1, xMax: 20, xStep: 4.75, yMin: 0, yMax: yMax,
      xLabel: 'сопротивление R₂, Ом', yLabel: 'I, А', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, yMax < 2 ? 2 : 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 1, 20, currentAt, c, 80);
    P8.point(ctx, g, g.xOf(state.r2), g.yOf(current()),
      'R₂ = ' + P8.fmt(state.r2, 0) + ' Ом, I = ' + P8.fmt(current(), 2) + ' А', c);
    P8.formula(ctx, g, 'I = U / (R₁ + R₂)', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('r1Range', function (v) { state.r1 = v; update(); });
    P8.range('r2Range', function (v) { state.r2 = v; update(); });
    P8.range('uRange', function (v) { state.U = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
