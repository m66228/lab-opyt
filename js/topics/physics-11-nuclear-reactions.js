/* Физика 11 — Ядерные реакции. E = Δm·c², закон сохранения. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var MC2 = 931.5;                 // МэВ/а.е.м.
  var POOL = 10;
  var state = { a: 10.0, b: 1.0, c: 2.0, mode: 'реакция', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, before: [], after: [] };
  var graph = null;

  function energyOf() { return state.b * MC2; }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(MC2 * 10, state.a) * 1.05;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax,
      xLabel: 'Δm, а.е.м.', yLabel: 'E, МэВ',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 10, function (x) { return MC2 * x; }, c.accent, 2.5);
    P.seg(ctx, g, 0, state.a, 10, state.a, c.line, 1.5);
    P.point(ctx, g, g.xOf(state.b), g.yOf(energyOf()), 'E', c.accent);
    P.formula(ctx, g, 'E = Δm·c² = ' + fmt(energyOf(), 0) + ' МэВ', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 1);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 1);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 1);
    var E = energyOf();
    var np = Math.max(1, Math.round(state.c));
    var r = $('result');
    if (r) r.textContent = 'E = Δm·c² = ' + fmt(E, 1) + ' МэВ; на частицу = ' + fmt(E / np, 1) + ' МэВ; ΣZ, ΣA сохранены';
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.2, 0] });
    if (!lab) return;
    var i;
    parts.before = [];
    parts.after = [];
    for (i = 0; i < POOL; i++) {
      parts.before.push(lab.addSphere({ radius: 0.24, color: 0x38bdf8, x: -1.6, y: 1.2, z: (i - (POOL - 1) / 2) * 0.5 }));
      parts.after.push(lab.addSphere({ radius: 0.26, color: 0xef4444, x: 1.6, y: 1.2, z: (i - (POOL - 1) / 2) * 0.5 }));
    }
    parts.flash = lab.addSphere({ radius: 0.5, color: 0xfbbf24, x: 0, y: 1.2, z: 0, opacity: 0.6 });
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
    var np = Math.max(1, Math.round(state.c));
    var shift = 0.8 + 0.8 * (0.5 + 0.5 * Math.sin(state.animT * 1.6));
    var i;
    for (i = 0; i < parts.before.length; i++) parts.before[i].position.x = -1.6 - (i < np ? shift : 0);
    for (i = 0; i < parts.after.length; i++) parts.after[i].position.x = 1.6 + (i < np ? shift : 0);
    if (parts.flash) {
      var s = 0.6 + 0.5 * Math.abs(Math.sin(state.animT * 3));
      parts.flash.scale.setScalar(s);
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var np = P.clamp(Math.round(state.c), 0, POOL);
    var E = energyOf();
    var glow = P.clamp(E / 2000, 0.1, 1);
    var i;
    for (i = 0; i < POOL; i++) {
      parts.before[i].visible = i < np;
      parts.after[i].visible = i < np;
      if (parts.before[i].material) {
        parts.before[i].material.transparent = true;
        parts.before[i].material.opacity = 0.55 + glow * 0.45;
      }
      if (parts.after[i].material) {
        parts.after[i].material.transparent = true;
        parts.after[i].material.opacity = 0.55 + glow * 0.45;
      }
    }
    if (parts.flash && parts.flash.material) {
      parts.flash.material.transparent = true;
      parts.flash.material.opacity = 0.25 + glow * 0.55;
    }
    P.setLabel(lab, parts.label, 'до: ' + np + ' частиц → после: ' + np + ' частиц', 0, 3.2, 0, 0.28);
    animate(0);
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
