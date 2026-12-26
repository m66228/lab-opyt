/* Химия 7 — Взаимодействие с активными металлами. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { mass: 4.6, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, bubbles: [] };
  var graph = null;

  function nNa() { return state.mass / 23; }
  function vH2() { return nNa() / 2 * 22.4; }

  function update() {
    if ($('rMassOut')) $('rMassOut').textContent = fmt(state.mass, 1) + ' г';
    if ($('lvEq')) $('lvEq').textContent = '2Na + 2H₂O → 2NaOH + H₂';
    if ($('lvN')) $('lvN').textContent = fmt(nNa(), 4) + ' моль';
    if ($('lvV')) $('lvV').textContent = fmt(vH2(), 3) + ' л';
    if ($('lvObs')) $('lvObs').textContent = 'бурная реакция, малиновый цвет';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 9.2, xStep: 2.3, yMin: 0, yMax: (9.2 / 23) / 2 * 22.4, xLabel: 'm(Na), г', yLabel: 'V(H₂), л' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, 9.2, function (x) { return (x / 23) / 2 * 22.4; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(state.mass), g.yOf(vH2()), 'V=' + fmt(vH2(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.beaker = lab.addCylinder({ radius: 1.0, height: 2.0, color: 0x94a3b8, y: 1.0, opacity: 0.2, transparent: true, openEnded: true });
    parts.liquid = lab.addCylinder({ radius: 0.9, height: 1.2, color: 0x60a5fa, y: 0.6, opacity: 0.5, transparent: true });
    parts.na = lab.addSphere({ radius: 0.35, color: 0xf59e0b, x: 0, y: 1.3 });
    for (var i = 0; i < 20; i++) parts.bubbles.push(lab.addSphere({ radius: 0.06, color: 0xffffff, x: 0, y: 0.4, z: 0, opacity: 0.8, transparent: true }));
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
    // na moves on surface
    parts.na.position.x = 0.3 * Math.sin(state.animT * 2);
    parts.na.position.z = 0.3 * Math.cos(state.animT * 2);
    parts.na.position.y = 1.3 + 0.05 * Math.sin(state.animT * 4);
    // liquid color turns pink gradually
    var p = Math.min(1, state.animT / 2);
    var col = p < 0.5 ? 0x60a5fa : 0xec4899;
    parts.liquid.material.color.setHex(col);
    for (var i = 0; i < parts.bubbles.length; i++) {
      var b = parts.bubbles[i];
      var cyc = (state.animT * 0.8 + i * 0.05) % 1;
      var a = state.animT * 1.5 + i;
      b.position.x = 0.5 * Math.sin(a);
      b.position.z = 0.5 * Math.cos(a);
      b.position.y = 0.3 + 1.8 * cyc;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, 'NaOH + H₂', 0, 2.4, 0, 0.28);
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
