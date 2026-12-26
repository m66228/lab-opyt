/* Физика 11 — Превращения энергии при колебаниях. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 0.1, b: 0.5, c: 50.0, mode: 'энергия', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function energy() { return 0.5 * Math.max(0.1, state.c) * Math.max(0.1, state.a) * Math.max(0.1, state.a); }
  function period() { return 2 * Math.PI * Math.sqrt(Math.max(0.05, state.b) / Math.max(0.1, state.c)); }
  function omega() { return 2 * Math.PI / Math.max(0.05, period()); }

  function drawGraph(ctx, w, h, c) {
    var T = Math.max(0.05, period()), Em = Math.max(1e-9, energy());
    var tMax = T * 2, yM = Em * 1.15;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tMax, yMin: 0, yMax: yM,
      xStep: P.niceStep(tMax / 4), yStep: P.niceStep(yM / 4),
      xLabel: 't, с', yLabel: 'E, Дж',
      xFmt: function (v) { return fmt(v, 1); }, yFmt: function (v) { return fmt(v, Em < 1 ? 3 : 1); }
    });
    if (g.plotW <= 10) return;
    var w0 = omega();
    var c2 = function (t) { var s = Math.cos(w0 * t); return Em * s * s; };
    var s2 = function (t) { var s = Math.sin(w0 * t); return Em * s * s; };
    P.curve(ctx, g, 0, tMax, c2, c.accent, 2.5, 160);
    P.curve(ctx, g, 0, tMax, s2, '#22c55e', 2.5, 160);
    P.curve(ctx, g, 0, tMax, function () { return Em; }, c.text, 1.6, 4);
    P.formula(ctx, g, 'Eк=E·cos²(ωt), Eп=E·sin²(ωt), E=const', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 2) + ' м';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 2) + ' кг';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 1) + ' Н/м';
    var E = energy(), T = period();
    if ($('result')) $('result').textContent =
      'E = ½kA² = ' + fmt(E, 4) + ' Дж; T = 2π√(m/k) = ' + fmt(T, 3) + ' с; ' +
      'v_max = A√(k/m) = ' + fmt(state.a * Math.sqrt(state.c / Math.max(0.05, state.b)), 3) + ' м/с';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.0, target: [0.5, 2.6, 0] });
    if (!lab) return;
    parts.support = lab.addBox({ width: 2.6, height: 0.25, depth: 1.4, color: 0x94a3b8, x: -1.2, y: 5, z: 0 });
    parts.spring = lab.addCylinder({ radius: 0.12, height: 1, color: 0x38bdf8, x: -1.2, y: 4, z: 0 });
    parts.bob = lab.addBox({ width: 1.1, height: 1.1, depth: 1.1, color: 0x4f46e5, x: -1.2, y: 2.6, z: 0 });
    parts.base = lab.addBox({ width: 1.0, height: 0.2, depth: 1.0, color: 0x64748b, x: 2, y: 0.1, z: 0 });
    parts.bar = lab.addBox({ width: 0.7, height: 1, depth: 0.7, color: 0x22c55e, x: 2, y: 0.5, z: 0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      P.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var amp = 0.3 + 1.4 * P.clamp(state.a, 0.1, 10) / 10;
    var disp = amp * Math.sin(omega() * state.animT);
    var len = P.clamp(2.4 - disp, 0.6, 4.4);
    parts.spring.scale.y = len / 1;
    parts.spring.position.y = 5 - len / 2;
    parts.bob.position.y = 5 - len;
    parts.bob.rotation.y += 0.012;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var ratio = P.clamp((Math.log10(Math.max(1e-9, energy())) + 3.5) / 7.2, 0, 1);
    var h = 0.15 + ratio * 3.85;
    parts.bar.scale.y = h;
    parts.bar.position.y = 0.2 + h / 2;
    parts.bar.material.color.setHSL(0.55 * (1 - ratio), 0.7, 0.5);
    parts.bob.material.color.setHSL(0.55 * (1 - ratio), 0.7, 0.5);
    P.setLabel(lab, parts.label, 'E = ' + fmt(energy(), 4) + ' Дж', 2, 4.6, 0, 0.3);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
