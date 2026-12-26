/* Физика 10 — Поверхностное натяжение. σ = F/l, F = σ·2l. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;

  // σ — поверхностное натяжение жидкости, Н/м (справочные значения)
  var LIQ = {
    'вода':     { sigma: 0.072, color: 0x3b82f6 },
    'масло':    { sigma: 0.034, color: 0xfbbf24 },
    'спирт':    { sigma: 0.022, color: 0xa78bfa },
    'ртуть':    { sigma: 0.465, color: 0x94a3b8 },
    'мёд':      { sigma: 0.060, color: 0xd97706 },
    'глицерин': { sigma: 0.063, color: 0x34d399 }
  };

  var state = { r: 1.0, liq: 'вода', running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphF = null;

  function sigma() { return (LIQ[state.liq] || LIQ['вода']).sigma; }
  function liquidColor() { return (LIQ[state.liq] || LIQ['вода']).color; }
  function perimeterCm() { return 2 * Math.PI * state.r; }        // длина контура рамки, см
  function forceAt(l) { return 2 * sigma() * (l / 100); }        // F = σ·2l, l в см

  function update() {
    var o = $('rOut'); if (o) o.textContent = fmt(state.r, 2) + ' см';
    var F = forceAt(perimeterCm());
    var f1 = $('f1');
    if (f1) f1.textContent = 'F = ' + fmt(F, 4) + ' Н; σ = ' + fmt(sigma(), 3) + ' Н/м';
    updateScene();
    if (graphF) graphF.redraw();
  }

  function drawF(ctx, w, h, c) {
    var yMax = forceAt(14) * 1.1 || 1;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 14, xStep: 2, yMin: 0, yMax: yMax,
      xLabel: 'длина контура l, см', yLabel: 'F, Н',
      yFmt: function (v) { return fmt(v, 3); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 14, function (l) { return forceAt(l); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(perimeterCm()), g.yOf(forceAt(perimeterCm())),
      'l = ' + fmt(perimeterCm(), 2) + ' см', c.accent);
    P.formula(ctx, g, 'F = σ · 2l', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.55, phi: 1.0, target: [0, 1.3, 0], fov: 45 });
    if (!lab) return;

    lab.addBox({ width: 0.14, height: 3.0, depth: 0.14, color: 0x94a3b8, x: 0, y: 1.5, z: -1.5 });
    lab.addBox({ width: 3.0, height: 0.12, depth: 2.6, color: 0x64748b, x: 0, y: 0.06, z: 0 });

    parts.ring = lab.addTorus({ radius: 1, tube: 0.05, color: 0x475569, x: 0, y: 1.9, z: 0, rx: Math.PI / 2 });
    parts.film = lab.addCylinder({ radius: 1, height: 0.04, color: liquidColor(), x: 0, y: 1.9, z: 0, opacity: 0.55, transparent: true, side: 'double' });
    parts.string = lab.addCylinder({ radius: 0.012, height: 1, color: 0x475569, x: 0, y: 1.4, z: 0 });
    parts.weight = lab.addCylinder({ radius: 0.3, height: 0.08, color: 0x334155, x: 0, y: 0.9, z: 0, metalness: 0.4 });
    parts.weightBaseY = 0.9;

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
    var R = 0.5 + state.r * 0.6;                 // размер рамки
    var col = liquidColor();
    parts.ring.scale.set(R, 1, R);
    parts.film.scale.set(R, 1, R);
    parts.film.material.color.setHex(col);

    // Сила растёт с r: чем больше F, тем ниже опускается груз
    var drop = 0.5 + 1.0 * (state.r / 2.0);
    var yTop = 1.9;
    parts.string.scale.set(1, drop, 1);
    parts.string.position.y = yTop - drop / 2;
    parts.weightBaseY = yTop - drop - 0.04;
    parts.weight.position.y = parts.weightBaseY;
    var ws = 0.7 + 0.5 * (state.r / 2.0);
    parts.weight.scale.set(ws, 1, ws);

    animate();
    P.setLabel(lab, parts.label, state.liq + ': σ = ' + fmt(sigma(), 3) + ' Н/м', 0, 3.0, 0, 0.26);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    parts.weight.position.y = parts.weightBaseY + Math.sin(state.animT * 3) * 0.02;
    parts.film.material.opacity = 0.45 + 0.12 * Math.abs(Math.sin(state.animT * 1.5));
    var R = 0.5 + state.r * 0.6;
    parts.ring.scale.set(R, 1, R);
    parts.film.scale.set(R, 1, R);
  }

  P.init(function () {
    graphF = P.makeGraph('graphF', drawF);
    P.chosen('liqSelect', function (v) { state.liq = v; update(); });
    P.range('rRange', function (v) { state.r = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
