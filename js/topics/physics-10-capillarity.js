/* Физика 10 — Смачивание. Капиллярность. h = 2σcosθ/(ρgr). */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var G = 9.8;

  var LIQ = {
    'вода':     { sigma: 0.072, rho: 1000,  color: 0x3b82f6 },
    'масло':    { sigma: 0.034, rho: 900,   color: 0xfbbf24 },
    'спирт':    { sigma: 0.022, rho: 789,   color: 0xa78bfa },
    'ртуть':    { sigma: 0.465, rho: 13600, color: 0x94a3b8 },
    'мёд':      { sigma: 0.060, rho: 1400,  color: 0xd97706 },
    'глицерин': { sigma: 0.063, rho: 1260,  color: 0x34d399 }
  };

  var state = { r: 0.5, liq: 'вода', wet: 'смачивающая', running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphH = null;

  function liq() { return LIQ[state.liq] || LIQ['вода']; }
  function cosTheta() { return state.wet === 'смачивающая' ? 1 : -1; }
  // высота подъёма/опускания жидкости, мм; r задан в мм
  function heightMm(rMm) { return 2 * liq().sigma * cosTheta() / (liq().rho * G * rMm * 1e-3) * 1000; }

  function update() {
    var o = $('rOut'); if (o) o.textContent = fmt(state.r, 2) + ' мм';
    var h = heightMm(state.r);
    var f1 = $('f1');
    if (f1) f1.textContent = 'h = ' + fmt(h, 1) + ' мм; σ = ' + fmt(liq().sigma, 3) + ' Н/м';
    updateScene();
    if (graphH) graphH.redraw();
  }

  function drawH(ctx, w, h, c) {
    var yMax = Math.abs(heightMm(0.1)) * 1.05 || 1;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0.1, xMax: 2, xStep: 0.4, yMin: -yMax, yMax: yMax,
      xLabel: 'радиус r, мм', yLabel: 'высота h, мм',
      yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.1, 2, function (r) { return heightMm(r); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.r), g.yOf(heightMm(state.r)), 'r', c.accent);
    P.formula(ctx, g, 'h = 2σcosθ / (ρgr)', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.05, target: [0, 1.1, 0], fov: 45 });
    if (!lab) return;
    var lq = liq().color;

    parts.reservoir = lab.addCylinder({ radius: 1.6, height: 0.7, color: lq, x: 0, y: 0.35, z: 0, opacity: 0.5, transparent: true });
    parts.column = lab.addCylinder({ radius: 1, height: 1, color: lq, x: 0, y: 0.5, z: 0 });
    parts.tube = lab.addCylinder({ radiusTop: 1, radiusBottom: 1, height: 3, color: 0x94a3b8, x: 0, y: 1.5, z: 0, opacity: 0.16, transparent: true, side: 'double', openEnded: true });
    parts.colTop = 0.7;
    parts.colR = 0.3;

    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate();
    });
    animate();
    updateScene();
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var lq = liq();
    var tubeR = 0.12 + state.r * 0.2;         // радиус трубки, визуальный масштаб
    parts.tube.scale.set(tubeR, 1, tubeR);
    parts.reservoir.material.color.setHex(lq.color);
    parts.column.material.color.setHex(lq.color);
    var h = heightMm(state.r);
    var colH = P.clamp(h * 0.012, -0.5, 2.0);
    parts.colTop = 0.7 + colH;
    parts.colR = tubeR * 0.85;
    animate();
    P.setLabel(lab, parts.label, state.liq + ' (' + state.wet + '), h = ' + fmt(h, 1) + ' мм', 0, 2.6, 0, 0.26);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var ripple = Math.sin(state.animT * 2) * 0.008;
    var top = Math.max(0.05, parts.colTop + ripple);
    parts.column.scale.set(parts.colR, top, parts.colR);
    parts.column.position.y = top / 2;
    parts.reservoir.scale.set(1, 1 + ripple, 1);
  }

  P.init(function () {
    graphH = P.makeGraph('graphH', drawH);
    P.chosen('liqSelect', function (v) { state.liq = v; update(); });
    P.range('rRange', function (v) { state.r = v; update(); });
    P.chosen('wetSelect', function (v) { state.wet = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
