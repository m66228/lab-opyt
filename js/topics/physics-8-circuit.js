/* Физика 8 — §21 Электрическая цепь. Измерение тока и напряжения. I = U/R. */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var LAMPS = {
    lamp1: { R: 10, name: 'Лампа 1' },
    lamp2: { R: 5, name: 'Лампа 2' }
  };
  var state = { lamp: 'lamp1', U: 6, running: true };
  var lab = null, parts = { dots: [], loop: null, label: {} };
  var graph = null;

  function lamp() { return LAMPS[state.lamp] || LAMPS.lamp1; }
  function current() { return state.U / lamp().R; }

  function update() {
    var o = P8.$('uOut'); if (o) o.textContent = P8.fmt(state.U, 1) + ' В';
    var I = current();
    P8.$('f1').textContent = 'I = ' + P8.fmt(state.U, 1) + ' / ' + lamp().R + ' = ' + P8.fmt(I, 2) + ' А';
    P8.$('f2').textContent = 'U = ' + P8.fmt(state.U, 1) + ' В';
    P8.$('f3').textContent = 'R = ' + lamp().R + ' Ом (' + lamp().name + ')';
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
    parts.lamp = lab.addSphere({ radius: 0.26, color: 0xfef08a, emissive: 0xfacc15, x: 0, y: 2.4, z: 0, roughness: 0.2 });
    // Амперметр последовательно (в нижнем проводе)
    lab.addBox({ width: 0.55, height: 0.34, depth: 0.3, color: 0x334155, x: 1.2, y: 0.8, z: 0, metalness: 0.3 });
    lab.addLabel('A', { x: 1.2, y: 1.15, z: 0, height: 0.26 });
    // Вольтметр параллельно лампе
    lab.addBox({ width: 0.55, height: 0.34, depth: 0.3, color: 0x1e3a8a, x: 1.2, y: 2.8, z: 0, metalness: 0.3 });
    lab.addLabel('V', { x: 1.2, y: 3.15, z: 0, height: 0.26 });
    lab.addBox({ width: 0.05, height: 0.4, depth: 0.05, color: 0x64748b, x: 1.2, y: 2.6, z: 0, metalness: 0.4 });
    parts.loop = P8.loopPath(-2, 0.8, 2, 2.4, 0, 3);
    for (var i = 0; i < 6; i++) {
      var d = lab.addSphere({ radius: 0.08, color: 0x38bdf8, emissive: 0x0369a1, x: -2, y: 0.8, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, ph: i / 6 });
    }
    lab.addLabel('Источник', { x: 0, y: 0.3, z: 0, height: 0.24 });
    lab.addLabel('Лампа', { x: 0, y: 2.95, z: 0, height: 0.24 });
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
    var speed = 0.05 + current() * 0.06;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var p = P8.pathPoint(parts.loop, parts.t * speed + d.ph);
      if (p) d.mesh.position.set(p[0], p[1], p[2]);
    }
    parts.lamp.material.emissiveIntensity = P8.clamp(0.2 + current() * 0.5, 0.2, 1) * (0.9 + 0.1 * Math.sin(parts.t * 5));
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.lamp.material.emissiveIntensity = P8.clamp(0.2 + current() * 0.5, 0.2, 1);
    P8.setLabel(lab, parts.label,
      'A: I = ' + P8.fmt(current(), 2) + ' А;  V: U = ' + P8.fmt(state.U, 1) + ' В;  R = ' + lamp().R + ' Ом',
      0, 3.6, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(12 / lamp().R * 1.1, 0.1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 12, xStep: 3, yMin: 0, yMax: yMax,
      xLabel: 'напряжение U, В', yLabel: 'I, А', colors: c,
      yFmt: function (v) { return P8.fmt(v, yMax < 2 ? 2 : 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 12, function (u) { return u / lamp().R; }, c, 2);
    P8.point(ctx, g, g.xOf(state.U), g.yOf(current()),
      'U = ' + P8.fmt(state.U, 1) + ' В, I = ' + P8.fmt(current(), 2) + ' А', c);
    P8.formula(ctx, g, 'I = U / R', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('lampSelect', function (v) { state.lamp = v; update(); });
    P8.range('uRange', function (v) { state.U = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
