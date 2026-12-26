/* Химия 7 — Реакции горения. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var DATA = {
    C: { eq: 'C + O₂ → CO₂', heat: 393, prod: 'CO₂' },
    CH4: { eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', heat: 802, prod: 'CO₂, H₂O' },
    H2: { eq: '2H₂ + O₂ → 2H₂O', heat: 242, prod: 'H₂O' },
    C2H5OH: { eq: 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O', heat: 1370, prod: 'CO₂, H₂O' }
  };
  var state = { fuel: 'C', time: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, heat: [] };
  var graph = null;

  function progress() { var dur = Math.max(0.5, state.time); return Math.min(1, state.animT / dur); }

  function update() {
    if ($('rTimeOut')) $('rTimeOut').textContent = fmt(state.time, 1) + ' с';
    var d = DATA[state.fuel];
    if ($('lvEq')) $('lvEq').textContent = d.eq;
    if ($('lvQ')) $('lvQ').textContent = fmt(d.heat, 0) + ' кДж/моль';
    if ($('lvProd')) $('lvProd').textContent = d.prod;
    if ($('lvSign')) $('lvSign').textContent = 'тепло и свет';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var dur = Math.max(0.5, state.time);
    var d = DATA[state.fuel];
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: dur / 4 || 1, yMin: 0, yMax: d.heat, xLabel: 't, с', yLabel: 'Q, кДж' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, dur, function (t) { return d.heat * (t / dur); }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(d.heat * progress()), 'Q=' + fmt(d.heat * progress(), 0), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.fuel = lab.addBox({ width: 1.2, height: 0.6, depth: 1.2, color: 0x374151, y: 0.3 });
    parts.flame = lab.addCone({ radius: 0.45, height: 1.0, color: 0xf97316, y: 1.3 });
    for (var i = 0; i < 16; i++) parts.heat.push(lab.addSphere({ radius: 0.05, color: 0xfbbf24, x: 0, y: 0.6, z: 0, opacity: 0.8, transparent: true }));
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
    parts.flame.visible = p < 0.98;
    var flick = 1 + 0.25 * Math.sin(state.animT * 30);
    parts.flame.scale.setScalar(flick);
    parts.flame.material.color.setHex(Math.random() > 0.5 ? 0xf97316 : 0xfbbf24);
    parts.flame.position.y = 1.3 + 0.1 * Math.sin(state.animT * 4);
    for (var i = 0; i < parts.heat.length; i++) {
      var h = parts.heat[i];
      h.visible = p > 0.05;
      var a = state.animT * 1.5 + i;
      h.position.x = 0.8 * Math.sin(a);
      h.position.z = 0.8 * Math.cos(a);
      h.position.y = 0.6 + 1.6 * ((state.animT * 0.5 + i * 0.06) % 1);
    }
    parts.fuel.scale.y = Math.max(0.3, 1 - 0.4 * p);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, DATA[state.fuel].eq, 0, 2.6, 0, 0.24);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selFuel', function (v) { state.fuel = v; update(); });
    C.range('rTime', function (v) { state.time = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
