/* Физика 10 — Условия существования тока. Сторонние силы. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { e: 12, r: 1.0, running: true, animT: 0 };
  var lab = null, parts = { label: {}, carriers: [], ready: false };
  var graphI = null;
  var R0 = 0.1;               // малое внутреннее сопротивление источника, Ом
  var LY = 0.35, PER = 12.8;  // периметр прямоугольного контура (условно), м

  // Положение носителя на прямоугольном контуре (s — пройденный путь)
  function posOnLoop(s) {
    s = ((s % PER) + PER) % PER;
    if (s < 4) return [-2 + s, LY, -1.2];
    s -= 4;
    if (s < 2.4) return [2, LY, -1.2 + s];
    s -= 2.4;
    if (s < 4) return [2 - s, LY, 1.2];
    s -= 4;
    return [-2, LY, 1.2 - s];
  }

  function curI() { return state.e / (state.r + R0); }

  function drawI(ctx, w, h, c) {
    var yMax = Math.max(1, state.e / (0.1 + R0)) * 1.05;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 5, xStep: 1, yMin: 0, yMax: yMax, xLabel: 'R, Ом', yLabel: 'I, А' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.05, 5, function (R) { return state.e / (R + R0); }, c.accent, 2.5, 140);
    P.point(ctx, g, g.xOf(state.r), g.yOf(curI()), 'R = ' + fmt(state.r, 1) + ' Ом', c.accent);
    P.formula(ctx, g, 'I = ε/(R+r₀)', c.strong);
  }

  function update() {
    var o;
    o = $('eOut'); if (o) o.textContent = fmt(state.e, 1) + ' В';
    o = $('rOut'); if (o) o.textContent = fmt(state.r, 1) + ' Ом';
    var I = curI();
    var f = $('f1');
    if (f) f.textContent = 'I = ε/(R+r₀) = ' + fmt(state.e, 1) + '/(' + fmt(state.r, 1) + ' + ' + fmt(R0, 1) + ') = ' + fmt(I, 2) + ' А';
    if (graphI) graphI.redraw();
    updateScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 0.95, target: [0, 0.6, 0] });
    if (!lab) return;
    lab.addLine([[-2, LY, -1.2], [2, LY, -1.2], [2, LY, 1.2], [-2, LY, 1.2], [-2, LY, -1.2]], { color: 0x64748b, opacity: 0.9 });
    parts.source = lab.addBox({ width: 0.7, height: 0.5, depth: 0.4, color: 0xf59e0b, x: 0, y: LY, z: -1.2, emissive: 0x7c2d12 });
    var i;
    for (i = 0; i < 8; i++) parts.carriers.push(lab.addSphere({ radius: 0.09, color: 0x38bdf8, emissive: 0x0369a1, x: 0, y: LY, z: 0 }));
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate();
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var speed = 0.4 + P.clamp(curI(), 0, 60) * 0.08;
    var n = parts.carriers.length;
    for (var i = 0; i < n; i++) {
      var p = posOnLoop(state.animT * speed + i * PER / n);
      parts.carriers[i].position.set(p[0], p[1], p[2]);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var I = curI();
    if (parts.source && parts.source.material) {
      parts.source.material.emissiveIntensity = 0.3 + P.clamp(I / 60, 0, 1) * 1.5;
    }
    var txt = state.e > 0 ? ('I = ' + fmt(I, 2) + ' А — ток идёт') : 'Нет источника — тока нет';
    P.setLabel(lab, parts.label, txt, 0, 2.4, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphI = P.makeGraph('graphI', drawI);
    P.range('eRange', function (v) { state.e = v; update(); });
    P.range('rRange', function (v) { state.r = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
