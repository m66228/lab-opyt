/* Физика 9 — §21 Свободное падение. h = gt²/2, v = gt. Трубка Ньютона. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { h: 45, g: 9.8, running: true, animT: 0 };
  var lab = null, parts = { ball: null, feather: null, label: {}, labelPlanet: {} };
  var graphV = null, graphH = null;
  var TOP_BALL = 5.05, BOTTOM_BALL = 0.78, TOP_FEATHER = 5.05, BOTTOM_FEATHER = 0.56;

  function fallTime() { return Math.sqrt(2 * state.h / state.g); }
  function finalSpeed() { return state.g * fallTime(); }

  function update() {
    var o = $('heightOut'); if (o) o.textContent = fmt(state.h, 0) + ' м';
    var t = fallTime(), v = finalSpeed();
    $('f1').textContent = 't = √(2·' + fmt(state.h, 0) + ' / ' + fmt(state.g, 1) + ') = ' + fmt(t, 2) + ' с';
    $('f2').textContent = 'v = ' + fmt(state.g, 1) + ' · ' + fmt(t, 2) + ' = ' + fmt(v, 2) + ' м/с';
    $('f3').textContent = fmt(state.g, 1) + ' · ' + fmt(t, 2) + '² / 2 = ' + fmt(state.g * t * t / 2, 2) + ' м';
    $('f4').textContent = 'g = ' + fmt(state.g, 1) + ' м/с² (' + (state.g > 5 ? 'Земля' : 'Луна') + ')';
    state.animT = 0;
    updateScene();
    if (graphV) graphV.redraw();
    if (graphH) graphH.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.36, phi: 1.14, target: [0, 2.7, 0], fov: 45 });
    if (!lab) return;
    // Подставка и стеклянная трубка
    lab.addBox({ width: 3.6, height: 0.25, depth: 2.4, color: 0x475569, x: 0, y: 0.125, z: 0, metalness: 0.25 });
    lab.addCylinder({ radius: 1.1, height: 5.35, color: 0x93c5fd, x: 0, y: 2.83, z: 0, opacity: 0.16, side: 'double', depthWrite: false, roughness: 0.15 });
    lab.addCylinder({ radius: 1.14, height: 0.22, color: 0x64748b, x: 0, y: 0.32, z: 0 });
    lab.addCylinder({ radius: 1.14, height: 0.16, color: 0x64748b, x: 0, y: 5.48, z: 0 });
    // Шарик и пёрышко
    parts.ball = lab.addSphere({ radius: 0.28, color: 0xef4444, x: -0.42, y: TOP_BALL, z: 0, roughness: 0.35, metalness: 0.15 });
    parts.feather = lab.addBox({ width: 0.68, height: 0.07, depth: 0.28, color: 0xf8fafc, x: 0.4, y: TOP_FEATHER, z: 0, rz: 0.25, roughness: 0.5, metalness: 0.05 });
    lab.addBox({ width: 0.5, height: 0.025, depth: 0.04, color: 0xf59e0b, x: 0, y: 0.02, z: 0, parent: parts.feather });
    lab.addLabel('Шарик', { x: -0.5, y: 0.55, z: 0, height: 0.23 });
    lab.addLabel('Пёрышко', { x: 0.55, y: 0.82, z: 0, height: 0.23 });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var tFall = fallTime();
    var cycle = tFall + 1.0;
    var tau = state.animT % cycle;
    var tt = Math.min(tau, tFall);
    var q = (tt / tFall) * (tt / tFall);
    parts.ball.position.y = TOP_BALL - (TOP_BALL - BOTTOM_BALL) * q;
    parts.feather.position.y = TOP_FEATHER - (TOP_FEATHER - BOTTOM_FEATHER) * q;
    parts.feather.rotation.z = 0.25 + 0.5 * q;
    parts.feather.rotation.y = 0.5 * q;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var planet = state.g > 5 ? 'Земля' : 'Луна';
    P.setLabel(lab, parts.label, planet + ': g = ' + fmt(state.g, 1) + ' м/с²; вакуум — падают одинаково; t = ' + fmt(fallTime(), 2) + ' с; v = ' + fmt(finalSpeed(), 2) + ' м/с', 0, 6.3, 0, 0.3);
    animate();
  }

  function timeMax() { return Math.max(1, Math.ceil(fallTime())); }

  function drawV(ctx, w, h, c) {
    var tm = timeMax(), yMax = Math.max(5, Math.ceil(state.g * tm * 1.12 / 5) * 5);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tm, yMin: 0, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'v, м/с', xFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, tm, state.g * tm, c.accent, 2.5);
    P.point(ctx, g, g.xOf(fallTime()), g.yOf(finalSpeed()), 'v = ' + fmt(finalSpeed(), 2) + ' м/с', c.accent);
    P.formula(ctx, g, 'v = g·t', c.accent);
  }

  function drawH(ctx, w, h, c) {
    var tm = timeMax(), yMax = Math.max(5, Math.ceil(state.h * 1.12 / 5) * 5);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tm, yMin: 0, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'h, м', xFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.curve(ctx, g, 0, fallTime(), function (t) { return state.h - state.g * t * t / 2; }, '#10b981', 2.5, 100);
    P.point(ctx, g, g.xOf(fallTime()), g.yOf(0), 't = ' + fmt(fallTime(), 2) + ' с', '#10b981');
    P.formula(ctx, g, 'h = h₀ − g·t²/2', '#10b981');
  }

  P.init(function () {
    graphV = P.makeGraph('graphV', drawV);
    graphH = P.makeGraph('graphH', drawH);
    buildScene();
    P.range('heightRange', function (v) { state.h = v; update(); });
    P.chosen('gSelect', function (v) { state.g = Number(v); update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
