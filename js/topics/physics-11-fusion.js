/* Физика 11 — Ядерный синтез. E = Δm·c²; условие термоядерной реакции T ≥ Tкр. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var MC2 = 931.5;          // МэВ на а.е.м.
  var TKR = 10;             // млн К — температура «воспламенения» термоядерной реакции
  var state = { a: 15.0, b: 10.0, c: 100.0, mode: 'синтез', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, plasma: [] };
  var graph = null;

  function dm() { return state.b / MC2; }                                    // Δm, а.е.м.
  function goes() { return state.a >= TKR; }                                 // выполнено ли условие по T
  function rateAt(T) { return (state.c / 100) * Math.exp(-TKR / Math.max(T, 0.05)); }

  function drawGraph(ctx, w, h, c) {
    var tMax = 30;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tMax, yMin: 0, yMax: 1.6,
      xLabel: 'T, млн K', yLabel: 'R(T) — скорость синтеза',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 2); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.05, tMax, rateAt, c.accent, 2.5);
    P.seg(ctx, g, TKR, 0, TKR, 1.6, c.line, 1.2);
    P.point(ctx, g, g.xOf(state.a), g.yOf(rateAt(state.a)), 'T', c.accent);
    P.formula(ctx, g, 'R ∝ ρ·exp(−Tкр/T)', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 1);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 1);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 0);
    var r = $('result');
    if (r) r.textContent = 'E = Δm·c² = ' + fmt(state.b, 1) + ' МэВ; Δm = ' + fmt(dm(), 4) + ' а.е.м.; ' +
      (goes() ? 'T = ' + fmt(state.a, 1) + ' млн K ≥ Tкр → синтез идёт' : 'T = ' + fmt(state.a, 1) + ' млн K < Tкр → синтеза нет');
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.3, 0] });
    if (!lab) return;
    parts.nuc1 = lab.addSphere({ radius: 0.4, color: 0xef4444, x: -1.6, y: 1.3, z: 0 });
    parts.nuc2 = lab.addSphere({ radius: 0.4, color: 0x38bdf8, x: 1.6, y: 1.3, z: 0 });
    parts.product = lab.addSphere({ radius: 0.5, color: 0xfbbf24, x: 0, y: 1.3, z: 0 });
    parts.product.visible = false;
    parts.glow = lab.addSphere({ radius: 1.4, color: 0xf59e0b, x: 0, y: 1.3, z: 0, opacity: 0.25 });
    parts.plasma = [];
    var i, o;
    for (i = 0; i < 24; i++) {
      o = lab.addSphere({
        radius: 0.09, color: 0xfbbf24,
        x: (Math.random() - 0.5) * 6, y: 1.3 + (Math.random() - 0.5) * 4, z: (Math.random() - 0.5) * 6
      });
      o.userData.v = [(Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2];
      parts.plasma.push(o);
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
    var period = 2.2, ph = (state.animT % period) / period;
    var sep = ph < 0.7 ? 1.6 * (1 - ph / 0.7) : 0;
    var merged = ph >= 0.7;
    if (parts.nuc1) { parts.nuc1.position.x = -sep; parts.nuc1.visible = !merged; }
    if (parts.nuc2) { parts.nuc2.position.x = sep; parts.nuc2.visible = !merged; }
    if (parts.product) {
      parts.product.visible = merged;
      if (merged) parts.product.scale.setScalar(0.9 + 0.25 * Math.sin(state.animT * 8));
    }
    if (parts.glow) {
      var g = goes() ? P.clamp((state.a - TKR) / 20, 0.05, 1) : 0.02;
      parts.glow.scale.setScalar(0.6 + g * 1.2 + 0.1 * Math.abs(Math.sin(state.animT * 2)));
    }
    var sp = 0.5 + state.b / 20 * 2.5;
    var i, o, v;
    for (i = 0; i < parts.plasma.length; i++) {
      o = parts.plasma[i]; v = o.userData.v;
      o.position.x += v[0] * sp * dt;
      o.position.y += v[1] * sp * dt;
      o.position.z += v[2] * sp * dt;
      if (o.position.x < -3.2 || o.position.x > 3.2) v[0] = -v[0];
      if (o.position.y < 0.3 || o.position.y > 3.6) v[1] = -v[1];
      if (o.position.z < -3.2 || o.position.z > 3.2) v[2] = -v[2];
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var g = goes() ? P.clamp((state.a - TKR) / 20, 0.05, 1) : 0.02;
    if (parts.glow && parts.glow.material) {
      parts.glow.material.transparent = true;
      parts.glow.material.color.setHSL(0.08, 1.0, 0.35 + 0.25 * g);
      parts.glow.material.opacity = 0.12 + g * 0.5;
    }
    P.setLabel(lab, parts.label, 'T = ' + fmt(state.a, 1) + ' млн K, ρ = ' + fmt(state.c, 0) + ' г/см³, E = ' + fmt(state.b, 1) + ' МэВ', 0, 4.2, 0, 0.26);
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
