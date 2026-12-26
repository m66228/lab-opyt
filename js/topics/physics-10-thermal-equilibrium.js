/* Физика 10 — Тепловое равновесие. Температура. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { t1: 400, t2: 300, running: true, animT: 0 };
  var lab = null, parts = { la: {}, lb: {} };
  var graphT = null;

  var RATE = 0.4;

  function Tf() { return (state.t1 + state.t2) / 2; }

  function drawT(ctx, w, h, c) {
    var lo = Math.min(state.t1, state.t2) - 20;
    var hi = Math.max(state.t1, state.t2) + 20;
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: lo, yMax: hi, xLabel: 't, с', yLabel: 'T, К' });
    if (g.plotW <= 10) return;
    var f = Tf();
    P.curve(ctx, g, 0, 10, function (t) { return state.t1 + (f - state.t1) * (1 - Math.exp(-RATE * t)); }, '#ef4444', 2.5);
    P.curve(ctx, g, 0, 10, function (t) { return state.t2 + (f - state.t2) * (1 - Math.exp(-RATE * t)); }, '#3b82f6', 2.5);
    P.seg(ctx, g, 0, f, 10, f, c.line, 1);
  }

  function tempColor(T) {
    if (!lab) return null;
    var u = P.clamp((T - 200) / 300, 0, 1);
    return new lab.THREE.Color(0x3b82f6).lerp(new lab.THREE.Color(0xef4444), u);
  }

  function update() {
    var o = $('t1Out'); if (o) o.textContent = fmt(state.t1, 0) + ' К';
    o = $('t2Out'); if (o) o.textContent = fmt(state.t2, 0) + ' К';
    var el = $('f1'); if (el) el.textContent = 'T_равн = ' + fmt(Tf(), 1) + ' К';
    state.animT = 0;
    updateScene();
    if (graphT) graphT.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.0, target: [0, 1, 0] });
    if (!lab) return;
    lab.addBox({ width: 6, height: 0.08, depth: 2, color: 0x94a3b8, x: 0, y: 0.04, z: 0, opacity: 0.5 });
    parts.a = lab.addBox({ width: 1.6, height: 1.6, depth: 1.6, color: 0xef4444, x: -1.6, y: 0.84, z: 0 });
    parts.b = lab.addBox({ width: 1.6, height: 1.6, depth: 1.6, color: 0x3b82f6, x: 1.6, y: 0.84, z: 0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (state.running) { state.animT += dt; animate(); P.animTime(state.animT, 'animTime'); }
    });
    applyScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var prog = 1 - Math.exp(-RATE * state.animT);
    var f = Tf();
    var Ta = state.t1 + (f - state.t1) * prog;
    var Tb = state.t2 + (f - state.t2) * prog;
    var ca = tempColor(Ta), cb = tempColor(Tb);
    if (parts.a.material) {
      parts.a.material.color.copy(ca);
      parts.a.material.emissive.copy(ca).multiplyScalar(0.25);
    }
    if (parts.b.material) {
      parts.b.material.color.copy(cb);
      parts.b.material.emissive.copy(cb).multiplyScalar(0.25);
    }
    P.setLabel(lab, parts.la, 'T₁ = ' + fmt(Ta, 0) + ' К', -1.6, 2.1, 0, 0.28);
    P.setLabel(lab, parts.lb, 'T₂ = ' + fmt(Tb, 0) + ' К', 1.6, 2.1, 0, 0.28);
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    animate();
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphT = P.makeGraph('graphT', drawT);
    P.range('t1Range', function (v) { state.t1 = v; update(); });
    P.range('t2Range', function (v) { state.t2 = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
