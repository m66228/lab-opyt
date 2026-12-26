/* Физика 11 — Закон радиоактивного распада. N = N₀·2^(−t/T). */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var POOL = 60, TMAX = 60;
  var state = { a: 1000.0, b: 10.0, c: 30.0, mode: 'распад', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, cloud: [] };
  var graph = null;

  function Nt(t) { var T = Math.max(0.1, state.b); return state.a * Math.pow(2, -t / T); }

  function drawGraph(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: TMAX, xStep: 10, yMin: 0, yMax: state.a * 1.05,
      xLabel: 't, с', yLabel: 'N',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, TMAX, Nt, c.accent, 2.5);
    P.seg(ctx, g, state.b, 0, state.b, state.a / 2, c.line, 1.2);
    P.point(ctx, g, g.xOf(state.c), g.yOf(Nt(state.c)), 'N(t)', c.accent);
    P.formula(ctx, g, 'N = N₀·2^(−t/T)', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 0);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 1);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 1);
    var N = Nt(state.c);
    var lam = Math.LN2 / Math.max(0.1, state.b);
    var r = $('result');
    if (r) r.textContent = 'N(t) = ' + fmt(N, 1) + '; λ = ln2/T = ' + fmt(lam, 3) + ' с⁻¹; распалось = ' + fmt(state.a - N, 1);
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.3, 0] });
    if (!lab) return;
    parts.cloud = [];
    var i, o;
    for (i = 0; i < POOL; i++) {
      o = lab.addSphere({
        radius: 0.2, color: 0xf59e0b,
        x: (Math.random() - 0.5) * 3.2, y: 1.3 + (Math.random() - 0.5) * 2.2, z: (Math.random() - 0.5) * 3.2
      });
      o.userData.ph = Math.random() * 6.28;
      parts.cloud.push(o);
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
    var i, o;
    for (i = 0; i < parts.cloud.length; i++) {
      o = parts.cloud[i];
      if (!o.visible) continue;
      o.position.y += Math.sin(state.animT * 2 + o.userData.ph) * dt * 0.3;
      o.position.x += Math.cos(state.animT * 1.5 + o.userData.ph) * dt * 0.3;
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var N = Nt(state.c);
    var frac = state.a > 0 ? P.clamp(N / state.a, 0, 1) : 0;
    var active = P.clamp(Math.round(POOL * frac), 0, POOL);
    var i;
    for (i = 0; i < parts.cloud.length; i++) {
      parts.cloud[i].visible = i < active;
      if (parts.cloud[i].material) parts.cloud[i].material.color.setHex(i < active ? 0xf59e0b : 0x64748b);
    }
    P.setLabel(lab, parts.label, 'N(t) = ' + fmt(N, 0) + ' из ' + fmt(state.a, 0), 0, 3.4, 0, 0.28);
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
