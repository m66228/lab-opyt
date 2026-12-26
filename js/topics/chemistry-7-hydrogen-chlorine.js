/* Химия 7 — Взаимодействие водорода с хлором. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { light: 60, time: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, particles: [] };
  var graph = null;

  function rate() { return Math.max(0.05, state.light / 100); }
  function progress() { var k = rate(); return 1 - Math.exp(-k * state.animT); }

  function update() {
    if ($('rLightOut')) $('rLightOut').textContent = fmt(state.light, 0) + ' %';
    if ($('rTimeOut')) $('rTimeOut').textContent = fmt(state.time, 1) + ' с';
    if ($('lvEq')) $('lvEq').textContent = 'H₂ + Cl₂ → 2HCl';
    if ($('lvProd')) $('lvProd').textContent = 'HCl (хлороводород)';
    if ($('lvRate')) $('lvRate').textContent = fmt(rate() * 100, 0) + ' %/с';
    if ($('lvCond')) $('lvCond').textContent = state.light > 5 ? 'на свету' : 'в темноте (нет реакции)';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var dur = Math.max(0.5, state.time);
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: dur / 4 || 1, yMin: 0, yMax: 1, xLabel: 't, с', yLabel: 'превращение' });
    if (g.plotW <= 10) return;
    var k = rate();
    C.curve(ctx, g, 0, dur, function (t) { return 1 - Math.exp(-k * t); }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(progress()), 'p=' + fmt(progress(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.chamber = lab.addBox({ width: 2.2, height: 1.6, depth: 1.6, color: 0x94a3b8, y: 0.8, opacity: 0.15, transparent: true });
    parts.light = lab.addCylinder({ radius: 0.15, height: 2.0, color: 0xfbbf24, x: 0, y: 1.8, rz: 0, opacity: 0.6, transparent: true });
    for (var i = 0; i < 40; i++) parts.particles.push(lab.addSphere({ radius: 0.07, color: 0x22c55e, x: 0, y: 0.8, z: 0, opacity: 0.85, transparent: true }));
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i].mesh ? parts.particles[i] : parts.particles[i];
    }
    // positions
    for (var i = 0; i < parts.particles.length; i++) {
      parts.particles[i].position.set((Math.random() - 0.5) * 1.6, 0.2 + Math.random() * 1.2, (Math.random() - 0.5) * 1.2);
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate(dt);
      C.animTime(state.animT, 'animTime');
      if (graph) graph.redraw();
    });
    updateScene();
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var p = progress();
    var rateK = rate();
    parts.light.visible = state.light > 5;
    for (var i = 0; i < parts.particles.length; i++) {
      var pp = parts.particles[i];
      // color: green Cl2 -> colorless HCl as progress
      var isProduct = Math.random() < p;
      pp.material.color.setHex(isProduct ? 0xe2e8f0 : (i % 2 === 0 ? 0x22c55e : 0xffffff));
      pp.position.x += (Math.random() - 0.5) * 0.02;
      pp.position.y += (Math.random() - 0.5) * 0.02;
      pp.position.z += (Math.random() - 0.5) * 0.02;
      // keep in bounds
      if (Math.abs(pp.position.x) > 1.0) pp.position.x *= 0.9;
      if (pp.position.y < 0.15 || pp.position.y > 1.5) pp.position.y = 0.8;
      if (Math.abs(pp.position.z) > 0.7) pp.position.z *= 0.9;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate(0);
    C.setLabel(lab, parts.label, 'HCl', 0, 2.0, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rLight', function (v) { state.light = v; update(); });
    C.range('rTime', function (v) { state.time = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
