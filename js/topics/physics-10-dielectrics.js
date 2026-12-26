/* Физика 10 — Диэлектрики в поле. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { eps: 5, e0: 1000, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphE = null;

  function E() { return state.e0 / state.eps; }

  function drawE(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 1, xMax: 10, xStep: 1, yMin: 0, yMax: Math.max(1, state.e0), xLabel: 'ε', yLabel: 'E, Н/Кл' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 1, 10, function (e) { return state.e0 / e; }, c.accent, 2.5);
    P.formula(ctx, g, 'E = E₀/ε, E₀ = ' + fmt(state.e0, 0) + ' Н/Кл', c.strong);
    P.point(ctx, g, g.xOf(state.eps), g.yOf(E()), 'ε=' + fmt(state.eps, 1), c.accent);
  }

  function update() {
    var o;
    o = $('epsOut'); if (o) o.textContent = fmt(state.eps, 2) + ' —';
    o = $('e0Out'); if (o) o.textContent = fmt(state.e0, 0) + ' Н/Кл';
    var f = $('f1');
    if (f) f.textContent = 'E = E₀/ε = ' + fmt(state.e0, 0) + '/' + fmt(state.eps, 1) + ' = ' + fmt(E(), 1) + ' Н/Кл';
    state.animT = 0;
    updateScene();
    if (graphE) graphE.redraw();
  }

  function epsColor(e) {
    var t = P.clamp((e - 1) / 9, 0, 1);
    var r = Math.round(226 + (29 - 226) * t), g = Math.round(232 + (78 - 232) * t), b = Math.round(240 + (216 - 240) * t);
    return (r << 16) | (g << 8) | b;
  }

  function setLine(ln, x0, y0, x1, y1) {
    ln.geometry.dispose();
    ln.geometry = new lab.THREE.BufferGeometry().setFromPoints([
      new lab.THREE.Vector3(x0, y0, 0), new lab.THREE.Vector3(x1, y1, 0)
    ]);
  }

  function setArrow(arrow, x, y0, y1) {
    var coneH = 0.26;
    if (y1 - coneH < y0 + 0.02) y1 = y0 + coneH + 0.02;
    setLine(arrow.line, x, y0, x, y1 - coneH);
    arrow.cone.position.set(x, y1 - coneH / 2, 0);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.45, phi: 1.0, target: [0, 1.3, 0] });
    if (!lab) return;
    parts.slab = lab.addBox({ width: 2.4, height: 2.0, depth: 1.6, color: 0x93c5fd, x: 0.6, y: 1.3, z: 0, opacity: 0.3, transparent: true });
    parts.e0 = { line: lab.addLine([[0, 0, 0], [0, 0, 0]], { color: 0x94a3b8 }), cone: lab.addCone({ radius: 0.1, height: 0.26, color: 0x94a3b8, x: -2.2, y: 0, z: 0 }) };
    parts.ev = { line: lab.addLine([[0, 0, 0], [0, 0, 0]], { color: 0x10b981 }), cone: lab.addCone({ radius: 0.11, height: 0.28, color: 0x10b981, x: 0.6, y: 0, z: 0 }) };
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
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.slab.material.color.setHex(epsColor(state.eps));
    parts.slab.material.opacity = 0.12 + P.clamp((state.eps - 1) / 9, 0, 1) * 0.45;
    setArrow(parts.e0, -2.2, 0.3, 0.3 + 2.2);
    setArrow(parts.ev, 0.6, 0.3, 0.3 + 2.2 / state.eps);
    P.setLabel(lab, parts.label, 'E₀ = ' + fmt(state.e0, 0) + ', E = ' + fmt(E(), 0) + ' Н/Кл', 0, 2.9, 0, 0.26);
    animate();
  }

  P.init(function () {
    graphE = P.makeGraph('graphE', drawE);
    P.range('epsRange', function (v) { state.eps = v; update(); });
    P.range('e0Range', function (v) { state.e0 = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
