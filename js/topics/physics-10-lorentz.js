/* Физика 10 — Сила Лоренца. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { q: 1.6, v: 5, b: 0.5, a: 90, running: true, animT: 0 };
  var lab = null, parts = { label: {}, field: [], ready: false };
  var graphF = null;

  // Сила в единицах 10⁻¹⁴ Н: F = (q·10⁻¹⁹)(v·10⁵)·B·sinα = q·v·B·sinα ·10⁻¹⁴
  function F14(aDeg) { return state.q * state.v * state.b * Math.sin(aDeg * Math.PI / 180); }

  function drawF(ctx, w, h, c) {
    var yMax = Math.max(1e-6, state.q * state.v * state.b) * 1.05;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 180, xStep: 30, yMin: 0, yMax: yMax, xLabel: 'α, °', yLabel: 'F, 10⁻¹⁴ Н' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 180, function (a) { return F14(a); }, c.accent, 2.5, 160);
    P.point(ctx, g, g.xOf(state.a), g.yOf(F14(state.a)), 'α = ' + fmt(state.a, 0) + '°', c.accent);
    P.formula(ctx, g, 'F = q·v·B·sinα', c.strong);
  }

  function update() {
    var o;
    o = $('qOut'); if (o) o.textContent = fmt(state.q, 2) + ' ·10⁻¹⁹ Кл';
    o = $('vOut'); if (o) o.textContent = fmt(state.v, 2) + ' ·10⁵ м/с';
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 2) + ' Тл';
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 0) + ' °';
    var F = F14(state.a);
    var f = $('f1');
    if (f) f.textContent = 'F = q·v·B·sinα = ' + fmt(state.q, 2) + '·10⁻¹⁹·' + fmt(state.v, 2) + '·10⁵·' + fmt(state.b, 2) + '·sin' + fmt(state.a, 0) + '° = ' + fmt(F, 2) + '·10⁻¹⁴ Н';
    state.animT = 0;
    if (graphF) graphF.redraw();
    updateScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.55, phi: 1.0, target: [0, 1.0, 0] });
    if (!lab) return;
    // Магнитное поле: линии вдоль оси Y
    var xs = [-3, -1.5, 0, 1.5, 3], zs = [-1.5, 1.5], i, j;
    for (i = 0; i < xs.length; i++) {
      for (j = 0; j < zs.length; j++) {
        parts.field.push(lab.addLine([[xs[i], 0.1, zs[j]], [xs[i], 1.9, zs[j]]], { color: 0x38bdf8, opacity: 0.5 }));
      }
    }
    parts.q = lab.addSphere({ radius: 0.16, color: 0x3b82f6, emissive: 0x1d4ed8, x: -3, y: 1.0, z: 0 });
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
    var T = 2.6;
    var p = (state.animT % T) / T;
    var x = -3 + 6 * p;
    var amp = 1.6 * state.b * Math.sin(state.a * Math.PI / 180) * (5 / state.v);
    var z = P.clamp(amp, 0, 3.0) * p * p;
    parts.q.position.set(x, 1.0, z);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var F = F14(state.a);
    var i;
    for (i = 0; i < parts.field.length; i++) parts.field[i].material.opacity = 0.12 + 0.7 * P.clamp(state.b, 0, 1);
    if (parts.q && parts.q.material) parts.q.material.emissiveIntensity = 0.4 + P.clamp(F / 8, 0, 1) * 1.4;
    P.setLabel(lab, parts.label, 'F = ' + fmt(F, 2) + '·10⁻¹⁴ Н, α = ' + fmt(state.a, 0) + '°', 0, 2.6, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphF = P.makeGraph('graphF', drawF);
    P.range('qRange', function (v) { state.q = v; update(); });
    P.range('vRange', function (v) { state.v = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('aRange', function (v) { state.a = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
