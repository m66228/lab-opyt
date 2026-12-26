/* Физика 8 — §26 Закон Джоуля–Ленца. Q = I²·R·t, P = I²·R. График Q(t). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { I: 2, R: 4, t: 10, running: true };
  var lab = null, parts = { dots: [], heat: [], coil: null, label: {} };
  var graph = null;

  function power() { return state.I * state.I * state.R; }
  function heatAt(t) { return power() * t; }
  function heatQ() { return heatAt(state.t); }

  function update() {
    var o = P8.$('iOut'); if (o) o.textContent = P8.fmt(state.I, 1) + ' А';
    o = P8.$('rOut'); if (o) o.textContent = P8.fmt(state.R, 0) + ' Ом';
    o = P8.$('timeOut'); if (o) o.textContent = P8.fmt(state.t, 0) + ' с';
    var Q = heatQ(), P = power();
    P8.$('f1').textContent = 'Q = ' + P8.fmt(state.I, 1) + '² · ' + P8.fmt(state.R, 0) + ' · ' + P8.fmt(state.t, 0) + ' = ' + P8.fmt(Q, 0) + ' Дж';
    P8.$('f2').textContent = 'P = ' + P8.fmt(state.I, 1) + '² · ' + P8.fmt(state.R, 0) + ' = ' + P8.fmt(P, 2) + ' Вт';
    P8.$('f3').textContent = 'A = ' + P8.fmt(P, 2) + ' · ' + P8.fmt(state.t, 0) + ' = ' + P8.fmt(P * state.t, 0) + ' Дж';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.08, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 3.4, height: 0.1, depth: 1.6, color: 0x475569, x: 0, y: 0.85, z: 0, metalness: 0.3 });
    // Проводник с током
    parts.coil = lab.addCylinder({
      radius: 0.26, height: 2.4, color: 0x94a3b8, x: 0, y: 1.6, z: 0,
      rz: Math.PI / 2, metalness: 0.3, roughness: 0.45
    });
    lab.addBox({ width: 0.8, height: 0.3, depth: 0.3, color: 0xf59e0b, x: -2.2, y: 1.6, z: 0, metalness: 0.3 });
    lab.addBox({ width: 0.08, height: 0.08, depth: 0.08, color: 0x64748b, x: -1.2, y: 1.6, z: 0, metalness: 0.4 });
    lab.addLabel('Проводник', { x: 0, y: 0.45, z: 0, height: 0.24 });
    lab.addLabel('Источник', { x: -2.2, y: 2.2, z: 0, height: 0.24 });
    var i;
    for (i = 0; i < 8; i++) {
      var d = lab.addSphere({ radius: 0.07, color: 0x38bdf8, emissive: 0x0369a1, x: -1.8 + i * 0.45, y: 1.6, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, x: -1.8 + i * 0.45, ph: i / 8 });
      var h = lab.addSphere({ radius: 0.07, color: 0xfb923c, emissive: 0xf97316, x: -1.1 + i * 0.3, y: 2.2, z: (i % 2 ? 0.2 : -0.2), roughness: 0.3 });
      parts.heat.push({ mesh: h, x: -1.1 + i * 0.3, z: (i % 2 ? 0.2 : -0.2), ph: i / 8 });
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
    var i, u;
    var k = P8.clamp(heatQ() / 2000, 0.05, 1);
    for (i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      d.mesh.position.x = -1.8 + (((d.ph + parts.t * (0.25 + state.I * 0.05)) % 1 + 1) % 1) * 3.6;
    }
    for (i = 0; i < parts.heat.length; i++) {
      var h = parts.heat[i];
      u = ((parts.t * (0.25 + 0.35 * k) + h.ph) % 1 + 1) % 1;
      h.mesh.position.x = h.x + Math.sin(parts.t * 2 + h.ph * 9) * 0.08;
      h.mesh.position.y = 2.1 + u * 1.2;
      h.mesh.position.z = h.z;
      h.mesh.scale.setScalar((0.6 + 0.5 * k) * (1 - 0.5 * u));
      h.mesh.material.opacity = k * (1 - 0.6 * u);
      h.mesh.material.transparent = true;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var k = P8.clamp(heatQ() / 2000, 0, 1);
    parts.coil.material.color.setRGB(0.58 + 0.4 * k, 0.63 - 0.35 * k, 0.71 - 0.6 * k);
    if (parts.coil.material.emissive) parts.coil.material.emissive.setRGB(0.9 * k, 0.25 * k, 0);
    P8.setLabel(lab, parts.label,
      'Q = ' + P8.fmt(heatQ(), 0) + ' Дж,  P = ' + P8.fmt(power(), 1) + ' Вт',
      0, 3.25, 0, 0.28);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(heatAt(60) / 1000 * 1.1, 0.01);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 60, xStep: 15, yMin: 0, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'Q, кДж', colors: c,
      yFmt: function (v) { return P8.fmt(v, yMax < 1 ? 2 : yMax < 10 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 60, function (t) { return heatAt(t) / 1000; }, c, 2);
    P8.point(ctx, g, g.xOf(state.t), g.yOf(heatQ() / 1000),
      't = ' + P8.fmt(state.t, 0) + ' с, Q = ' + P8.fmt(heatQ(), 0) + ' Дж', c);
    P8.formula(ctx, g, 'Q = I² · R · t', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('iRange', function (v) { state.I = v; update(); });
    P8.range('rRange', function (v) { state.R = v; update(); });
    P8.range('timeRange', function (v) { state.t = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
