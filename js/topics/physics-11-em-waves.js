/* Физика 11 — Электромагнитные волны. Шкала. c = λν */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 1.0, b: 1.0, c: 300000000.0, mode: 'радио', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, E: [], B: [], xs: [] };
  var graph = null;

  function nu() { return state.c / Math.max(0.01, state.a); }

  function modeColors(mode) {
    if (mode === 'видимый') return { e: 0xfacc15, b: 0x38bdf8 };
    if (mode === 'рентген') return { e: 0xa78bfa, b: 0xf472b6 };
    return { e: 0xef4444, b: 0x22c55e };
  }

  function drawGraph(ctx, w, h, c) {
    var lam = Math.max(0.3, state.a), xMax = lam * 3;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: xMax, yMin: -1.1, yMax: 1.1,
      xStep: P.niceStep(xMax / 4), yStep: P.niceStep(2.2 / 4),
      xLabel: 'x, м', yLabel: 'E, B',
      xFmt: function (v) { return fmt(v, 1); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    var kk = 2 * Math.PI / lam;
    P.seg(ctx, g, 0, 0, xMax, 0, c.line, 1);
    P.curve(ctx, g, 0, xMax, function (x) { return Math.sin(kk * x); }, c.accent, 2.5, 220);
    P.curve(ctx, g, 0, xMax, function (x) { return 0.6 * Math.sin(kk * x); }, '#22c55e', 2.0, 220);
    P.formula(ctx, g, 'E и B колеблются в фазе, E ⟂ B ⟂ v', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 1) + ' м';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 1);
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 0) + ' м/с';
    if ($('result')) $('result').textContent =
      'ν = c/λ = ' + fmt(state.c, 0) + '/' + fmt(state.a, 1) + ' = ' + fmt(nu(), 0) + ' Гц (≈ ' +
      fmt(nu() / 1e9, 3) + ' ГГц); диапазон: ' + state.mode;
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.5, phi: 1.05, target: [0, 0, 0] });
    if (!lab) return;
    var N = 61, i;
    for (i = 0; i < N; i++) {
      var x = -5 + 10 * i / (N - 1);
      parts.xs.push(x);
      parts.E.push(lab.addSphere({ radius: 0.12, color: 0xef4444, x: x, y: 0, z: 0 }));
      parts.B.push(lab.addSphere({ radius: 0.12, color: 0x22c55e, x: x, y: 0, z: 0 }));
    }
    parts.axis = lab.addLine([[-5, 0, 0], [5, 0, 0]], { color: 0x64748b, opacity: 0.6 });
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
    var vl = Math.max(0.6, state.a), kk = 2 * Math.PI / vl;
    var wS = (state.c / 3e8) * (0.8 + Math.max(0.1, state.b) * 0.4);
    var ph = wS * state.animT, A = 0.9, i;
    for (i = 0; i < parts.E.length; i++) {
      var s = A * Math.sin(kk * parts.xs[i] - ph);
      parts.E[i].position.y = s;
      parts.B[i].position.z = s;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var col = modeColors(state.mode), i;
    for (i = 0; i < parts.E.length; i++) {
      parts.E[i].material.color.setHex(col.e);
      parts.B[i].material.color.setHex(col.b);
    }
    P.setLabel(lab, parts.label,
      state.mode + ': λ=' + fmt(state.a, 1) + ' м, ν=' + fmt(nu() / 1e9, 3) + ' ГГц', 0, 3.0, 0, 0.3);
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
