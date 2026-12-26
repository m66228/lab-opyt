/* Физика 11 — Линейчатые спектры. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var SPEC = {
    H: [[656.3, 1.0], [486.1, 0.55], [434.0, 0.35], [410.2, 0.22]],
    He: [[706.5, 0.5], [667.8, 0.75], [587.6, 1.0], [501.6, 0.6], [492.2, 0.5], [471.3, 0.4], [447.1, 0.45]]
  };
  var POOL = 8;
  var state = { a: 656.0, b: 1.0, c: 1.0, mode: 'H', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, beams: [] };
  var graph = null;

  function lines(el) { return SPEC[el] || SPEC.H; }
  function hueOf(lam) { return 0.75 - 0.75 * P.clamp((lam - 380) / 370, 0, 1); }
  function cssColor(lam) { return 'hsl(' + Math.round(hueOf(lam) * 360) + ',90%,55%)'; }
  function nearest(list, lam) {
    var best = list[0], d = Math.abs(list[0][0] - lam), i, dd;
    for (i = 1; i < list.length; i++) { dd = Math.abs(list[i][0] - lam); if (dd < d) { d = dd; best = list[i]; } }
    return best;
  }

  function drawGraph(ctx, w, h, c) {
    var list = lines(state.mode);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 380, xMax: 750, xStep: 50, yMin: 0, yMax: 1.1,
      xLabel: 'λ, нм', yLabel: 'I',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 2); }
    });
    if (g.plotW <= 10) return;
    var near = nearest(list, state.a);
    var i, L, col, hh, lw;
    for (i = 0; i < list.length; i++) {
      L = list[i]; col = cssColor(L[0]);
      hh = P.clamp(L[1] * state.b, 0, 1.05);
      lw = (L === near) ? (3 + state.c) : 1.6;
      P.seg(ctx, g, L[0], 0, L[0], hh, col, lw);
      if (L === near) P.point(ctx, g, g.xOf(L[0]), g.yOf(hh), fmt(L[0], 0) + ' нм', col);
    }
    P.formula(ctx, g, 'подсвечена ближайшая линия', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 0);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 1);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 1);
    var list = lines(state.mode);
    var near = nearest(list, state.a);
    var r = $('result');
    if (r) r.textContent = 'линия ' + fmt(near[0], 1) + ' нм, Δλ = ' + fmt(Math.abs(near[0] - state.a), 1) + ' нм';
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.4, phi: 1.05, target: [0, 1.2, 0] });
    if (!lab) return;
    parts.source = lab.addSphere({ radius: 0.3, color: 0xfbbf24, x: -3.2, y: 0.6, z: 0 });
    parts.beams = [];
    var i;
    for (i = 0; i < POOL; i++) {
      parts.beams.push(lab.addCylinder({ radius: 0.12, height: 1, color: 0xffffff, x: 0, y: 0.5, z: 0 }));
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate(dt);
      P.animTime(state.animT, 'animTime');
    });
    applyScene();
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var pulse = 0.9 + 0.1 * Math.sin(state.animT * 3);
    var i, bm;
    for (i = 0; i < parts.beams.length; i++) {
      bm = parts.beams[i];
      if (!bm.visible) continue;
      if (bm.material && bm.material.emissive) bm.material.emissiveIntensity = pulse;
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var list = lines(state.mode);
    var near = nearest(list, state.a);
    var n = P.clamp(list.length, 0, POOL);
    var i, bm, L, col, hh, x;
    for (i = 0; i < parts.beams.length; i++) {
      bm = parts.beams[i];
      bm.visible = i < n;
      if (i >= n) continue;
      L = list[i]; col = hueOf(L[0]);
      x = (i - (n - 1) / 2) * 0.85;
      hh = P.clamp(0.6 + L[1] * state.b * 2.0 + (L === near ? state.c * 0.3 : 0), 0.5, 4);
      bm.scale.y = hh;
      bm.position.x = x;
      bm.position.y = hh / 2;
      if (bm.material) {
        bm.material.color.setHSL(col, 0.9, 0.55);
        if (bm.material.emissive) bm.material.emissive.setHSL(col, 0.9, 0.45);
        bm.material.transparent = true;
        bm.material.opacity = (L === near ? 1 : 0.7);
      }
    }
    if (parts.source && parts.source.material) parts.source.material.color.setHSL(hueOf(near[0]), 0.9, 0.55);
    P.setLabel(lab, parts.label, state.mode + ': ближайшая ' + fmt(near[0], 0) + ' нм', 0, 3.6, 0, 0.28);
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
