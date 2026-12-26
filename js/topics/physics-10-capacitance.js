/* Физика 10 — Электроёмкость. Конденсатор. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { s: 0.01, d: 0.001, eps: 1, med: 'вакуум', running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphC = null;
  var EPS = { 'вакуум': 1, 'воздух': 1.0006, 'стекло': 6, 'вода': 81, 'керосин': 2, 'парафин': 2 };
  var MEDCOL = { 'вакуум': 0x94a3b8, 'воздух': 0x94a3b8, 'стекло': 0x93c5fd, 'вода': 0x3b82f6, 'керосин': 0xfbbf24, 'парафин': 0xe2e8f0 };
  var E0 = 8.85e-12;

  function cap(s, d) { return state.eps * E0 * s / d; }

  function drawC(ctx, w, h, c) {
    var yMax = Math.max(1e-13, state.eps * E0 * 0.1 / state.d);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 0.1, xStep: 0.02, yMin: 0, yMax: yMax,
      xLabel: 'S, м²', yLabel: 'C, пФ', xFmt: function (v) { return fmt(v, 2); }, yFmt: function (v) { return (v * 1e12).toFixed(0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 0.1, function (S) { return state.eps * E0 * S / state.d; }, c.accent, 2.5);
    P.formula(ctx, g, 'C = εε₀S/d, ε = ' + fmt(state.eps, 3), c.strong);
    P.point(ctx, g, g.xOf(state.s), g.yOf(cap(state.s, state.d)), 'S=' + fmt(state.s, 3), c.accent);
  }

  function update() {
    var o;
    o = $('sOut'); if (o) o.textContent = fmt(state.s, 3) + ' м²';
    o = $('dOut'); if (o) o.textContent = fmt(state.d, 4) + ' м';
    o = $('epsOut'); if (o) o.textContent = fmt(state.eps, 3) + ' —';
    var f = $('f1');
    if (f) f.textContent = 'C = εε₀S/d = ' + fmt(state.eps, 3) + '·8,85·10⁻¹²·' + fmt(state.s, 3) + '/' + fmt(state.d, 4) + ' = ' + cap(state.s, state.d).toExponential(2).replace('.', ',') + ' Ф';
    state.animT = 0;
    updateScene();
    if (graphC) graphC.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.45, phi: 1.05, target: [0, 1, 0] });
    if (!lab) return;
    parts.medium = lab.addBox({ width: 1, height: 1, depth: 1, color: 0x94a3b8, x: 0, y: 1, z: 0, opacity: 0.2, transparent: true });
    parts.p1 = lab.addBox({ width: 1, height: 0.08, depth: 1, color: 0x64748b, x: 0, y: 1.4, z: 0, metalness: 0.6, roughness: 0.3 });
    parts.p2 = lab.addBox({ width: 1, height: 0.08, depth: 1, color: 0x64748b, x: 0, y: 0.6, z: 0, metalness: 0.6, roughness: 0.3 });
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
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var side = 0.8 + (state.s / 0.1) * 1.2;
    var gap = 0.3 + (state.d / 0.01) * 1.7;
    var cy = 1.1;
    parts.p1.scale.set(side, 1, side);
    parts.p2.scale.set(side, 1, side);
    parts.p1.position.set(0, cy + gap / 2, 0);
    parts.p2.position.set(0, cy - gap / 2, 0);
    parts.p1.material.color.setHex(0xef4444);
    parts.p2.material.color.setHex(0x3b82f6);
    parts.medium.scale.set(side * 0.98, gap * 0.95, side * 0.98);
    parts.medium.position.set(0, cy, 0);
    parts.medium.material.color.setHex(MEDCOL[state.med] || 0x94a3b8);
    parts.medium.material.opacity = 0.12 + P.clamp((state.eps - 1) / 10, 0, 1) * 0.4;
    P.setLabel(lab, parts.label, 'C = ' + cap(state.s, state.d).toExponential(2).replace('.', ',') + ' Ф, ' + state.med, 0, 2.8, 0, 0.26);
    animate();
  }

  P.init(function () {
    graphC = P.makeGraph('graphC', drawC);
    P.chosen('medSelect', function (v) {
      state.med = v;
      state.eps = EPS[v] || state.eps;
      var er = $('epsRange'); if (er) er.value = state.eps;
      update();
    });
    P.range('epsRange', function (v) { state.eps = v; update(); });
    P.range('sRange', function (v) { state.s = v; update(); });
    P.range('dRange', function (v) { state.d = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
