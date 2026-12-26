/* Физика 8 — §25 Параллельное соединение. I = I₁+I₂, R = R₁R₂/(R₁+R₂). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { r1: 6, r2: 3, U: 12, running: true };
  var lab = null, parts = { dotsA: [], dotsB: [], loopA: null, loopB: null, label: {} };
  var graph = null;

  function i1() { return state.U / state.r1; }
  function i2At(r2) { return state.U / r2; }
  function i2() { return i2At(state.r2); }
  function itot() { return i1() + i2(); }
  function rtot() { return state.r1 * state.r2 / (state.r1 + state.r2); }

  function update() {
    var o = P8.$('r1Out'); if (o) o.textContent = P8.fmt(state.r1, 0) + ' Ом';
    o = P8.$('r2Out'); if (o) o.textContent = P8.fmt(state.r2, 0) + ' Ом';
    o = P8.$('uOut'); if (o) o.textContent = P8.fmt(state.U, 0) + ' В';
    var R = rtot(), I = itot();
    P8.$('f1').textContent = 'I₁ = ' + P8.fmt(state.U, 0) + ' / ' + P8.fmt(state.r1, 0) + ' = ' + P8.fmt(i1(), 2) +
      ' А;  I₂ = ' + P8.fmt(state.U, 0) + ' / ' + P8.fmt(state.r2, 0) + ' = ' + P8.fmt(i2(), 2) + ' А';
    P8.$('f2').textContent = 'I = ' + P8.fmt(i1(), 2) + ' + ' + P8.fmt(i2(), 2) + ' = ' + P8.fmt(I, 2) + ' А';
    P8.$('f3').textContent = 'R = ' + P8.fmt(state.r1, 0) + ' · ' + P8.fmt(state.r2, 0) + ' / (' + P8.fmt(state.r1, 0) + ' + ' + P8.fmt(state.r2, 0) + ') = ' + P8.fmt(R, 2) + ' Ом';
    P8.$('f4').textContent = 'U = ' + P8.fmt(I, 2) + ' · ' + P8.fmt(R, 2) + ' = ' + P8.fmt(I * R, 2) + ' В';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.45, phi: 1.2, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    // Провода
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 0.8, z: 0, metalness: 0.4 });
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 2.6, z: 0, metalness: 0.4 });
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 1.6, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.07, height: 1.8, depth: 0.07, color: 0x64748b, x: -2, y: 1.7, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.07, height: 1.8, depth: 0.07, color: 0x64748b, x: 2, y: 1.7, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.8, height: 0.38, depth: 0.32, color: 0xf59e0b, x: 0, y: 0.8, z: 0, metalness: 0.3, roughness: 0.4 });
    parts.r1 = lab.addCylinder({ radius: 0.2, height: 1.0, color: 0x3b82f6, x: -0.6, y: 2.6, z: 0, rz: Math.PI / 2, metalness: 0.2, roughness: 0.5 });
    parts.r2 = lab.addCylinder({ radius: 0.2, height: 1.0, color: 0xef4444, x: -0.6, y: 1.6, z: 0, rz: Math.PI / 2, metalness: 0.2, roughness: 0.5 });
    lab.addLabel('R₁', { x: -0.6, y: 3.15, z: 0, height: 0.24 });
    lab.addLabel('R₂', { x: -0.6, y: 2.15, z: 0, height: 0.24 });
    lab.addLabel('Источник', { x: 0, y: 0.3, z: 0, height: 0.24 });
    parts.loopA = P8.loopPath(-2, 0.8, 2, 2.6, 0, 3);
    parts.loopB = P8.loopPath(-2, 1.6, 2, 2.6, 0, 3);
    var i;
    for (i = 0; i < 6; i++) {
      var a = lab.addSphere({ radius: 0.075, color: 0x38bdf8, emissive: 0x0369a1, x: -2, y: 0.8, z: 0, roughness: 0.3 });
      parts.dotsA.push({ mesh: a, ph: i / 6 });
      var b = lab.addSphere({ radius: 0.065, color: 0x7dd3fc, emissive: 0x0369a1, x: -2, y: 1.6, z: 0, roughness: 0.3 });
      parts.dotsB.push({ mesh: b, ph: i / 6 });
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
    var i, p;
    var spA = 0.04 + i1() * 0.035;
    var spB = 0.04 + i2() * 0.035;
    for (i = 0; i < parts.dotsA.length; i++) {
      p = P8.pathPoint(parts.loopA, parts.t * spA + parts.dotsA[i].ph);
      if (p) parts.dotsA[i].mesh.position.set(p[0], p[1], p[2]);
    }
    for (i = 0; i < parts.dotsB.length; i++) {
      p = P8.pathPoint(parts.loopB, parts.t * spB + parts.dotsB[i].ph);
      if (p) parts.dotsB[i].mesh.position.set(p[0], p[1], p[2]);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var k1 = P8.clamp(i1() / 10, 0, 1), k2 = P8.clamp(i2() / 10, 0, 1);
    if (parts.r1.material.emissive) parts.r1.material.emissive.setRGB(0.2 * k1, 0.07 * k1, 0.35 * k1);
    if (parts.r2.material.emissive) parts.r2.material.emissive.setRGB(0.35 * k2, 0.06 * k2, 0);
    P8.setLabel(lab, parts.label,
      'I = ' + P8.fmt(itot(), 2) + ' А,  R = ' + P8.fmt(rtot(), 2) + ' Ом,  U = ' + P8.fmt(state.U, 0) + ' В',
      0, 3.7, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max((i1() + i2At(1)) * 1.1, 0.1);
    var g = P8.frame(ctx, w, h, {
      xMin: 1, xMax: 20, xStep: 4.75, yMin: 0, yMax: yMax,
      xLabel: 'сопротивление R₂, Ом', yLabel: 'I, А', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, yMax < 2 ? 2 : yMax < 10 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 1, 20, function (r2) { return i1() + i2At(r2); }, c, 80);
    P8.point(ctx, g, g.xOf(state.r2), g.yOf(itot()),
      'R₂ = ' + P8.fmt(state.r2, 0) + ' Ом, I = ' + P8.fmt(itot(), 2) + ' А', c);
    P8.formula(ctx, g, 'I = U/R₁ + U/R₂', c);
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
