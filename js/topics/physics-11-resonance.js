/* Физика 11 — Свободные и вынужденные колебания. Резонанс. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 1.0, b: 1.0, c: 0.1, mode: 'резонанс', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function amp(nu) {
    var w = 2 * Math.PI * Math.max(0.01, nu);
    var w0 = 2 * Math.PI * Math.max(0.1, state.b);
    var bb = Math.max(0.02, state.c);
    return 1 / Math.sqrt(Math.pow(w0 * w0 - w * w, 2) + Math.pow(2 * bb * w, 2));
  }
  function peakAmp() {
    var w0 = 2 * Math.PI * Math.max(0.1, state.b);
    return 1 / (2 * Math.max(0.02, state.c) * w0);
  }

  function drawGraph(ctx, w, h, c) {
    var yM = peakAmp() * 1.25;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 10, yMin: 0, yMax: yM,
      xStep: 2, yStep: P.niceStep(yM / 4),
      xLabel: 'ν, Гц', yLabel: 'A',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 2); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.01, 10, amp, c.accent, 2.5, 220);
    var nu0 = Math.max(0.1, state.b);
    P.seg(ctx, g, nu0, 0, nu0, peakAmp(), '#f59e0b', 1.4);
    P.point(ctx, g, g.xOf(state.a), g.yOf(amp(state.a)), 'A=' + fmt(amp(state.a), 2), c.accent);
    P.formula(ctx, g, 'A(ν)=F/√((ω₀²−ω²)²+(2βω)²)', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 1) + ' Гц';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 1) + ' Гц';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 2);
    if ($('result')) $('result').textContent =
      'при ν = ' + fmt(state.a, 1) + ' Гц: A = ' + fmt(amp(state.a), 3) + '; ' +
      'резонанс при ν₀ = ' + fmt(state.b, 1) + ' Гц, A_max = ' + fmt(peakAmp(), 3) +
      ' (затухание β = ' + fmt(state.c, 2) + ')';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.0, target: [0, 2.8, 0] });
    if (!lab) return;
    parts.support = lab.addBox({ width: 3, height: 0.25, depth: 1.4, color: 0x94a3b8, x: 0, y: 5, z: 0 });
    parts.spring = lab.addCylinder({ radius: 0.12, height: 1, color: 0x38bdf8, x: 0, y: 4, z: 0 });
    parts.bob = lab.addBox({ width: 1.1, height: 1.1, depth: 1.1, color: 0x22c55e, x: 0, y: 2.6, z: 0 });
    parts.driver = lab.addBox({ width: 1.6, height: 0.2, depth: 1.2, color: 0xf59e0b, x: 0, y: 5.2, z: 0 });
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
    var wS = 2 * Math.PI * Math.max(0.1, state.a) * 0.5;
    var ratio = P.clamp(amp(state.a) / peakAmp(), 0, 1);
    var ampS = 0.2 + 1.8 * ratio;
    var disp = ampS * Math.sin(wS * state.animT);
    var len = P.clamp(2.4 - disp, 0.5, 4.6);
    parts.spring.scale.y = len;
    parts.spring.position.y = 5 - len / 2;
    parts.bob.position.y = 5 - len;
    parts.driver.position.y = 5.2 + 0.08 * Math.sin(wS * state.animT);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var ratio = P.clamp(amp(state.a) / peakAmp(), 0, 1);
    parts.bob.material.color.setHSL(0.33 * (1 - ratio), 0.75, 0.5);
    P.setLabel(lab, parts.label,
      'ν=' + fmt(state.a, 1) + ', ν₀=' + fmt(state.b, 1) + ' → A=' + fmt(amp(state.a), 2),
      0, 5.8, 0, 0.3);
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
