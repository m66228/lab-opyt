/* Физика 10 — Первый закон термодинамики. Q = ΔU + A, ΔU = Q − A. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;

  var state = { q: 500, a: 200, running: true, animT: 0 };
  var lab = null, parts = { labels: {}, bars: {}, ready: false };
  var graphDU = null;

  function dU() { return state.q - state.a; }

  function update() {
    var o = $('qOut'); if (o) o.textContent = fmt(state.q, 0) + ' Дж';
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 0) + ' Дж';
    var f1 = $('f1');
    if (f1) f1.textContent = 'ΔU = Q − A = ' + fmt(state.q, 0) + ' − ' + fmt(state.a, 0) + ' = ' + fmt(dU(), 0) + ' Дж';
    updateScene();
    if (graphDU) graphDU.redraw();
  }

  function drawDU(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 1000, xStep: 200, yMin: -500, yMax: 1000,
      xLabel: 'теплота Q, Дж', yLabel: 'ΔU, Дж', yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 1000, function (Q) { return Q - state.a; }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.q), g.yOf(dU()), 'Q = ' + fmt(state.q, 0) + ' Дж', c.accent);
    P.formula(ctx, g, 'ΔU = Q − A', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 1.3, 0], fov: 45 });
    if (!lab) return;

    // газ под поршнем (слева)
    lab.addCylinder({ radius: 0.75, height: 0.1, color: 0x94a3b8, x: -1.8, y: 0.05, z: 0 });
    lab.addCylinder({ radius: 0.7, height: 2.6, color: 0x94a3b8, x: -1.8, y: 1.3, z: 0, opacity: 0.1, transparent: true, openEnded: true, side: 'double', depthWrite: false });
    parts.gas = lab.addCylinder({ radius: 0.62, height: 1, color: 0xef4444, x: -1.8, y: 1.0, z: 0, opacity: 0.35, transparent: true, depthWrite: false });
    parts.piston = lab.addCylinder({ radiusTop: 0.68, radiusBottom: 0.68, height: 0.16, color: 0xf59e0b, x: -1.8, y: 2.0, z: 0 });

    // столбики Q, A, ΔU (справа)
    parts.bars.q = lab.addBox({ width: 0.5, height: 1, depth: 0.5, color: 0xef4444, x: 0.5, y: 0.5, z: 0 });
    parts.bars.a = lab.addBox({ width: 0.5, height: 1, depth: 0.5, color: 0x3b82f6, x: 1.2, y: 0.5, z: 0 });
    parts.bars.du = lab.addBox({ width: 0.5, height: 1, depth: 0.5, color: 0x22c55e, x: 1.9, y: 0.5, z: 0 });

    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate(dt);
    });
    updateScene();
  }

  function setBar(bar, h) {
    if (!bar) return;
    bar.scale.y = h;
    bar.position.y = h / 2;
  }

  function gasHeight() { return P.clamp(1.4 + dU() / 500, 0.5, 2.3); }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var step = dt || 0.016;
    var th = gasHeight();
    var y = parts.piston.position.y;
    y += (th - y) * Math.min(1, step * 4);
    parts.piston.position.y = y;
    var gh = Math.max(0.1, y - 0.2);
    parts.gas.scale.y = gh;
    parts.gas.position.y = 0.1 + gh / 2;
    // высоты столбиков ∝ Q, A, ΔU
    setBar(parts.bars.q, P.clamp(state.q / 1000, 0, 1) * 2.2);
    setBar(parts.bars.a, P.clamp(state.a / 500, 0, 1) * 2.2);
    setBar(parts.bars.du, P.clamp(dU() / 1000, 0, 1) * 2.2 + 0.05);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var k = P.clamp(dU() / 1000, 0, 1);
    parts.gas.material.color.setRGB(0.6 - 0.4 * k, 0.25 + 0.5 * k, 0.95 - 0.9 * k);
    if (!parts.labels.q) parts.labels.q = {};
    if (!parts.labels.a) parts.labels.a = {};
    if (!parts.labels.du) parts.labels.du = {};
    P.setLabel(lab, parts.labels.q, 'Q = ' + fmt(state.q, 0), 0.5, 2.5, 0, 0.24);
    P.setLabel(lab, parts.labels.a, 'A = ' + fmt(state.a, 0), 1.2, 2.5, 0, 0.24);
    P.setLabel(lab, parts.labels.du, 'ΔU = ' + fmt(dU(), 0), 1.9, 2.5, 0, 0.24);
    animate(0.016);
  }

  P.init(function () {
    graphDU = P.makeGraph('graphDU', drawDU);
    P.range('qRange', function (v) { state.q = v; update(); });
    P.range('aRange', function (v) { state.a = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
