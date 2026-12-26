/* Физика 10 — Электростатическое поле. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { q: 5, r: 0.5, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphE = null;

  function field(r) { return 9e9 * Math.abs(state.q) * 1e-6 / (r * r); }
  function normE(E) { return P.clamp((Math.log(E) - Math.log(1e3)) / (Math.log(1e7) - Math.log(1e3)), 0, 1); }

  function drawE(ctx, w, h, c) {
    var yMax = 9e9 * Math.abs(state.q) * 1e-6 / (0.1 * 0.1);
    var g = P.frame(ctx, w, h, { c: c, xMin: 0.1, xMax: 2, xStep: 0.2, yMin: 0, yMax: yMax, xLabel: 'r, м', yLabel: 'E, Н/Кл' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.1, 2, function (r) { return 9e9 * Math.abs(state.q) * 1e-6 / (r * r); }, c.accent, 2.5);
    P.formula(ctx, g, 'E = k·q/r², q = ' + fmt(state.q, 1) + ' мкКл', c.strong);
    P.point(ctx, g, g.xOf(state.r), g.yOf(field(state.r)), 'r=' + fmt(state.r, 2), c.accent);
  }

  function update() {
    if ($('qOut')) $('qOut').textContent = fmt(state.q, 2) + ' мкКл';
    if ($('rOut')) $('rOut').textContent = fmt(state.r, 2) + ' м';
    var E = field(state.r);
    if ($('f1')) $('f1').textContent = 'E = k·q/r² = 9·10⁹·' + fmt(state.q, 1) + '·10⁻⁶/(' + fmt(state.r, 2) + '²) = ' + fmt(E, 0) + ' Н/Кл';
    state.animT = 0;
    updateScene();
    if (graphE) graphE.redraw();
  }

  function setLine(ln, x0, y0, x1, y1) {
    ln.geometry.dispose();
    ln.geometry = new lab.THREE.BufferGeometry().setFromPoints([new lab.THREE.Vector3(x0, y0, 0), new lab.THREE.Vector3(x1, y1, 0)]);
  }

  function arrowLen() { return 0.4 + normE(field(state.r)) * 2.0; }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.0, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.q = lab.addSphere({ radius: 1, color: 0xef4444, x: 0, y: 0.8, z: 0 });
    parts.pt = lab.addSphere({ radius: 0.16, color: 0x3b82f6, x: 1, y: 0.8, z: 0 });
    parts.vec = lab.addLine([[1, 0.8, 0], [1.8, 0.8, 0]], { color: 0x10b981 });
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
    var x = 0.6 + state.r * 1.4;
    parts.pt.position.x = x;
    setLine(parts.vec, x, 0.8, x + arrowLen(), 0.8);
    var pulse = 1 + Math.sin(state.animT * 3) * 0.03;
    parts.q.scale.setScalar((0.2 + state.q * 0.02) * pulse);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'E = ' + fmt(field(state.r), 0) + ' Н/Кл', 0, 2.6, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphE = P.makeGraph('graphE', drawE);
    P.range('qRange', function (v) { state.q = v; update(); });
    P.range('rRange', function (v) { state.r = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
