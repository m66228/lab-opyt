/* Физика 10 — Энергия конденсатора. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { c: 10, u: 100, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphW = null;
  var WMAX = 20e-6 * 200 * 200 / 2;

  function energy(u) { return state.c * 1e-6 * u * u / 2; }

  function drawW(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 200, xStep: 40, yMin: 0, yMax: Math.max(1e-6, WMAX),
      xLabel: 'U, В', yLabel: 'W, Дж', yFmt: function (v) { return fmt(v, 2); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 200, function (U) { return state.c * 1e-6 * U * U / 2; }, c.accent, 2.5);
    P.formula(ctx, g, 'W = C·U²/2, C = ' + fmt(state.c, 0) + ' мкФ', c.strong);
    P.point(ctx, g, g.xOf(state.u), g.yOf(energy(state.u)), 'U=' + fmt(state.u, 0), c.accent);
  }

  function update() {
    var o;
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 0) + ' мкФ';
    o = $('uOut'); if (o) o.textContent = fmt(state.u, 0) + ' В';
    var W = energy(state.u), Q = state.c * 1e-6 * state.u;
    var f = $('f1');
    if (f) f.textContent = 'W = C·U²/2 = ' + fmt(state.c, 0) + '·10⁻⁶·' + fmt(state.u, 0) + '²/2 = ' + fmt(W, 4) + ' Дж; Q = C·U = ' + fmt(Q, 4) + ' Кл';
    state.animT = 0;
    updateScene();
    if (graphW) graphW.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.45, phi: 1.05, target: [0, 1, 0] });
    if (!lab) return;
    parts.p1 = lab.addBox({ width: 2, height: 0.1, depth: 2, color: 0x64748b, x: 0, y: 1.5, z: 0, metalness: 0.6, roughness: 0.3 });
    parts.p2 = lab.addBox({ width: 2, height: 0.1, depth: 1.6, color: 0x64748b, x: 0, y: 0.5, z: 0, metalness: 0.6, roughness: 0.3 });
    parts.glow = lab.addBox({ width: 1.8, height: 0.6, depth: 1.8, color: 0x22c55e, x: 0, y: 1, z: 0, opacity: 0.35, transparent: true, emissive: 0x22c55e });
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
    var norm = P.clamp(energy(state.u) / WMAX, 0, 1);
    var pulse = 1 + Math.sin(state.animT * 3) * 0.05;
    parts.glow.scale.y = (0.3 + norm * 1.6) * pulse;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var W = energy(state.u);
    var norm = P.clamp(W / WMAX, 0, 1);
    parts.p1.position.y = 1.5;
    parts.p2.position.y = 0.5;
    parts.p1.material.color.setHex(0xef4444);
    parts.p2.material.color.setHex(0x3b82f6);
    parts.glow.material.emissive.setHex(0x22c55e);
    parts.glow.material.emissiveIntensity = 0.2 + norm * 2.5;
    parts.glow.material.opacity = 0.15 + norm * 0.6;
    parts.glow.position.y = 1;
    parts.glow.scale.set(1.8, 1.0, 1.8);
    P.setLabel(lab, parts.label, 'W = ' + fmt(W, 3) + ' Дж', 0, 2.8, 0, 0.26);
    animate();
  }

  P.init(function () {
    graphW = P.makeGraph('graphW', drawW);
    P.range('cRange', function (v) { state.c = v; update(); });
    P.range('uRange', function (v) { state.u = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
