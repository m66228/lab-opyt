/* Физика 11 — Отражение света. Плоское зеркало. Закон α = β. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 45, b: 45, c: 1.0, mode: 'плоское зеркало', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function drawGraph(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 90, xStep: 15, yMin: 0, yMax: 90, xLabel: 'α, °', yLabel: 'β, °' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 90, function (x) { return x; }, c.accent, 2.5, 120);
    P.seg(ctx, g, state.a, 0, state.a, 90, c.line, 1);
    P.point(ctx, g, g.xOf(state.a), g.yOf(state.a), 'β = α', c.accent);
    if (Math.abs(state.b - state.a) > 0.01) {
      P.point(ctx, g, g.xOf(state.a), g.yOf(state.b), 'β = ' + fmt(state.b, 1) + '°', '#ef4444');
    }
    P.formula(ctx, g, 'β = α', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 1);
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 1);
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 1);
    if ($('result')) {
      var same = Math.abs(state.b - state.a) < 0.01;
      $('result').textContent = 'α = ' + fmt(state.a, 1) + '°, β = ' + fmt(state.b, 1) +
        '° → β ' + (same ? '= α' : '≠ α');
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function rays() {
    var a = state.a * Math.PI / 180, b = state.b * Math.PI / 180;
    var L = 1.5 + state.c * 0.9;
    return {
      A: [-Math.cos(a) * L, Math.sin(a) * L, 0],
      O: [0, 0, 0],
      B: [Math.cos(b) * L, Math.sin(b) * L, 0],
      L: L
    };
  }

  function setLine(key, pts, color, opacity) {
    if (parts[key]) lab.remove(parts[key]);
    parts[key] = lab.addLine(pts, { color: color, opacity: opacity == null ? 1 : opacity });
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.35, phi: 1.15, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.mirror = lab.addBox({ width: 0.08, height: 5, depth: 3.2, color: 0x94a3b8, x: 0, y: 0, z: 0, metalness: 0.6, roughness: 0.15 });
    parts.dot = lab.addSphere({ radius: 0.13, color: 0xfbbf24, emissive: 0xf59e0b, x: -1, y: 1, z: 0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate();
    });
    applyScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var r = rays();
    var total = 2 * r.L;
    var s = (state.animT * 2.4) % total;
    var x, y;
    if (s < r.L) {
      var t = s / r.L;
      x = r.A[0] * (1 - t); y = r.A[1] * (1 - t);
    } else {
      var t2 = (s - r.L) / r.L;
      x = r.B[0] * t2; y = r.B[1] * t2;
    }
    parts.dot.position.set(x, y, 0);
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var r = rays();
    setLine('inc', [r.A, r.O], 0xef4444);
    setLine('refl', [r.O, r.B], 0x22c55e);
    setLine('norm', [[0, 0, 0], [-1.1, 0, 0]], 0x64748b, 0.7);
    P.setLabel(lab, parts.label, 'α = ' + fmt(state.a, 1) + '°, β = ' + fmt(state.b, 1) + '°', 0, 3.2, 0, 0.3);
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
