/* Физика 10 — Работа сил поля. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { q: 2, e: 1000, d: 0.1, running: true, animT: 0 };
  var lab = null, parts = { label: {}, fieldLines: [], ready: false };
  var graphA = null;

  function work(d) { return state.q * 1e-6 * state.e * d; }

  function drawA(ctx, w, h, c) {
    var yMax = Math.max(1e-6, state.q * 1e-6 * state.e * 1.0);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 1, xStep: 0.2, yMin: 0, yMax: yMax,
      xLabel: 'Δr, м', yLabel: 'A, Дж', yFmt: function (v) { return fmt(v, 4); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 1, function (x) { return state.q * 1e-6 * state.e * x; }, c.accent, 2.5);
    P.formula(ctx, g, 'A = q·E·Δr, E = ' + fmt(state.e, 0) + ' Н/Кл', c.strong);
    P.point(ctx, g, g.xOf(state.d), g.yOf(work(state.d)), 'Δr=' + fmt(state.d, 2), c.accent);
  }

  function update() {
    var o;
    o = $('qOut'); if (o) o.textContent = fmt(state.q, 2) + ' мкКл';
    o = $('eOut'); if (o) o.textContent = fmt(state.e, 0) + ' Н/Кл';
    o = $('dOut'); if (o) o.textContent = fmt(state.d, 2) + ' м';
    var f = $('f1');
    if (f) f.textContent = 'A = q·E·Δr = ' + fmt(state.q, 1) + '·10⁻⁶·' + fmt(state.e, 0) + '·' + fmt(state.d, 2) + ' = ' + fmt(work(state.d), 5) + ' Дж';
    state.animT = 0;
    updateScene();
    if (graphA) graphA.redraw();
  }

  function setLine(ln, x0, y0, x1, y1) {
    ln.geometry.dispose();
    ln.geometry = new lab.THREE.BufferGeometry().setFromPoints([
      new lab.THREE.Vector3(x0, y0, 0), new lab.THREE.Vector3(x1, y1, 0)
    ]);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.4, phi: 1.0, target: [0, 1, 0] });
    if (!lab) return;
    parts.fieldLines = [];
    var ys = [0.2, 0.9, 1.6], j;
    for (j = 0; j < ys.length; j++) {
      parts.fieldLines.push(lab.addLine([[-3, ys[j], 0], [3, ys[j], 0]], { color: 0x94a3b8, opacity: 0.7 }));
      parts.fieldLines.push(lab.addCone({ radius: 0.09, height: 0.24, color: 0x94a3b8, x: 2.75, y: ys[j], z: 0, rz: -Math.PI / 2 }));
    }
    parts.start = lab.addSphere({ radius: 0.16, color: 0xfbbf24, x: 1.6, y: 0.9, z: 0, opacity: 0.5, transparent: true });
    parts.q = lab.addSphere({ radius: 0.24, color: 0xef4444, x: 1.6, y: 0.9, z: 0 });
    parts.arrow = lab.addLine([[1.6, 0.9, 0], [1.6, 0.9, 0]], { color: 0x10b981 });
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
    var bob = Math.sin(state.animT * 2) * 0.05;
    parts.q.position.y = 0.9 + bob;
    parts.start.position.y = 0.9 + bob;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var disp = 0.6 + state.d * 2.4;
    var endX = 1.6 - disp;
    parts.q.position.x = endX;
    parts.q.material.color.setHex(state.q >= 0 ? 0xef4444 : 0x3b82f6);
    parts.q.scale.setScalar(0.7 + Math.abs(state.q) * 0.05);
    parts.start.position.x = 1.6;
    setLine(parts.arrow, 1.6, 0.9, endX, 0.9);
    var op = 0.3 + (state.e / 2000) * 0.6, i;
    for (i = 0; i < parts.fieldLines.length; i++) parts.fieldLines[i].material.opacity = op;
    P.setLabel(lab, parts.label, 'A = ' + fmt(work(state.d), 5) + ' Дж', 0, 2.4, 0, 0.26);
    animate();
  }

  P.init(function () {
    graphA = P.makeGraph('graphA', drawA);
    P.range('qRange', function (v) { state.q = v; update(); });
    P.range('eRange', function (v) { state.e = v; update(); });
    P.range('dRange', function (v) { state.d = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
