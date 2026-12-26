/* Физика 11 — Колебательный контур. Формула Томсона. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 10.0, b: 10.0, c: 0.0, mode: 'идеальный', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function LH() { return Math.max(1e-6, state.a / 1000); }
  function CF() { return Math.max(1e-9, state.b / 1e6); }
  function period() { return 2 * Math.PI * Math.sqrt(LH() * CF()); }
  function nu() { return 1 / period(); }
  function gamma() { return Math.max(0, state.c) / (2 * LH()); }
  function om() {
    var w0 = 1 / Math.sqrt(LH() * CF());
    return Math.sqrt(Math.max(0, w0 * w0 - gamma() * gamma()));
  }
  function NU0() { return 1 / (2 * Math.PI * Math.sqrt(0.01 * 1e-5)); }

  function drawGraph(ctx, w, h, c) {
    var T = Math.max(1e-6, period()), tMax = T * 3, yM = 1.15;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tMax, yMin: -yM, yMax: yM,
      xStep: P.niceStep(tMax / 4), yStep: P.niceStep(2 * yM / 4),
      xLabel: 't, с', yLabel: 'q, i',
      xFmt: function (v) { return fmt(v, 4); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    var w0 = om(), gm = gamma();
    var qf = function (t) { return Math.exp(-gm * t) * Math.cos(w0 * t); };
    var inf = function (t) { return -Math.exp(-gm * t) * Math.sin(w0 * t); };
    P.curve(ctx, g, 0, tMax, qf, c.accent, 2.5, 200);
    P.curve(ctx, g, 0, tMax, inf, '#22c55e', 2.0, 200);
    P.formula(ctx, g, 'q=q₀cos(ωt), i=−q₀ω·sin(ωt)', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 1) + ' мГн';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 1) + ' мкФ';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 1) + ' Ом';
    var T = period();
    if ($('result')) $('result').textContent =
      'T = 2π√(LC) = ' + fmt(T, 4) + ' с; ν = ' + fmt(nu(), 1) + ' Гц (L = ' +
      fmt(state.a, 1) + ' мГн, C = ' + fmt(state.b, 1) + ' мкФ)';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.5, 0] });
    if (!lab) return;
    parts.plateL = lab.addBox({ width: 0.16, height: 1.8, depth: 1.8, color: 0x94a3b8, x: -1.4, y: 2, z: 0 });
    parts.plateR = lab.addBox({ width: 0.16, height: 1.8, depth: 1.8, color: 0x94a3b8, x: 1.4, y: 2, z: 0 });
    parts.charge = lab.addSphere({ radius: 0.32, color: 0x4f46e5, x: 0, y: 2, z: 0 });
    parts.coil = lab.addTorus({ radius: 0.9, tube: 0.16, color: 0xf59e0b, x: 0, y: 0, z: 0, rx: Math.PI / 2 });
    parts.wire = lab.addLine([[-1.4, 2, 0], [-1.4, 0, 0], [0, 0, 0]], { color: 0x64748b, opacity: 0.7 });
    parts.wire2 = lab.addLine([[1.4, 2, 0], [1.4, 0, 0], [0, 0, 0]], { color: 0x64748b, opacity: 0.7 });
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
    var wS = 2 * Math.PI * (nu() / NU0()) * 0.5;
    var decay = Math.exp(-Math.max(0, state.c) * 0.05 * state.animT);
    var q = decay * Math.cos(wS * state.animT);
    var i = -decay * Math.sin(wS * state.animT);
    parts.charge.position.x = 1.15 * q;
    var m = parts.charge.material;
    if (m && m.emissive) {
      m.emissiveIntensity = 0.3 + 1.2 * Math.abs(q);
      m.opacity = 1;
    }
    parts.charge.material.color.setHSL(0.55 - 0.55 * Math.abs(q), 0.7, 0.5);
    parts.coil.rotation.z += i * 0.05;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label,
      state.mode + ': T=' + fmt(period(), 4) + ' с, ν=' + fmt(nu(), 1) + ' Гц' +
      (state.c > 0 ? ', R=' + fmt(state.c, 1) + ' Ом' : ''),
      0, 4.0, 0, 0.3);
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
