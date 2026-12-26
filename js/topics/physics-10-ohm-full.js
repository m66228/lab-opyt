/* Физика 10 — Закон Ома для полной цепи. КПД источника. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { e: 12, r: 1.0, rr: 5, cond: 'медь', running: true, animT: 0 };
  var lab = null, parts = { label: {}, carriers: [], ready: false };
  var graphI = null, graphEta = null;
  // Удельное сопротивление, Ом·мм²/м
  var RHO = { 'медь': 0.017, 'алюминий': 0.028, 'железо': 0.10, 'нихром': 1.10, 'серебро': 0.016 };
  var COL = { 'медь': 0xb87333, 'алюминий': 0xcbd5e1, 'железо': 0x78716c, 'нихром': 0x7c2d12, 'серебро': 0xe2e8f0 };
  var LW = 10, SW = 1; // длина провода 10 м, площадь сечения 1 мм²

  function rho() { return RHO[state.cond] || 0.017; }
  function wireR() { return rho() * LW / SW; }          // R = ρl/S
  function curI() { return state.e / (state.rr + state.r + wireR()); }
  function eta() { return state.rr / (state.rr + state.r) * 100; }

  function drawI(ctx, w, h, c) {
    var yMax = Math.max(0.5, state.e / (0.1 + state.r + wireR())) * 1.05;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 20, xStep: 4, yMin: 0, yMax: yMax, xLabel: 'R, Ом', yLabel: 'I, А' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.2, 20, function (R) { return state.e / (R + state.r + wireR()); }, c.accent, 2.5, 140);
    P.point(ctx, g, g.xOf(state.rr), g.yOf(curI()), 'R = ' + fmt(state.rr, 1) + ' Ом', c.accent);
  }

  function drawEta(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 20, xStep: 4, yMin: 0, yMax: 100, xLabel: 'R, Ом', yLabel: 'η, %' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.2, 20, function (R) { return R / (R + state.r) * 100; }, '#10b981', 2.5, 140);
    P.point(ctx, g, g.xOf(state.rr), g.yOf(state.rr / (state.rr + state.r) * 100), 'R = ' + fmt(state.rr, 1) + ' Ом', '#10b981');
  }

  function update() {
    var o;
    o = $('eOut'); if (o) o.textContent = fmt(state.e, 1) + ' В';
    o = $('rOut'); if (o) o.textContent = fmt(state.r, 1) + ' Ом';
    o = $('rrOut'); if (o) o.textContent = fmt(state.rr, 1) + ' Ом';
    var f1 = $('f1');
    if (f1) f1.textContent = 'I = ε/(R+r+Rw) = ' + fmt(state.e, 1) + '/(' + fmt(state.rr, 1) + ' + ' + fmt(state.r, 1) + ' + ' + fmt(wireR(), 2) + ') = ' + fmt(curI(), 2) + ' А';
    var f2 = $('f2');
    if (f2) f2.textContent = 'η = R/(R+r) = ' + fmt(state.rr, 1) + '/(' + fmt(state.rr, 1) + ' + ' + fmt(state.r, 1) + ') = ' + fmt(eta(), 1) + ' %;  Rw = ρl/S = ' + fmt(rho(), 3) + '·10/1 = ' + fmt(wireR(), 2) + ' Ом';
    if (graphI) graphI.redraw();
    if (graphEta) graphEta.redraw();
    updateScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.4, phi: 1.0, target: [0, 1, 0] });
    if (!lab) return;
    parts.wire = lab.addCylinder({ radius: 0.07, height: 5, color: COL[state.cond], x: 0, y: 1, z: 0, rz: Math.PI / 2, metalness: 0.4, roughness: 0.4 });
    var i;
    for (i = 0; i < 6; i++) parts.carriers.push(lab.addSphere({ radius: 0.1, color: 0x38bdf8, emissive: 0x0369a1, x: -2.4, y: 1, z: 0 }));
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
    var speed = 0.4 + P.clamp(curI(), 0, 10) * 0.4;
    var n = parts.carriers.length;
    for (var i = 0; i < n; i++) {
      var x = -2.4 + ((state.animT * speed + i * 4.8 / n) % 4.8);
      parts.carriers[i].position.set(x, 1, 0);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    if (parts.wire && parts.wire.material) parts.wire.material.color.setHex(COL[state.cond] || 0x94a3b8);
    P.setLabel(lab, parts.label, state.cond + ': Rw = ' + fmt(wireR(), 2) + ' Ом, I = ' + fmt(curI(), 2) + ' А', 0, 2.4, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphI = P.makeGraph('graphI', drawI);
    graphEta = P.makeGraph('graphEta', drawEta);
    P.chosen('condSelect', function (v) { state.cond = v; update(); });
    P.range('eRange', function (v) { state.e = v; update(); });
    P.range('rRange', function (v) { state.r = v; update(); });
    P.range('rrRange', function (v) { state.rr = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
