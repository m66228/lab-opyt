/* Физика 8 — §20 Сила и направление тока. q = I·t. График q(I). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { I: 2, t: 10, running: true };
  var lab = null, parts = { dots: [], loop: null, label: {} };
  var graph = null;

  function chargeAt(I) { return I * state.t; }
  function charge() { return chargeAt(state.I); }

  function update() {
    var o = P8.$('iOut'); if (o) o.textContent = P8.fmt(state.I, 1) + ' А';
    o = P8.$('timeOut'); if (o) o.textContent = P8.fmt(state.t, 0) + ' с';
    P8.$('f1').textContent = 'q = ' + P8.fmt(state.I, 1) + ' · ' + P8.fmt(state.t, 0) + ' = ' + P8.fmt(charge(), 0) + ' Кл';
    P8.$('f2').textContent = 'I = ' + P8.fmt(charge(), 0) + ' / ' + P8.fmt(state.t, 0) + ' = ' + P8.fmt(state.I, 1) + ' А';
    P8.$('f3').textContent = 'от «+» источника к «−» во внешней цепи; электроны — наоборот';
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
    lab.addBox({ width: 0.14, height: 0.5, depth: 0.4, color: 0xef4444, x: 0.45, y: 0.8, z: 0, metalness: 0.3 });
    lab.addBox({ width: 0.14, height: 0.5, depth: 0.4, color: 0x3b82f6, x: -0.45, y: 0.8, z: 0, metalness: 0.3 });
    parts.lamp = lab.addSphere({ radius: 0.26, color: 0xfef08a, emissive: 0xfacc15, x: 0, y: 2.4, z: 0, roughness: 0.2 });
    parts.loop = P8.loopPath(-2, 0.8, 2, 2.4, 0, 3);
    for (var i = 0; i < 6; i++) {
      var d = lab.addSphere({ radius: 0.085, color: 0x38bdf8, emissive: 0x0369a1, x: -2, y: 0.8, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, ph: i / 6 });
    }
    lab.addLabel('+', { x: 0.45, y: 1.25, z: 0, height: 0.28 });
    lab.addLabel('−', { x: -0.45, y: 1.25, z: 0, height: 0.28 });
    lab.addLabel('Ток: от «+» к «−» по внешней цепи', { x: 0, y: 3.0, z: 0, height: 0.24 });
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
    var speed = 0.05 + state.I * 0.022;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      // Электроны движутся навстречу току
      var p = P8.pathPoint(parts.loop, -(parts.t * speed + d.ph));
      if (p) d.mesh.position.set(p[0], p[1], p[2]);
    }
    parts.lamp.material.emissiveIntensity = 0.25 + 0.75 * P8.clamp(state.I / 8, 0, 1);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.lamp.material.emissiveIntensity = 0.25 + 0.75 * P8.clamp(state.I / 8, 0, 1);
    P8.setLabel(lab, parts.label,
      'I = ' + P8.fmt(state.I, 1) + ' А, за ' + P8.fmt(state.t, 0) + ' с: q = ' + P8.fmt(charge(), 0) + ' Кл',
      0, 3.45, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(chargeAt(10) * 1.1, 1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0.5, xMax: 10, xStep: 9.5 / 4, yMin: 0, yMax: yMax,
      xLabel: 'сила тока I, А', yLabel: 'q, Кл', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.5, 10, chargeAt, c, 2);
    P8.point(ctx, g, g.xOf(state.I), g.yOf(charge()),
      'I = ' + P8.fmt(state.I, 1) + ' А, q = ' + P8.fmt(charge(), 0) + ' Кл', c);
    P8.formula(ctx, g, 'q = I · t', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('iRange', function (v) { state.I = v; update(); });
    P8.range('timeRange', function (v) { state.t = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
