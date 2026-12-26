/* Физика 11 — Поляризация. Закон Малюса I = I₀·cos²α. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 30, I0: 1, c: 60, mode: 'Малюс', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function deg(d) { return d * Math.PI / 180; }
  function I1(a) { var co = Math.cos(deg(a)); return state.I0 * co * co; }
  function I2(a) { var co = Math.cos(deg(state.c - a)); return I1(a) * co * co; }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(0.2, state.I0);
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 90, xStep: 15, yMin: 0, yMax: yMax, xLabel: 'α, °', yLabel: 'I', yFmt: function (v) { return fmt(v, 2); } });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 90, function (x) { return I1(x); }, c.accent, 2.5, 140);
    P.curve(ctx, g, 0, 90, function (x) { return I2(x); }, '#10b981', 2, 140);
    P.point(ctx, g, g.xOf(state.a), g.yOf(I1(state.a)), 'I', c.accent);
    P.point(ctx, g, g.xOf(state.a), g.yOf(I2(state.a)), 'I₂', '#10b981');
    P.formula(ctx, g, 'I = I₀·cos²α', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 1);
    if ($('bOut')) $('bOut').textContent = fmt(state.I0, 2);
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 1);
    if ($('result')) {
      $('result').textContent = 'I = I₀·cos²α = ' + fmt(state.I0, 2) + '·cos²' + fmt(state.a, 1) + '° = ' +
        fmt(I1(state.a), 3) + '; после анализатора I₂ = ' + fmt(I2(state.a), 3);
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.15, target: [0, 0, 0.5] });
    if (!lab) return;
    parts.ring1 = lab.addTorus({ radius: 1, tube: 0.06, color: 0x64748b, x: 0, y: 0, z: 0 });
    parts.rod1 = lab.addBox({ width: 2, height: 0.05, depth: 0.05, color: 0x0f172a, x: 0, y: 0, z: 0 });
    parts.ring2 = lab.addTorus({ radius: 1, tube: 0.06, color: 0x64748b, x: 0, y: 0, z: 1.5 });
    parts.rod2 = lab.addBox({ width: 2, height: 0.05, depth: 0.05, color: 0x0f172a, x: 0, y: 0, z: 1.5 });
    parts.inBeam = lab.addCylinder({ radius: 0.09, height: 1.6, color: 0xfbbf24, emissive: 0xf59e0b, rx: Math.PI / 2, x: 0, y: 0, z: -0.8, opacity: 0.85, transparent: true });
    parts.beam = lab.addCylinder({ radius: 0.12, height: 2.2, color: 0xfbbf24, emissive: 0xf59e0b, rx: Math.PI / 2, x: 0, y: 0, z: 1.2, opacity: 0.6, transparent: true });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      var p = 0.85 + 0.15 * Math.sin(state.animT * 4);
      if (parts.beam.material) parts.beam.material.opacity = P.clamp(state.I0 > 0 ? I2(state.a) / state.I0 : 0, 0.05, 0.95) * p;
    });
    applyScene();
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    parts.rod1.rotation.z = deg(state.a);
    parts.rod2.rotation.z = deg(state.c);
    if (parts.beam.material) parts.beam.material.opacity = P.clamp(state.I0 > 0 ? I2(state.a) / state.I0 : 0, 0.05, 0.95);
    if (parts.inBeam.material) parts.inBeam.material.opacity = P.clamp(state.I0 / 10 + 0.2, 0.2, 0.95);
    P.setLabel(lab, parts.label, 'α = ' + fmt(state.a, 1) + '°, I = ' + fmt(I1(state.a), 3) + ', I₂ = ' + fmt(I2(state.a), 3), 0, 1.6, 0, 0.28);
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.I0 = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
