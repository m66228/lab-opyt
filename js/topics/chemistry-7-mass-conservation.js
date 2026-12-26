/* Химия 7 — Закон сохранения массы. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { mC: 12, mO2: 32, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, left: [], right: [] };
  var graph = null;

  function total() { return state.mC + state.mO2; }
  function p() { var dur = 2; return Math.min(1, state.animT / dur); }

  function update() {
    if ($('rCOut')) $('rCOut').textContent = fmt(state.mC, 0) + ' г';
    if ($('rO2Out')) $('rO2Out').textContent = fmt(state.mO2, 0) + ' г';
    if ($('lvBefore')) $('lvBefore').textContent = fmt(total(), 0) + ' г';
    if ($('lvAfter')) $('lvAfter').textContent = fmt(total(), 0) + ' г';
    if ($('lvEq')) $('lvEq').textContent = 'C + O₂ → CO₂';
    var ratio = state.mC / 12, need = ratio * 32;
    if ($('lvCheck')) $('lvCheck').textContent = state.mO2 >= need - 0.5 ? 'массы равны' : 'O₂ недостаточно';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 3, xStep: 1, yMin: 0, yMax: total() * 1.2, xLabel: 'компонент', yLabel: 'масса, г', xFmt: function (v) { return v === 1 ? 'C' : v === 2 ? 'O₂' : v === 3 ? 'CO₂' : ''; } });
    if (g.plotW <= 10) return;
    var vals = [state.mC, state.mO2, total()];
    var cols = [0x22c55e, 0xef4444, 0x3b82f6];
    for (var i = 0; i < 3; i++) {
      var x = i + 1;
      ctx.fillStyle = '#' + cols[i].toString(16).padStart(6, '0');
      ctx.fillRect(g.xOf(x) - 14, g.yOf(vals[i]), 28, g.yOf(0) - g.yOf(vals[i]));
    }
    C.formula(ctx, g, 'm(до) = m(после) = ' + fmt(total(), 0) + ' г', c.strong);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 0.8, 0] });
    if (!lab) return;
    // beam
    lab.addBox({ width: 4.4, height: 0.2, depth: 0.4, color: 0x94a3b8, y: 1.6 });
    lab.addCylinder({ radius: 0.15, height: 1.6, color: 0x94a3b8, y: 0.8 });
    // pans
    parts.panL = lab.addCylinder({ radius: 1.1, height: 0.12, color: 0xcbd5e1, x: -1.8, y: 1.5 });
    parts.panR = lab.addCylinder({ radius: 1.1, height: 0.12, color: 0xcbd5e1, x: 1.8, y: 1.5 });
    // reactant spheres
    for (var i = 0; i < 12; i++) parts.left.push(lab.addSphere({ radius: 0.12, color: i < 4 ? 0x22c55e : 0xef4444, x: -1.8, y: 1.7, z: 0 }));
    for (var i = 0; i < 12; i++) parts.right.push(lab.addSphere({ radius: 0.14, color: 0x3b82f6, x: 1.8, y: 1.7, z: 0 }));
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
    var pp = p();
    // left spheres: first 4 C, rest O2
    for (var i = 0; i < parts.left.length; i++) {
      var visible = i < Math.round(12 * (1 - pp));
      parts.left[i].visible = visible;
      if (visible) {
        var ang = i * 0.9;
        parts.left[i].position.x = -1.8 + 0.6 * Math.sin(ang);
        parts.left[i].position.z = 0.6 * Math.cos(ang);
        parts.left[i].position.y = 1.7 + 0.1 * Math.sin(state.animT * 2 + i);
      }
    }
    for (var i = 0; i < parts.right.length; i++) {
      var visible = i < Math.round(12 * pp);
      parts.right[i].visible = visible;
      if (visible) {
        var ang = i * 0.9;
        parts.right[i].position.x = 1.8 + 0.6 * Math.sin(ang);
        parts.right[i].position.z = 0.6 * Math.cos(ang);
        parts.right[i].position.y = 1.7 + 0.1 * Math.sin(state.animT * 2 + i);
      }
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, 'm(до) = m(после)', 0, 2.2, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rC', function (v) { state.mC = v; update(); });
    C.range('rO2', function (v) { state.mO2 = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
