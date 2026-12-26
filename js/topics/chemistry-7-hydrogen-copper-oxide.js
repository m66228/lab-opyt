/* Химия 7 — Взаимодействие с оксидом меди(II). */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { mass: 8, temp: 300, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, drops: [] };
  var graph = null;

  function finalCu() { return state.mass * 64 / 80; }
  function rate() {
    if (state.temp < 150) return 0.05;
    return Math.min(1, (state.temp - 140) / 200);
  }
  function progress() { var k = rate(); return 1 - Math.exp(-k * state.animT); }
  function mCu() { return finalCu() * progress(); }

  function update() {
    if ($('rMassOut')) $('rMassOut').textContent = fmt(state.mass, 0) + ' г';
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('lvEq')) $('lvEq').textContent = 'CuO + H₂ → Cu + H₂O';
    if ($('lvCu')) $('lvCu').textContent = fmt(mCu(), 2) + ' г';
    if ($('lvWater')) $('lvWater').textContent = fmt(state.mass * 18 / 80 * progress(), 2) + ' г';
    if ($('lvObs')) $('lvObs').textContent = 'чёрный CuO → красная Cu';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var dur = 10;
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: 2, yMin: 0, yMax: finalCu() * 1.1, xLabel: 't, с', yLabel: 'm(Cu), г' });
    if (g.plotW <= 10) return;
    var k = rate();
    C.curve(ctx, g, 0, dur, function (t) { return finalCu() * (1 - Math.exp(-k * t)); }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(mCu()), 'm=' + fmt(mCu(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.tube = lab.addCylinder({ radius: 0.7, height: 2.2, color: 0x94a3b8, y: 1.1, opacity: 0.2, transparent: true, openEnded: true });
    parts.sample = lab.addSphere({ radius: 0.55, color: 0x1f2937, y: 0.6 });
    parts.glow = lab.addSphere({ radius: 0.9, color: 0xf97316, y: 0.6, opacity: 0.0, transparent: true });
    for (var i = 0; i < 14; i++) parts.drops.push(lab.addSphere({ radius: 0.06, color: 0x60a5fa, x: 0, y: 0.4, z: 0, opacity: 0.8, transparent: true }));
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      C.animTime(state.animT, 'animTime');
      if (graph) graph.redraw();
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var p = progress();
    var k = rate();
    // color from black CuO to copper red
    var col = p < 0.5 ? 0x1f2937 : 0xb45309;
    parts.sample.material.color.setHex(col);
    parts.sample.scale.setScalar(1 - 0.1 * p);
    parts.glow.visible = k > 0.1;
    parts.glow.material.opacity = 0.1 + 0.2 * Math.abs(Math.sin(state.animT * 3));
    for (var i = 0; i < parts.drops.length; i++) {
      var d = parts.drops[i];
      d.visible = p > 0.1;
      var a = state.animT * 1.2 + i;
      d.position.x = 0.4 * Math.sin(a);
      d.position.z = 0.4 * Math.cos(a);
      d.position.y = 0.3 + 1.4 * ((state.animT * 0.4 + i * 0.07) % 1);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, 'Cu', 0, 2.0, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rMass', function (v) { state.mass = v; update(); });
    C.range('rTemp', function (v) { state.temp = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
