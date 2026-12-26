/* Физика 11 — Трансформатор. U₁/U₂ = N₁/N₂ */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 1000.0, b: 100.0, c: 220.0, mode: 'понижающий', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;
  var MAXT = 10;

  function N1() { return Math.max(0.1, state.a); }
  function N2() { return Math.max(0.1, state.b); }
  function U2() { return state.c * N2() / N1(); }
  function k() { return N1() / N2(); }
  function turnCount(n, maxN) { return P.clamp(Math.round(n / maxN * MAXT), 2, MAXT); }

  function drawGraph(ctx, w, h, c) {
    var n1 = N1(), xMax = 200, yMax = state.c * xMax / n1;
    if (!(yMax > 0)) yMax = 1;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: xMax, yMin: 0, yMax: yMax,
      xStep: P.niceStep(xMax / 4), yStep: P.niceStep(yMax / 4),
      xLabel: 'N₂', yLabel: 'U₂, В',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, xMax, function (n2) { return state.c * n2 / n1; }, c.accent, 2.5, 120);
    var u2 = U2();
    if (state.b <= xMax && u2 <= yMax) {
      P.seg(ctx, g, state.b, 0, state.b, u2, '#f59e0b', 1.4);
      P.point(ctx, g, g.xOf(state.b), g.yOf(u2), 'U₂=' + fmt(u2, 1) + ' В', c.accent);
    }
    P.formula(ctx, g, 'U₂ = U₁·N₂/N₁ = ' + fmt(state.c, 0) + '·' + fmt(state.b, 0) + '/' + fmt(state.a, 0) + ' = ' + fmt(u2, 1) + ' В', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 0);
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 0);
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 0) + ' В';
    if ($('result')) $('result').textContent =
      'U₂ = U₁·N₂/N₁ = ' + fmt(state.c, 0) + '·' + fmt(state.b, 0) + '/' + fmt(state.a, 0) + ' = ' + fmt(U2(), 1) +
      ' В; k = N₁/N₂ = ' + fmt(k(), 2);
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.5, phi: 1.0, target: [0, 2, 0] });
    if (!lab) return;
    parts.core = lab.addCylinder({ radius: 0.45, height: 5.2, color: 0x94a3b8, x: 0, y: 2, z: 0, rz: Math.PI / 2 });
    parts.priTurns = [];
    parts.secTurns = [];
    var i;
    for (i = 0; i < MAXT; i++) {
      var xl = -2.3 + i / (MAXT - 1) * 1.2;
      parts.priTurns.push(lab.addTorus({ radius: 1.0, tube: 0.1, color: 0xef4444, x: xl, y: 2, z: 0, ry: Math.PI / 2 }));
      var xr = 1.1 + i / (MAXT - 1) * 1.2;
      parts.secTurns.push(lab.addTorus({ radius: 1.0, tube: 0.1, color: 0x3b82f6, x: xr, y: 2, z: 0, ry: Math.PI / 2 }));
    }
    parts.flux = lab.addSphere({ radius: 0.18, color: 0xfacc15, emissive: 0xfacc15, x: 0, y: 2, z: 0 });
    parts.wire = lab.addLine([[2.3, 2, 0], [3.6, 2, 0]], { color: 0x64748b, opacity: 0.7 });
    parts.bulb = lab.addSphere({ radius: 0.55, color: 0xfde047, emissive: 0xfde047, x: 3.6, y: 2, z: 0 });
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
    var wS = 3.0;
    parts.flux.position.x = 1.6 * Math.sin(wS * state.animT);
    var ratio = P.clamp(U2() / Math.max(0.1, state.c), 0, 1);
    var pulse = 0.5 + 0.5 * Math.sin(wS * 2 * state.animT);
    parts.bulb.material.emissiveIntensity = 0.15 + 2.2 * ratio * pulse;
    parts.bulb.material.color.setHSL(0.33 - 0.2 * ratio, 0.9, 0.35 + 0.25 * ratio);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var nPri = turnCount(N1(), 2000), nSec = turnCount(N2(), 200), i;
    for (i = 0; i < MAXT; i++) {
      parts.priTurns[i].visible = i < nPri;
      parts.secTurns[i].visible = i < nSec;
    }
    parts.core.material.color.setHex(state.mode === 'повышающий' ? 0x64748b : 0x94a3b8);
    P.setLabel(lab, parts.label,
      state.mode + ': N₁=' + fmt(state.a, 0) + ', N₂=' + fmt(state.b, 0) + ' → U₂=' + fmt(U2(), 1) + ' В',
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
