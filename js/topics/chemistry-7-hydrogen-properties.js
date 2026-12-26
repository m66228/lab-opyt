/* Химия 7 — Физические свойства водорода. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { vol: 1.0, press: 1.0, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, bubbles: [] };
  var graph = null;

  function rho() { return 2 * state.press / (0.0821 * 273.15); } // g/L
  function mass() { return rho() * state.vol; }

  function update() {
    if ($('rVolOut')) $('rVolOut').textContent = fmt(state.vol, 1) + ' л';
    if ($('rPressOut')) $('rPressOut').textContent = fmt(state.press, 1) + ' атм';
    if ($('lvRho')) $('lvRho').textContent = fmt(rho(), 3) + ' г/л';
    if ($('lvMass')) $('lvMass').textContent = fmt(mass(), 3) + ' г';
    if ($('lvCmp')) $('lvCmp').textContent = fmt(29 / 2, 1) + ' раза легче воздуха';
    if ($('lvCollect')) $('lvCollect').textContent = 'вытеснением воздуха';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: rho() * 10, xLabel: 'V, л', yLabel: 'm, г' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, 10, function (v) { return rho() * v; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(state.vol), g.yOf(mass()), 'm=' + fmt(mass(), 3), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 1.0, 0] });
    if (!lab) return;
    parts.tube = lab.addCylinder({ radius: 0.7, height: 2.4, color: 0x94a3b8, y: 1.6, opacity: 0.2, transparent: true, openEnded: true });
    parts.base = lab.addCylinder({ radius: 1.2, height: 0.3, color: 0x94a3b8, y: 0.15 });
    for (var i = 0; i < 20; i++) parts.bubbles.push(lab.addSphere({ radius: 0.07, color: 0xe2e8f0, x: 0, y: 0.3, z: 0, opacity: 0.8, transparent: true }));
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
    for (var i = 0; i < parts.bubbles.length; i++) {
      var b = parts.bubbles[i];
      var cyc = (state.animT * 0.5 + i * 0.05) % 1;
      var a = state.animT * 1.2 + i;
      b.position.x = 0.4 * Math.sin(a);
      b.position.z = 0.4 * Math.cos(a);
      b.position.y = 0.3 + 2.6 * cyc;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
    C.setLabel(lab, parts.label, 'H₂ · ' + fmt(rho(), 3) + ' г/л', 0, 3.0, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rVol', function (v) { state.vol = v; update(); });
    C.range('rPress', function (v) { state.press = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
