/* Физика 10 — Закон Кулона. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { q1: 1, q2: 1, r: 0.1, med: 'вакуум', eps: 1, running: true, animT: 0 };
  var lab = null, parts = { label: {}, sep: 2, ready: false };
  var graphF = null;
  var EPS = { 'вакуум': 1, 'воздух': 1.0006, 'стекло': 6, 'вода': 81, 'керосин': 2, 'парафин': 2 };
  var MEDCOL = { 'вакуум': 0x94a3b8, 'воздух': 0x94a3b8, 'стекло': 0x93c5fd, 'вода': 0x3b82f6, 'керосин': 0xfbbf24, 'парафин': 0xe2e8f0 };

  function force(r) { return 9e9 * Math.abs(state.q1 * state.q2) * 1e-12 / (state.eps * r * r); }

  function drawF(ctx, w, h, c) {
    var qq = Math.max(Math.abs(state.q1 * state.q2), 0.25);
    var yMax = 9e9 * qq * 1e-12 / (state.eps * 0.05 * 0.05);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0.05, xMax: 1, xStep: 0.1, yMin: 0, yMax: yMax,
      xLabel: 'r, м', yLabel: 'F, Н', yFmt: function (v) { return fmt(v, 3); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.05, 1, function (r) { return 9e9 * qq * 1e-12 / (state.eps * r * r); }, c.accent, 2.5);
    P.formula(ctx, g, 'F = k|q₁q₂|/(ε·r²), ε = ' + fmt(state.eps, 3), c.strong);
    P.point(ctx, g, g.xOf(state.r), g.yOf(force(state.r)), 'r=' + fmt(state.r, 2), c.accent);
  }

  function update() {
    if ($('q1Out')) $('q1Out').textContent = fmt(state.q1, 2) + ' мкКл';
    if ($('q2Out')) $('q2Out').textContent = fmt(state.q2, 2) + ' мкКл';
    if ($('rOut')) $('rOut').textContent = fmt(state.r, 2) + ' м';
    state.eps = EPS[state.med] || 1;
    var F = force(state.r);
    if ($('f1')) $('f1').textContent = 'F = k|q₁q₂|/(ε·r²) = 9·10⁹·|' + fmt(state.q1, 1) + '·' + fmt(state.q2, 1) + '|·10⁻¹²/(ε·' + fmt(state.r, 2) + '²) = ' + fmt(F, 4) + ' Н, ε = ' + fmt(state.eps, 3);
    state.animT = 0;
    updateScene();
    if (graphF) graphF.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.4, phi: 1.0, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.medium = lab.addBox({ width: 1, height: 1.8, depth: 1.8, color: 0x94a3b8, x: 0, y: 0.7, z: 0, opacity: 0.15, transparent: true });
    parts.a = lab.addSphere({ radius: 1, color: 0xef4444, x: -1, y: 0.7, z: 0 });
    parts.b = lab.addSphere({ radius: 1, color: 0x3b82f6, x: 1, y: 0.7, z: 0 });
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
    var repel = (state.q1 * state.q2) > 0;
    var amp = 0.12 * Math.min(1, Math.abs(state.q1 * state.q2) / 4);
    var wob = Math.sin(state.animT * 3) * amp;
    var s = parts.sep / 2;
    if (repel) {
      parts.a.position.x = -s + wob;
      parts.b.position.x = s - wob;
    } else {
      parts.a.position.x = -s + wob * 0.5;
      parts.b.position.x = s - wob * 0.5;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var sep = 0.5 + state.r * 3.2;
    parts.sep = sep;
    parts.a.position.x = -sep / 2;
    parts.b.position.x = sep / 2;
    parts.a.scale.setScalar(0.18 + Math.abs(state.q1) * 0.035);
    parts.b.scale.setScalar(0.18 + Math.abs(state.q2) * 0.035);
    parts.a.material.color.setHex(state.q1 >= 0 ? 0xef4444 : 0x3b82f6);
    parts.b.material.color.setHex(state.q2 >= 0 ? 0xef4444 : 0x3b82f6);
    parts.medium.material.color.setHex(MEDCOL[state.med] || 0x94a3b8);
    parts.medium.material.opacity = state.med === 'вода' ? 0.3 : 0.15;
    parts.medium.scale.x = sep + 0.8;
    var repel = (state.q1 * state.q2) > 0;
    P.setLabel(lab, parts.label, (repel ? 'отталкивание' : 'притяжение') + ', ε=' + fmt(state.eps, 3), 0, 2.5, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphF = P.makeGraph('graphF', drawF);
    P.chosen('medSelect', function (v) { state.med = v; update(); });
    P.range('q1Range', function (v) { state.q1 = v; update(); });
    P.range('q2Range', function (v) { state.q2 = v; update(); });
    P.range('rRange', function (v) { state.r = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
