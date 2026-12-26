/* Физика 8 — §18 Напряжение. A = q·U. График A(U). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { U: 12, q: 5, running: true };
  var lab = null, parts = { dots: [], loop: null, lamp: null, label: {} };
  var graph = null;

  function work() { return state.q * state.U; }

  function update() {
    var o = P8.$('uOut'); if (o) o.textContent = P8.fmt(state.U, 0) + ' В';
    o = P8.$('qOut'); if (o) o.textContent = P8.fmt(state.q, 0) + ' Кл';
    var A = work();
    P8.$('f1').textContent = 'A = ' + P8.fmt(state.q, 0) + ' · ' + P8.fmt(state.U, 0) + ' = ' + P8.fmt(A, 0) + ' Дж';
    P8.$('f2').textContent = 'U = ' + P8.fmt(A, 0) + ' / ' + P8.fmt(state.q, 0) + ' = ' + P8.fmt(state.U, 0) + ' В';
    P8.$('f3').textContent = '1 В = 1 Дж / Кл';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.45, phi: 1.2, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    // Провода цепи (прямоугольная петля)
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 0.8, z: 0, metalness: 0.4 });
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 2.4, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.07, height: 1.6, depth: 0.07, color: 0x64748b, x: -2, y: 1.6, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.07, height: 1.6, depth: 0.07, color: 0x64748b, x: 2, y: 1.6, z: 0, metalness: 0.4 });
    // Источник
    parts.bat = lab.addBox({ width: 0.8, height: 0.38, depth: 0.32, color: 0xf59e0b, x: 0, y: 0.8, z: 0, metalness: 0.3, roughness: 0.4 });
    // Лампа
    parts.lamp = lab.addSphere({ radius: 0.26, color: 0xfef08a, emissive: 0xfacc15, x: 0, y: 2.4, z: 0, roughness: 0.2 });
    // Заряды на петле
    parts.loop = P8.loopPath(-2, 0.8, 2, 2.4, 0, 3);
    for (var i = 0; i < 5; i++) {
      var d = lab.addSphere({ radius: 0.08, color: 0x38bdf8, emissive: 0x0369a1, x: -2, y: 0.8, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, ph: i / 5 });
    }
    lab.addLabel('Источник', { x: 0, y: 0.3, z: 0, height: 0.24 });
    lab.addLabel('Лампа', { x: 0, y: 3.0, z: 0, height: 0.24 });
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
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var p = P8.pathPoint(parts.loop, parts.t * 0.18 + d.ph);
      if (p) d.mesh.position.set(p[0], p[1], p[2]);
    }
    parts.lamp.material.emissiveIntensity = P8.clamp(work() / 300, 0.15, 1) * (0.9 + 0.1 * Math.sin(parts.t * 5));
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.lamp.material.emissiveIntensity = P8.clamp(work() / 300, 0.15, 1);
    P8.setLabel(lab, parts.label,
      'A = ' + P8.fmt(work(), 0) + ' Дж,  U = ' + P8.fmt(state.U, 0) + ' В,  q = ' + P8.fmt(state.q, 0) + ' Кл',
      0, 3.45, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(state.q * 36 * 1.1, 1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 36, xStep: 9, yMin: 0, yMax: yMax,
      xLabel: 'напряжение U, В', yLabel: 'A, Дж', colors: c,
      yFmt: function (v) { return P8.fmt(v, 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 36, function (u) { return state.q * u; }, c, 2);
    P8.point(ctx, g, g.xOf(state.U), g.yOf(work()),
      'U = ' + P8.fmt(state.U, 0) + ' В, A = ' + P8.fmt(work(), 0) + ' Дж', c);
    P8.formula(ctx, g, 'A = q · U', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('uRange', function (v) { state.U = v; update(); });
    P8.range('qRange', function (v) { state.q = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
