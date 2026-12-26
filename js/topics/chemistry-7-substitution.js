/* Химия 7 — Реакция замещения. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var METALS = {
    Zn: { name: 'цинк', m: 65, eq: 'Zn + 2HCl → ZnCl₂ + H₂' },
    Fe: { name: 'железо', m: 56, eq: 'Fe + 2HCl → FeCl₂ + H₂' },
    Mg: { name: 'магний', m: 24, eq: 'Mg + 2HCl → MgCl₂ + H₂' }
  };
  var state = { metal: 'Zn', mass: 6.5, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, bubbles: [] };
  var graph = null;

  function nMetal() { return state.mass / METALS[state.metal].m; }
  function vH2() { return nMetal() * 22.4; }

  function update() {
    if ($('rMassOut')) $('rMassOut').textContent = fmt(state.mass, 1) + ' г';
    var d = METALS[state.metal];
    if ($('lvEq')) $('lvEq').textContent = d.eq;
    if ($('lvN')) $('lvN').textContent = fmt(nMetal(), 4) + ' моль';
    if ($('lvV')) $('lvV').textContent = fmt(vH2(), 3) + ' л';
    if ($('lvType')) $('lvType').textContent = 'замещение';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var d = METALS[state.metal];
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 20, xStep: 5, yMin: 0, yMax: (20 / d.m) * 22.4, xLabel: 'm(металла), г', yLabel: 'V(H₂), л' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, 20, function (x) { return (x / d.m) * 22.4; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(state.mass), g.yOf(vH2()), 'V=' + fmt(vH2(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.tube = lab.addCylinder({ radius: 0.7, height: 2.2, color: 0x94a3b8, y: 1.1, opacity: 0.2, transparent: true, openEnded: true });
    parts.liquid = lab.addCylinder({ radius: 0.6, height: 1.2, color: 0xfbbf24, y: 0.6, opacity: 0.45, transparent: true });
    parts.metal = lab.addBox({ width: 0.8, height: 0.3, depth: 0.8, color: 0x9ca3af, y: 0.25 });
    for (var i = 0; i < 18; i++) parts.bubbles.push(lab.addSphere({ radius: 0.06, color: 0xffffff, x: 0, y: 0.4, z: 0, opacity: 0.8, transparent: true }));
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
      var cyc = (state.animT * 0.6 + i * 0.06) % 1;
      var a = state.animT * 1.3 + i;
      b.position.x = 0.35 * Math.sin(a);
      b.position.z = 0.35 * Math.cos(a);
      b.position.y = 0.3 + 1.6 * cyc;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
    C.setLabel(lab, parts.label, METALS[state.metal].eq, 0, 2.4, 0, 0.24);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selMetal', function (v) { state.metal = v; update(); });
    C.range('rMass', function (v) { state.mass = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
