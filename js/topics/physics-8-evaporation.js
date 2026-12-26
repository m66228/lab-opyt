/* Физика 8 — §10 Испарение. R = 0,0002·S·(T−10)·(1+0,4v). График R(T). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { T: 50, v: 1, S: 100, running: true };
  var lab = null, parts = { mols: [], label: {} };
  var graph = null;

  function rateAt(T) { return 0.0002 * state.S * (T - 10) * (1 + 0.4 * state.v); }
  function rate() { return rateAt(state.T); }

  function update() {
    var o = P8.$('tempOut'); if (o) o.textContent = P8.fmt(state.T, 0) + ' °C';
    o = P8.$('windOut'); if (o) o.textContent = P8.fmt(state.v, 1) + ' м/с';
    o = P8.$('areaOut'); if (o) o.textContent = P8.fmt(state.S, 0) + ' см²';
    var R = rate();
    P8.$('f1').textContent = 'R = 0,0002 · ' + P8.fmt(state.S, 0) + ' · (' + P8.fmt(state.T, 0) + ' − 10) · (1 + 0,4 · ' +
      P8.fmt(state.v, 1) + ') = ' + P8.fmt(R, 2) + ' г/с';
    P8.$('f2').textContent = 'm = ' + P8.fmt(R, 2) + ' · 60 = ' + P8.fmt(R * 60, 1) + ' г';
    P8.$('f3').textContent = 'm = ' + P8.fmt(R, 2) + ' · 600 = ' + P8.fmt(R * 600, 1) + ' г';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.55, phi: 1.0, target: [0, 1.3, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 3.0, height: 0.12, depth: 3.0, color: 0x475569, x: 0, y: 0.06, z: 0, metalness: 0.3 });
    // Блюдце и вода
    parts.dish = lab.addCylinder({
      radius: 1.3, height: 0.14, color: 0xcbd5e1, x: 0, y: 0.2, z: 0, metalness: 0.3, roughness: 0.4
    });
    parts.water = lab.addCylinder({
      radius: 1.15, height: 0.1, color: 0x38bdf8, opacity: 0.55, transparent: true,
      x: 0, y: 0.33, z: 0, roughness: 0.25, depthWrite: false
    });
    // Молекулы у поверхности
    var i;
    for (i = 0; i < 18; i++) {
      var p = lab.addSphere({
        radius: 0.08, color: 0x60a5fa, x: 0, y: 0.45, z: 0, roughness: 0.3
      });
      var a = Math.random() * Math.PI * 2;
      var r = Math.sqrt(Math.random()) * 1.0;
      parts.mols.push({
        mesh: p, x0: Math.cos(a) * r, z0: Math.sin(a) * r,
        phase: Math.random(), sp: 0.7 + Math.random() * 0.6, h: 1.4 + Math.random() * 0.8
      });
    }
    lab.addLabel('Вода', { x: 0, y: 0.02, z: 1.65, height: 0.24 });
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
    var speed = 0.25 + state.T / 120 + state.v * 0.1;
    for (var i = 0; i < parts.mols.length; i++) {
      var m = parts.mols[i];
      var u = ((parts.t * speed * m.sp + m.phase) % 1 + 1) % 1;
      m.mesh.position.x = m.x0 + state.v * 0.35 * u * u + Math.sin(parts.t * 2 + m.phase * 9) * 0.06;
      m.mesh.position.y = 0.42 + u * m.h;
      m.mesh.position.z = m.z0 + Math.cos(parts.t * 1.5 + m.phase * 7) * 0.06;
      var s = 1 - 0.6 * u;
      m.mesh.scale.setScalar(s);
      m.mesh.material.opacity = 1 - 0.5 * u;
      m.mesh.material.transparent = true;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var k = Math.min(1, Math.max(0, (state.T - 20) / 60));
    parts.water.material.color.setRGB(0.22 + 0.55 * k, 0.5 - 0.15 * k, 0.97 - 0.75 * k);
    var r = Math.min(1, state.S / 200);
    parts.water.scale.set(0.8 + 0.2 * r, 1, 0.8 + 0.2 * r);
    P8.setLabel(lab, parts.label,
      'R = ' + P8.fmt(rate(), 2) + ' г/с,  m за 1 мин = ' + P8.fmt(rate() * 60, 1) + ' г',
      0, 2.35, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var rMax = rateAt(80);
    var yMax = Math.max(rMax * 1.1, 0.1);
    var g = P8.frame(ctx, w, h, {
      xMin: 20, xMax: 80, xStep: 10, yMin: 0, yMax: yMax,
      xLabel: 'температура T, °C', yLabel: 'R, г/с', colors: c,
      yFmt: function (v) { return P8.fmt(v, yMax < 2 ? 2 : 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 20, 80, rateAt, c, 2);
    P8.point(ctx, g, g.xOf(state.T), g.yOf(rate()),
      'T = ' + P8.fmt(state.T, 0) + ' °C, R = ' + P8.fmt(rate(), 2) + ' г/с', c);
    P8.formula(ctx, g, 'R = 0,0002·S·(T − 10)·(1 + 0,4·v)', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('tempRange', function (v) { state.T = v; update(); });
    P8.range('windRange', function (v) { state.v = v; update(); });
    P8.range('areaRange', function (v) { state.S = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
