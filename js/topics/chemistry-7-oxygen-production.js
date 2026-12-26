/* Химия 7 — Получение кислорода из KMnO₄. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { mass: 10, temp: 220, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, bubbles: [] };
  var graph = null;

  function vmax() { return (state.mass / 158) / 2 * 22.4; }
  function rate() {
    if (state.temp < 190) return 0.05;
    return Math.min(1, (state.temp - 180) / 80);
  }
  function frac() {
    var k = rate();
    return 1 - Math.exp(-k * state.animT);
  }
  function vol() { return vmax() * frac(); }

  function update() {
    if ($('rMassOut')) $('rMassOut').textContent = fmt(state.mass, 0) + ' г';
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('lvN')) $('lvN').textContent = fmt(state.mass / 158, 4) + ' моль';
    if ($('lvV')) $('lvV').textContent = fmt(vol(), 3) + ' л';
    if ($('lvEq')) $('lvEq').textContent = '2KMnO₄ → K₂MnO₄ + MnO₂ + O₂';
    if ($('lvCond')) $('lvCond').textContent = state.temp >= 200 ? 'нагревание' : 'недостаточно T';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var vm = vmax();
    var dur = 10;
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: 2, yMin: 0, yMax: vm * 1.1 + 0.01, xLabel: 't, с', yLabel: 'V(O₂), л' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, dur, function (t) { var k = rate(); return vm * (1 - Math.exp(-k * t)); }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(vol()), 'V=' + fmt(vol(), 3), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.flask = lab.addSphere({ radius: 0.8, color: 0x7c3aed, y: 0.8, opacity: 0.35, transparent: true });
    parts.powder = lab.addSphere({ radius: 0.5, color: 0x7c3aed, y: 0.6 });
    parts.heat = lab.addSphere({ radius: 1.0, color: 0xf97316, y: 0.6, opacity: 0.0, transparent: true });
    parts.collector = lab.addCylinder({ radius: 0.6, height: 1.8, color: 0x94a3b8, x: 2.0, y: 1.6, opacity: 0.2, transparent: true, openEnded: true });
    for (var i = 0; i < 22; i++) parts.bubbles.push(lab.addSphere({ radius: 0.06, color: 0xbfdbfe, x: 0, y: 0.6, z: 0, opacity: 0.8, transparent: true }));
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
    var k = rate();
    parts.powder.material.color.setHex(k > 0.1 ? 0x4c1d95 : 0x7c3aed);
    parts.heat.visible = k > 0.1;
    parts.heat.material.opacity = 0.12 + 0.18 * Math.abs(Math.sin(state.animT * 3));
    parts.heat.scale.setScalar(1 + 0.15 * Math.sin(state.animT * 3));
    for (var i = 0; i < parts.bubbles.length; i++) {
      var b = parts.bubbles[i];
      b.visible = k > 0.05;
      var a = state.animT * 1.2 + i;
      // rise from flask to collector
      var cyc = (state.animT * 0.4 + i * 0.05) % 1;
      b.position.x = 0.3 * Math.sin(a) + (cyc > 0.5 ? 1.2 : 0);
      b.position.y = 0.6 + (cyc < 0.5 ? cyc * 2.4 : 1.2 + (cyc - 0.5) * 1.2);
      b.position.z = 0.3 * Math.cos(a);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, 'O₂', 2.0, 2.7, 0, 0.28);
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
