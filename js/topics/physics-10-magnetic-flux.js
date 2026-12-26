/* Физика 10 — Магнитный поток. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { b: 0.2, s: 0.1, a: 0, running: true, animT: 0 };
  var lab = null, parts = { label: {}, field: [], ready: false };
  var graphPhi = null;

  function flux() { return state.b * state.s * Math.cos(state.a * Math.PI / 180); }

  function drawPhi(ctx, w, h, c) {
    var yMax = Math.max(0.01, state.b * state.s) * 1.05;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 180, xStep: 30, yMin: -yMax, yMax: yMax, xLabel: 'α, °', yLabel: 'Φ, Вб' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 180, function (a) { return state.b * state.s * Math.cos(a * Math.PI / 180); }, c.accent, 2.5, 160);
    P.point(ctx, g, g.xOf(state.a), g.yOf(flux()), 'α = ' + fmt(state.a, 0) + '°', c.accent);
    P.formula(ctx, g, 'Φ = B·S·cosα', c.strong);
  }

  function update() {
    var o;
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 2) + ' Тл';
    o = $('sOut'); if (o) o.textContent = fmt(state.s, 2) + ' м²';
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 0) + ' °';
    var f = $('f1');
    if (f) f.textContent = 'Φ = B·S·cosα = ' + fmt(state.b, 2) + '·' + fmt(state.s, 2) + '·cos' + fmt(state.a, 0) + '° = ' + fmt(flux(), 4) + ' Вб';
    state.animT = 0;
    if (graphPhi) graphPhi.redraw();
    updateScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.6, phi: 1.05, target: [0, 1.2, 0] });
    if (!lab) return;
    // Магнитное поле: линии вдоль оси Y
    var xs = [-2.4, -1.2, 0, 1.2, 2.4], zs = [-1.2, 0, 1.2], i, j;
    for (i = 0; i < xs.length; i++) {
      for (j = 0; j < zs.length; j++) {
        parts.field.push(lab.addLine([[xs[i], 0.1, zs[j]], [xs[i], 2.3, zs[j]]], { color: 0x38bdf8, opacity: 0.45 }));
      }
    }
    // Рамка (нормаль в исходном положении совпадает с полем)
    parts.loop = lab.addTorus({ radius: 1, tube: 0.06, color: 0x3b82f6, x: 0, y: 1.2, z: 0, rx: Math.PI / 2 });
    parts.normal = lab.addCone({ radius: 0.07, height: 0.45, color: 0xf59e0b, parent: parts.loop, rx: Math.PI / 2, z: 0.75 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var arad = state.a * Math.PI / 180;
    parts.loop.rotation.x = Math.PI / 2 + arad;
    var k = 0.55 + 1.5 * Math.sqrt(P.clamp(state.s, 0.01, 1));
    parts.loop.scale.setScalar(k);
    var i;
    for (i = 0; i < parts.field.length; i++) parts.field[i].material.opacity = 0.12 + 0.6 * P.clamp(state.b, 0, 1);
    P.setLabel(lab, parts.label, 'Φ = ' + fmt(flux(), 4) + ' Вб, α = ' + fmt(state.a, 0) + '°', 0, 2.7, 0, 0.28);
  }

  P.init(function () {
    graphPhi = P.makeGraph('graphPhi', drawPhi);
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('sRange', function (v) { state.s = v; update(); });
    P.range('aRange', function (v) { state.a = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
