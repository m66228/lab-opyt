/* Физика 8 — §22 Закон Ома для участка цепи. I = U/R. График I(U). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { U: 12, R: 4, running: true };
  var lab = null, parts = { dots: [], loop: null, res: null, label: {} };
  var graph = null;

  function current() { return state.U / state.R; }

  function update() {
    var o = P8.$('uOut'); if (o) o.textContent = P8.fmt(state.U, 0) + ' В';
    o = P8.$('rOut'); if (o) o.textContent = P8.fmt(state.R, 0) + ' Ом';
    var I = current();
    P8.$('f1').textContent = 'I = ' + P8.fmt(state.U, 0) + ' / ' + P8.fmt(state.R, 0) + ' = ' + P8.fmt(I, 2) + ' А';
    P8.$('f2').textContent = 'U = ' + P8.fmt(I, 2) + ' · ' + P8.fmt(state.R, 0) + ' = ' + P8.fmt(state.U, 0) + ' В';
    P8.$('f3').textContent = 'R = ' + P8.fmt(state.U, 0) + ' / ' + P8.fmt(I, 2) + ' = ' + P8.fmt(state.R, 0) + ' Ом';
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
    parts.bat = lab.addBox({ width: 0.8, height: 0.38, depth: 0.32, color: 0xf59e0b, x: 0, y: 0.8, z: 0, metalness: 0.3, roughness: 0.4 });
    // Резистор (цилиндр вдоль оси X)
    parts.res = lab.addCylinder({
      radius: 0.24, height: 1.3, color: 0xb45309, x: 0, y: 2.4, z: 0,
      rz: Math.PI / 2, metalness: 0.2, roughness: 0.5
    });
    parts.loop = P8.loopPath(-2, 0.8, 2, 2.4, 0, 3);
    for (var i = 0; i < 7; i++) {
      var d = lab.addSphere({ radius: 0.085, color: 0x38bdf8, emissive: 0x0369a1, x: -2, y: 0.8, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, ph: i / 7 });
    }
    lab.addLabel('Источник', { x: 0, y: 0.3, z: 0, height: 0.24 });
    lab.addLabel('Проводник R', { x: 0, y: 2.95, z: 0, height: 0.24 });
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
    var speed = 0.04 + current() * 0.018;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var p = P8.pathPoint(parts.loop, parts.t * speed + d.ph);
      if (p) d.mesh.position.set(p[0], p[1], p[2]);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var I = current();
    var k = P8.clamp(I / 10, 0, 1);
    parts.res.material.color.setRGB(0.45 + 0.5 * k, 0.33 - 0.15 * k, 0.08);
    if (parts.res.material.emissive) parts.res.material.emissive.setRGB(0.35 * k, 0.06 * k, 0);
    P8.setLabel(lab, parts.label,
      'U = ' + P8.fmt(state.U, 0) + ' В, R = ' + P8.fmt(state.R, 0) + ' Ом, I = ' + P8.fmt(I, 2) + ' А',
      0, 3.45, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(24 / state.R * 1.1, 0.1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 24, xStep: 6, yMin: 0, yMax: yMax,
      xLabel: 'напряжение U, В', yLabel: 'I, А', colors: c,
      yFmt: function (v) { return P8.fmt(v, yMax < 2 ? 2 : yMax < 6 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 24, function (u) { return u / state.R; }, c, 2);
    P8.point(ctx, g, g.xOf(state.U), g.yOf(current()),
      'U = ' + P8.fmt(state.U, 0) + ' В, I = ' + P8.fmt(current(), 2) + ' А', c);
    P8.formula(ctx, g, 'I = U / R', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('uRange', function (v) { state.U = v; update(); });
    P8.range('rRange', function (v) { state.R = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
