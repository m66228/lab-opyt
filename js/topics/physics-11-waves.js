/* Физика 11 — Распространение колебаний в упругой среде. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 1.0, b: 2.0, c: 3.0, mode: 'поперечная', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, dots: [], xs: [] };
  var graph = null;

  function speed() { return state.a * state.b; }

  function syncSlider(id, val) {
    var el = $(id);
    if (el) el.value = String(P.clamp(val, Number(el.min) || 0.1, Number(el.max) || 10));
  }

  function drawGraph(ctx, w, h, c) {
    var lam = Math.max(0.1, state.a), tMax = lam * 3, yM = 0.65;
    var lon = state.mode === 'продольная';
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tMax, yMin: -yM, yMax: yM,
      xStep: P.niceStep(tMax / 4), yStep: P.niceStep(2 * yM / 4),
      xLabel: 'x, м', yLabel: lon ? 'Δρ/ρ' : 'y, м',
      xFmt: function (v) { return fmt(v, 1); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    var k = 2 * Math.PI / lam;
    P.seg(ctx, g, 0, 0, tMax, 0, c.line, 1);
    if (lon) {
      // Продольная: смещение u и сжатие (плотность) сдвинуты на 90°.
      P.curve(ctx, g, 0, tMax, function (x) { return 0.5 * Math.sin(k * x); }, c.accent, 2.0, 180);
      P.curve(ctx, g, 0, tMax, function (x) { return -0.5 * Math.cos(k * x); }, '#f59e0b', 2.5, 180);
      P.formula(ctx, g, 'u = A·sin(kx),  Δρ/ρ = –A·cos(kx)  (сжатия вдоль v)', c.strong);
    } else {
      P.curve(ctx, g, 0, tMax, function (x) { return 0.5 * Math.sin(k * x); }, c.accent, 2.5, 180);
      P.formula(ctx, g, 'y = A·sin(kx)  (смещение ⟂ v)', c.strong);
    }
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 2) + ' м';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 2) + ' Гц';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 2) + ' м/с';
    if ($('result')) $('result').textContent =
      'v = λ·ν = ' + fmt(state.a, 2) + '·' + fmt(state.b, 2) + ' = ' + fmt(speed(), 2) +
      ' м/с; T = 1/ν = ' + fmt(1 / Math.max(0.1, state.b), 3) + ' с; ' +
      (state.mode === 'продольная'
        ? 'продольная: частицы колеблются вдоль v'
        : 'поперечная: частицы колеблются ⟂ v');
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.45, phi: 1.05, target: [0, 0.6, 0] });
    if (!lab) return;
    var N = 41, i;
    for (i = 0; i < N; i++) {
      var x = -5 + 10 * i / (N - 1);
      parts.xs.push(x);
      parts.dots.push(lab.addSphere({ radius: 0.16, color: 0x38bdf8, x: x, y: 0.6, z: 0 }));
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
    var lam = Math.max(0.1, state.a), k = 2 * Math.PI / lam;
    var ph = 2 * Math.PI * Math.max(0.1, state.b) * state.animT * 0.5;
    var A = 0.8, trans = state.mode !== 'продольная', i;
    for (i = 0; i < parts.dots.length; i++) {
      var x = parts.xs[i], s = A * Math.sin(k * x - ph), d = parts.dots[i];
      if (trans) { d.position.x = x; d.position.y = 0.6 + s; }
      else { d.position.x = x + s * 0.9; d.position.y = 0.6; }
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var col = state.mode === 'продольная' ? 0xf59e0b : 0x38bdf8, i;
    for (i = 0; i < parts.dots.length; i++) parts.dots[i].material.color.setHex(col);
    P.setLabel(lab, parts.label,
      state.mode + ': λ=' + fmt(state.a, 1) + ' м, ν=' + fmt(state.b, 1) + ' Гц, v=' + fmt(speed(), 2) + ' м/с',
      0, 2.4, 0, 0.3);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; state.c = speed(); syncSlider('cRange', state.c); update(); });
    P.range('bRange', function (v) { state.b = v; state.c = speed(); syncSlider('cRange', state.c); update(); });
    P.range('cRange', function (v) { state.c = v; state.a = P.clamp(v / Math.max(0.1, state.b), 0.1, 10); syncSlider('aRange', state.a); update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
