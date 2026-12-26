/* Химия 7 — Взаимодействие с оксидом кальция. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { mass: 5.6, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, steam: [] };
  var graph = null;

  function nCaO() { return state.mass / 56; }
  function mHydroxide() { return nCaO() * 74; }
  function deltaT() {
    var Q = nCaO() * 65000; // J
    return Q / (4.2 * 200); // water 200g
  }
  function tempAt(t) { return 20 + deltaT() * (1 - Math.exp(-t / 1.5)); }

  function update() {
    if ($('rMassOut')) $('rMassOut').textContent = fmt(state.mass, 1) + ' г';
    if ($('lvEq')) $('lvEq').textContent = 'CaO + H₂O → Ca(OH)₂';
    if ($('lvMass')) $('lvMass').textContent = fmt(mHydroxide(), 2) + ' г';
    if ($('lvN')) $('lvN').textContent = fmt(nCaO(), 4) + ' моль';
    if ($('lvQ')) $('lvQ').textContent = fmt(deltaT(), 1) + ' °C нагрев';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var dur = 10;
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: 2, yMin: 20, yMax: 20 + deltaT() * 1.2, xLabel: 't, с', yLabel: 'T, °C' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, dur, function (t) { return tempAt(t); }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(tempAt(state.animT)), 'T=' + fmt(tempAt(state.animT), 1), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.dish = lab.addCylinder({ radius: 1.2, height: 0.3, color: 0x94a3b8, y: 0.15 });
    parts.powder = lab.addSphere({ radius: 0.6, color: 0xf8fafc, y: 0.45 });
    parts.glow = lab.addSphere({ radius: 1.1, color: 0xf97316, y: 0.45, opacity: 0.0, transparent: true });
    for (var i = 0; i < 14; i++) parts.steam.push(lab.addSphere({ radius: 0.06, color: 0xe2e8f0, x: 0, y: 0.6, z: 0, opacity: 0.7, transparent: true }));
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
    parts.glow.visible = state.animT > 0.1;
    parts.glow.material.opacity = 0.12 + 0.2 * Math.abs(Math.sin(state.animT * 3));
    parts.glow.scale.setScalar(1 + 0.15 * Math.sin(state.animT * 3));
    for (var i = 0; i < parts.steam.length; i++) {
      var s = parts.steam[i];
      s.visible = state.animT > 0.2;
      var a = state.animT * 1.2 + i;
      s.position.x = 0.7 * Math.sin(a);
      s.position.z = 0.7 * Math.cos(a);
      s.position.y = 0.5 + 1.4 * ((state.animT * 0.35 + i * 0.07) % 1);
    }
    parts.powder.scale.setScalar(1 + 0.05 * Math.sin(state.animT * 2));
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, 'Ca(OH)₂', 0, 2.0, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rMass', function (v) { state.mass = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
