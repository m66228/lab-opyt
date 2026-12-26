/* Физика 8 — §5 Излучение. Мощность P = ε·σ·S·T⁴. График P(T). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var EPS = 0.8, SIGMA = 5.67e-8, S = 0.01, C_W = 4200, M_W = 0.5;
  var state = { T: 600, t: 60, running: true };
  var lab = null, parts = { rays: [], label: {} };
  var graph = null;

  function power(T) { return EPS * SIGMA * S * Math.pow(T, 4); }
  function energy() { return power(state.T) * state.t; }
  function heat() { return energy() / (C_W * M_W); }

  function update() {
    var o = P8.$('tempOut'); if (o) o.textContent = P8.fmt(state.T, 0) + ' К';
    o = P8.$('timeOut'); if (o) o.textContent = P8.fmt(state.t, 0) + ' с';
    var P = power(state.T), Q = energy();
    P8.$('f1').textContent = 'P = ' + EPS + ' · ' + P8.sci(SIGMA, 2) + ' · ' + P8.fmt(S, 2) + ' · ' +
      P8.fmt(state.T, 0) + '⁴ = ' + P8.fmt(P, 1) + ' Вт';
    P8.$('f2').textContent = 'Q = ' + P8.fmt(P, 1) + ' · ' + P8.fmt(state.t, 0) + ' = ' + P8.fmt(Q, 0) + ' Дж';
    P8.$('f3').textContent = 'ΔT = ' + P8.fmt(Q, 0) + ' / (' + C_W + ' · ' + M_W + ') = ' + P8.fmt(heat(), 2) + ' °C';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.55, phi: 1.1, target: [0, 1.5, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 6.5, height: 0.1, depth: 2.4, color: 0x475569, x: 0, y: 0.05, z: 0, metalness: 0.2 });

    // Излучатель слева
    parts.source = lab.addBox({
      width: 0.2, height: 1.8, depth: 1.8, color: 0xef4444, emissive: 0x7f1d1d,
      x: -2.2, y: 1.5, z: 0, roughness: 0.5
    });
    // Приёмник справа
    parts.receiver = lab.addBox({
      width: 0.2, height: 1.8, depth: 1.8, color: 0x3b82f6,
      x: 2.2, y: 1.5, z: 0, roughness: 0.5
    });
    // Лучи-частицы излучения
    var n = 12, i;
    for (i = 0; i < n; i++) {
      var p = lab.addSphere({
        radius: 0.06, color: 0xfbbf24, emissive: 0xf59e0b,
        x: -2, y: 0.6 + (i % 6) * 0.35, z: -0.6 + Math.floor(i / 6) * 1.2, roughness: 0.3
      });
      parts.rays.push({ mesh: p, phase: i / n, y: 0.6 + (i % 6) * 0.35, z: -0.6 + Math.floor(i / 6) * 1.2 });
    }
    lab.addLabel('Излучатель', { x: -2.2, y: 2.75, z: 0, height: 0.26 });
    lab.addLabel('Приёмник', { x: 2.2, y: 2.75, z: 0, height: 0.26 });
    lab.addLabel('излучение →', { x: 0, y: 2.75, z: 0, height: 0.26 });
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
    var speed = 0.25 + state.T / 1500;
    for (var i = 0; i < parts.rays.length; i++) {
      var r = parts.rays[i];
      var u = ((parts.t * speed + r.phase) % 1 + 1) % 1;
      r.mesh.position.set(-2.05 + u * 4.1, r.y + Math.sin(parts.t * 3 + r.phase * 10) * 0.05, r.z);
      r.mesh.material.emissiveIntensity = 0.4 + 0.6 * Math.sin(u * Math.PI);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var k = Math.min(1, Math.max(0, (state.T - 300) / 700));
    parts.source.material.color.setRGB(0.55 + 0.45 * k, 0.2 + 0.5 * k, 0.1 + 0.1 * k);
    parts.source.material.emissive.setRGB(0.5 * k, 0.25 * k, 0);
    parts.source.material.emissiveIntensity = 0.4 + 0.6 * k;
    // Приёмник нагревается
    var hk = Math.min(1, heat() / 5);
    parts.receiver.material.color.setRGB(0.23 + 0.6 * hk, 0.45 - 0.15 * hk, 0.95 - 0.75 * hk);
    P8.setLabel(lab, parts.label,
      'P = ' + P8.fmt(power(state.T), 1) + ' Вт,  ΔT приёмника = ' + P8.fmt(heat(), 2) + ' °C',
      0, 3.25, 0, 0.28);
  }

  function drawGraph(ctx, w, h, c) {
    var yTop = Math.max(power(1000) * 1.1, 1);
    var g = P8.frame(ctx, w, h, {
      xMin: 300, xMax: 1000, xStep: 100, yMin: 0, yMax: yTop,
      xLabel: 'температура T, К', yLabel: 'P, Вт', colors: c, yFmt: function (v) { return P8.fmt(v, 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 300, 1000, power, c, 80);
    P8.point(ctx, g, g.xOf(state.T), g.yOf(power(state.T)),
      'T = ' + P8.fmt(state.T, 0) + ' К, P = ' + P8.fmt(power(state.T), 1) + ' Вт', c);
    P8.formula(ctx, g, 'P = ε·σ·S·T⁴', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('tempRange', function (v) { state.T = v; update(); });
    P8.range('timeRange', function (v) { state.t = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
