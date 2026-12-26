/* Физика 11 — Постулаты СТО. γ = 1/√(1−v²/c²); Δt = γ·t₀; L = L₀/γ. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 0.8, b: 1.0, c: 1.0, mode: 'ИСО', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function beta() { return P.clamp(state.a, 0, 0.9999); }                       // v/c (не может достичь 1)
  function gammaOf(b) { var x = P.clamp(b, 0, 0.9999); return 1 / Math.sqrt(1 - x * x); }
  function gamma() { return gammaOf(beta()); }
  function tDil() { return gamma() * state.b; }                                 // Δt, с
  function LShort() { return state.c / gamma(); }                               // L, м

  function drawGraph(ctx, w, h, c) {
    var xMax = 0.999;
    var yMax = P.clamp(gammaOf(beta()) * 1.1, 3, 30);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: xMax, yMin: 0, yMax: yMax,
      xLabel: 'v/c', yLabel: 'γ',
      xFmt: function (v) { return fmt(v, 2); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, xMax, gammaOf, c.accent, 2.5);
    P.point(ctx, g, g.xOf(beta()), g.yOf(Math.min(gamma(), yMax)), 'γ', c.accent);
    P.formula(ctx, g, 'γ = 1/√(1−v²/c²)', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 2);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 1);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 1);
    var r = $('result');
    if (r) r.textContent = 'γ = 1/√(1−v²/c²) = ' + fmt(gamma(), 3) + '; Δt = γ·t₀ = ' + fmt(tDil(), 2) +
      ' с; L = L₀/γ = ' + fmt(LShort(), 2) + ' м' + (state.a >= 1 ? '; v ≥ c — недостижимо' : '');
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.0, target: [0, 1.3, 0] });
    if (!lab) return;
    parts.rod = lab.addBox({ width: 4, height: 0.3, depth: 0.6, color: 0x38bdf8, x: 0, y: 1.3, z: 0 });
    parts.ship = lab.addBox({ width: 1, height: 0.6, depth: 0.8, color: 0xf59e0b, x: 0, y: 1.3, z: 0 });
    parts.clock = lab.addSphere({ radius: 0.5, color: 0x22c55e, x: -2.6, y: 1.3, z: 0 });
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
    var g = gamma(), shrink = 1 / g;
    if (parts.rod) parts.rod.scale.x = shrink;
    if (parts.ship) {
      parts.ship.scale.x = shrink;
      parts.ship.position.x = 1.8 * Math.sin(state.animT * (0.4 + beta()));
    }
    if (parts.clock) {
      var freq = 1.4 / g;
      parts.clock.scale.setScalar(0.55 + 0.45 * Math.abs(Math.sin(state.animT * freq * Math.PI)));
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var shrink = 1 / gamma();
    if (parts.clock && parts.clock.material) {
      parts.clock.material.color.setHSL(0.33, 0.9, 0.3 + 0.35 * (1 - shrink));
    }
    P.setLabel(lab, parts.label, 'γ = ' + fmt(gamma(), 3) + ', Δt = ' + fmt(tDil(), 2) + ' с, L = ' + fmt(LShort(), 2) + ' м', 0, 4.0, 0, 0.26);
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
