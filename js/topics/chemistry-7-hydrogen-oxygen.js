/* Химия 7 — Взаимодействие водорода с кислородом. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { h2: 40, o2: 20, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, particles: [] };
  var graph = null;

  function calc() {
    var h2 = state.h2, o2 = state.o2;
    var water, rest, limiting;
    if (h2 / 2 <= o2) { limiting = 'H₂'; water = h2; rest = o2 - h2 / 2; rest = 'O₂ ' + fmt(rest, 0) + ' мл'; }
    else { limiting = 'O₂'; water = 2 * o2; rest = h2 - 2 * o2; rest = 'H₂ ' + fmt(rest, 0) + ' мл'; }
    return { water: water, rest: rest, limiting: limiting };
  }

  function update() {
    if ($('rH2Out')) $('rH2Out').textContent = fmt(state.h2, 0) + ' мл';
    if ($('rO2Out')) $('rO2Out').textContent = fmt(state.o2, 0) + ' мл';
    var c = calc();
    if ($('lvEq')) $('lvEq').textContent = '2H₂ + O₂ → 2H₂O';
    if ($('lvRatio')) $('lvRatio').textContent = 'V(H₂):V(O₂) = 2:1';
    if ($('lvWater')) $('lvWater').textContent = fmt(c.water, 0) + ' мл (водяной пар)';
    if ($('lvRest')) $('lvRest').textContent = c.rest;
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var o2 = state.o2;
    var xmax = Math.max(100, state.h2 * 1.2);
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: xmax, xStep: xmax / 4, yMin: 0, yMax: 2 * o2 + 5, xLabel: 'V(H₂), мл', yLabel: 'V(H₂O), мл' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, 2 * o2, function (x) { return x; }, c.accent, 2.5);
    C.curve(ctx, g, 2 * o2, xmax, function (x) { return 2 * o2; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(state.h2), g.yOf(calc().water), 'H₂O=' + fmt(calc().water, 0), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.chamber = lab.addBox({ width: 2.2, height: 1.6, depth: 1.6, color: 0x94a3b8, y: 0.8, opacity: 0.15, transparent: true });
    parts.spark = lab.addSphere({ radius: 0.25, color: 0xfbbf24, y: 0.8, opacity: 0.0, transparent: true });
    for (var i = 0; i < 60; i++) parts.particles.push(lab.addSphere({ radius: 0.06, color: 0xffffff, x: 0, y: 0.8, z: 0, opacity: 0.85, transparent: true }));
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      C.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var total = 60;
    var c = calc();
    var nWater = Math.round(total * c.water / (state.h2 + state.o2));
    // blue = полученная вода, красный = избыток O₂, белый = избыток H₂
    var leftColor = c.limiting === 'H₂' ? 0xef4444 : 0xffffff;
    for (var i = 0; i < total; i++) {
      var p = parts.particles[i];
      p.material.color.setHex(i < nWater ? 0x3b82f6 : leftColor);
      var a = state.animT * 1.2 + i;
      p.position.x = 0.9 * Math.sin(a);
      p.position.y = 0.3 + 0.9 * (0.5 + 0.5 * Math.sin(a * 1.3 + i));
      p.position.z = 0.9 * Math.cos(a);
    }
    // spark flash every ~2s
    var flash = (state.animT % 2) < 0.15;
    parts.spark.visible = flash;
    parts.spark.material.opacity = flash ? 0.9 : 0.0;
    parts.spark.scale.setScalar(flash ? 1.5 : 1.0);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, 'H₂O', 0, 2.0, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rH2', function (v) { state.h2 = v; update(); });
    C.range('rO2', function (v) { state.o2 = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
