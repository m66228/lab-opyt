/* Физика 11 — Звуковые волны. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 440.0, b: 0.78, c: 340.0, mode: 'воздух', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, dots: [], xs: [] };
  var graph = null;

  function speedOf() { return state.a * state.b; }
  function syncSlider(id, val) {
    var el = $(id);
    if (el) el.value = String(P.clamp(val, Number(el.min) || 0.1, Number(el.max) || 10));
  }

  function drawGraph(ctx, w, h, c) {
    var lam = Math.max(0.1, state.b), tMax = lam * 3, yM = 0.65;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tMax, yMin: -yM, yMax: yM,
      xStep: P.niceStep(tMax / 4), yStep: P.niceStep(2 * yM / 4),
      xLabel: 'x, м', yLabel: 's, м',
      xFmt: function (v) { return fmt(v, 2); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, tMax, function (x) { return 0.5 * Math.sin(2 * Math.PI * x / lam); }, c.accent, 2.5, 180);
    P.seg(ctx, g, 0, 0, tMax, 0, c.line, 1);
    P.formula(ctx, g, 'v = λ·ν = ' + fmt(state.b, 2) + '·' + fmt(state.a, 0) + ' = ' + fmt(speedOf(), 1) + ' м/с', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 0) + ' Гц';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 2) + ' м';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 0) + ' м/с';
    if ($('result')) $('result').textContent =
      'v = λ·ν = ' + fmt(state.b, 2) + '·' + fmt(state.a, 0) + ' = ' + fmt(speedOf(), 1) +
      ' м/с (' + state.mode + ': ≈' + fmt(state.c, 0) + ' м/с)';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.45, phi: 1.05, target: [0, 0.6, 0] });
    if (!lab) return;
    var N = 61, i;
    for (i = 0; i < N; i++) {
      var x = -5 + 10 * i / (N - 1);
      parts.xs.push(x);
      parts.dots.push(lab.addSphere({ radius: 0.13, color: 0x38bdf8, x: x, y: 0.6, z: 0 }));
    }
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
    var lam = Math.max(0.1, state.b), k = 2 * Math.PI / lam;
    var ph = 2 * Math.PI * (Math.max(0.1, state.a) / 440) * state.animT * 2;
    var A = 0.35, i;
    for (i = 0; i < parts.dots.length; i++) {
      var x = parts.xs[i], d = parts.dots[i];
      d.position.x = x + A * Math.sin(k * x - ph);
      d.position.y = 0.6;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var col = state.mode === 'вода' ? 0x06b6d4 : 0x38bdf8, i;
    for (i = 0; i < parts.dots.length; i++) parts.dots[i].material.color.setHex(col);
    P.setLabel(lab, parts.label,
      state.mode + ': ν=' + fmt(state.a, 0) + ' Гц, λ=' + fmt(state.b, 2) + ' м, v=' + fmt(speedOf(), 1) + ' м/с',
      0, 2.4, 0, 0.3);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; state.b = state.c / Math.max(0.1, state.a); syncSlider('bRange', state.b); update(); });
    P.range('bRange', function (v) { state.b = v; state.c = state.b * state.a; syncSlider('cRange', state.c); update(); });
    P.range('cRange', function (v) { state.c = v; state.b = state.c / Math.max(0.1, state.a); syncSlider('bRange', state.b); update(); });
    P.chosen('modeSelect', function (v) {
      state.mode = v;
      state.c = v === 'вода' ? 680 : 340;
      state.b = state.c / Math.max(0.1, state.a);
      syncSlider('cRange', state.c); syncSlider('bRange', state.b);
      update();
    });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
