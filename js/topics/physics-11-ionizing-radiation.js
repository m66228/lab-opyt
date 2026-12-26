/* Физика 11 — Ионизирующее излучение. Мощность дозы ∝ 1/r²; D = P·t. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var POOL = 40;
  var state = { a: 1.0, b: 2.0, c: 1.0, mode: 'облучение', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, beam: [] };
  var graph = null;

  function doseRate() { return state.a / (state.b * state.b); }   // P(r) = P₀/r², мЗв/ч
  function dose() { return doseRate() * state.c; }                // D = P·t, мЗв

  function drawGraph(ctx, w, h, c) {
    var ac = state.a * state.c;
    var Df = function (r) { return ac / (r * r); };
    var xMin = 0.1, xMax = 10;
    var yMax = P.clamp(Df(xMin) * 1.1, 2, 200);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: xMin, xMax: xMax, yMin: 0, yMax: yMax,
      xLabel: 'r, м', yLabel: 'D, мЗв',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, xMin, xMax, Df, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.b), g.yOf(Math.min(dose(), yMax)), 'D', c.accent);
    P.formula(ctx, g, 'D(r) = P₀·t / r²', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 1);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 1);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 1);
    var r = $('result');
    if (r) r.textContent = 'P(r) = P₀/r² = ' + fmt(doseRate(), 2) + ' мЗв/ч; D = P·t = ' + fmt(dose(), 2) + ' мЗв';
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.0, target: [1.5, 1.3, 0] });
    if (!lab) return;
    parts.source = lab.addSphere({ radius: 0.45, color: 0xf59e0b, x: 0, y: 1.3, z: 0 });
    parts.detect = lab.addSphere({ radius: 0.35, color: 0x22c55e, x: 2, y: 1.3, z: 0 });
    parts.beam = [];
    var i, ux, uy, uz, len, o;
    for (i = 0; i < POOL; i++) {
      ux = Math.random() * 2 - 1; uy = Math.random() * 2 - 1; uz = Math.random() * 2 - 1;
      len = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
      o = lab.addSphere({ radius: 0.09, color: 0xfbbf24, x: 0, y: 1.3, z: 0 });
      o.userData.dir = [ux / len, uy / len, uz / len];
      o.userData.r = Math.random() * 5;
      parts.beam.push(o);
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
    var sp = 1.6;
    var i, o, d;
    for (i = 0; i < parts.beam.length; i++) {
      o = parts.beam[i];
      if (!o.visible) continue;
      o.userData.r += sp * dt;
      if (o.userData.r > 6) o.userData.r = 0.3;
      d = o.userData.dir;
      o.position.x = d[0] * o.userData.r;
      o.position.y = 1.3 + d[1] * o.userData.r;
      o.position.z = d[2] * o.userData.r;
    }
    if (parts.detect) {
      var g = P.clamp(state.c / (state.b * state.b), 0.06, 1);
      parts.detect.scale.setScalar(0.7 + g * 1.4 + 0.08 * Math.abs(Math.sin(state.animT * 3)));
    }
    if (parts.source) parts.source.scale.setScalar(0.8 + 0.15 * Math.abs(Math.sin(state.animT * 4)));
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var relF = P.clamp(1 / (state.b * state.b), 0, 1);            // доля потока, прошедшая до r
    var n = P.clamp(Math.round(POOL * relF), 1, POOL);
    var i;
    for (i = 0; i < POOL; i++) parts.beam[i].visible = i < n;
    if (parts.detect) parts.detect.position.x = state.b * 0.5;
    if (parts.detect && parts.detect.material) {
      var g = P.clamp(state.c / (state.b * state.b), 0.06, 1);
      parts.detect.material.color.setHSL(0.33, 0.9, 0.28 + 0.35 * g);
    }
    P.setLabel(lab, parts.label, 'P₀ = ' + fmt(state.a, 1) + ' мЗв/ч, r = ' + fmt(state.b, 1) + ' м, D = ' + fmt(dose(), 2) + ' мЗв', 0, 4.4, 0, 0.26);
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
