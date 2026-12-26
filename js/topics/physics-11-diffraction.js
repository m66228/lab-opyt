/* Физика 11 — Дифракционная решётка. d·sin φ = kλ. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { d: 2, lam: 500, k: 1, mode: 'решётка', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, spots: [] };
  var graph = null;
  var NSP = 21;

  function slope() { return state.lam / (state.d * 1000); } // sinφ на 1 порядок
  function kmax() { return Math.floor(state.d * 1000 / state.lam); }
  function sinOf(k) { return k * slope(); }

  function drawGraph(ctx, w, h, c) {
    var s = slope();
    var km = kmax();
    var xMax = Math.max(2, km + 1, Math.ceil(state.k) + 1);
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: xMax, xStep: 1, yMin: 0, yMax: 1, yStep: 0.25, xLabel: 'k', yLabel: 'sin φ', yFmt: function (v) { return fmt(v, 2); } });
    if (g.plotW <= 10) return;
    var xEnd = Math.min(xMax, s > 0 ? 1 / s : xMax);
    P.curve(ctx, g, 0, xEnd, function (x) { return x * s; }, c.accent, 2.5, 80);
    var k;
    for (k = 1; k <= km; k++) {
      P.seg(ctx, g, k, 0, k, sinOf(k), c.line, 1.5);
      P.point(ctx, g, g.xOf(k), g.yOf(sinOf(k)), '', c.accent);
    }
    var kv = state.k;
    if (kv <= km + 1e-6) {
      P.point(ctx, g, g.xOf(kv), g.yOf(Math.min(1, sinOf(kv))), 'k = ' + fmt(kv, 1), '#ef4444');
    }
    P.formula(ctx, g, 'd·sin φ = kλ  (k\u2098\u2090\u2093 = ' + km + ')', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.d, 1);
    if ($('bOut')) $('bOut').textContent = fmt(state.lam, 0);
    if ($('cOut')) $('cOut').textContent = fmt(state.k, 1);
    if ($('result')) {
      var s = sinOf(state.k);
      $('result').textContent = 'sin φ = kλ/d = ' + fmt(state.k, 1) + '·' + fmt(state.lam, 0) +
        '/(' + fmt(state.d, 1) + '·1000) = ' + fmt(s, 3) +
        (s <= 1 ? ' → φ = ' + fmt(Math.asin(s) * 180 / Math.PI, 1) + '°' : ' > 1 → максимум невозможен') +
        '; максимум k = ' + kmax();
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.25, phi: 1.25, target: [0, 0, 0] });
    if (!lab) return;
    parts.grating = lab.addBox({ width: 2.6, height: 2, depth: 0.06, color: 0x475569, x: 0, y: 0, z: 0 });
    parts.screen = lab.addBox({ width: 3.2, height: 2.4, depth: 0.08, color: 0xe2e8f0, x: 0, y: 0, z: 3, opacity: 0.8 });
    var i;
    for (i = 0; i < NSP; i++) {
      parts.spots.push(lab.addBox({ width: 0.08, height: 0.08, depth: 0.04, color: 0xfbbf24, emissive: 0xf59e0b, x: 0, y: 0, z: 3.05 }));
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      var p = 0.5 + 0.5 * Math.sin(state.animT * 4);
      if (parts.screen.material) parts.screen.material.opacity = 0.7 + 0.1 * p;
    });
    applyScene();
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var s = slope(), i, ord, pos;
    for (i = 0; i < NSP; i++) {
      ord = i - Math.floor(NSP / 2);
      pos = ord * s * 1.5;
      var b = parts.spots[i];
      b.position.set(pos, 0, 3.05);
      b.visible = Math.abs(ord * s) <= 1.0 && Math.abs(pos) <= 1.55;
      var sz = ord === 0 ? 0.16 : P.clamp(0.14 * (1 - Math.abs(ord * s)), 0.05, 0.14);
      b.scale.set(sz / 0.08, sz / 0.08, 1);
    }
    P.setLabel(lab, parts.label, 'd = ' + fmt(state.d, 1) + ' мкм, λ = ' + fmt(state.lam, 0) + ' нм, sin φ = ' + fmt(sinOf(state.k), 3), 0, 1.8, 0, 0.28);
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.d = v; update(); });
    P.range('bRange', function (v) { state.lam = v; update(); });
    P.range('cRange', function (v) { state.k = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
