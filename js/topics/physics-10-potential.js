/* Физика 10 — Разность потенциалов. Напряжение. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { phi1: 100, phi2: 40, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphU = null;

  function U() { return state.phi1 - state.phi2; }

  function bar(ctx, g, c, x, v, color, name) {
    var x0 = g.xOf(x) - 22, y1 = g.yOf(0), y0 = g.yOf(v);
    ctx.fillStyle = color; ctx.globalAlpha = 0.85;
    ctx.fillRect(x0, y0, 44, y1 - y0); ctx.globalAlpha = 1;
    ctx.fillStyle = c.strong;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(name + ' = ' + fmt(v, 0) + ' В', x0 + 22, y0 - 4);
  }

  function drawU(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 2, xStep: 0.5, yMin: 0, yMax: 220,
      xLabel: 'точка', yLabel: 'φ, В', xFmt: function () { return ''; }, yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    bar(ctx, g, c, 0.5, state.phi1, '#ef4444', 'φ₁');
    bar(ctx, g, c, 1.5, state.phi2, '#3b82f6', 'φ₂');
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(g.xOf(0.5) + 22, g.yOf(state.phi2));
    ctx.lineTo(g.xOf(1.5) - 22, g.yOf(state.phi2));
    ctx.stroke();
    P.formula(ctx, g, 'U = φ₁ − φ₂ = ' + fmt(U(), 0) + ' В', c.strong);
  }

  function update() {
    var o;
    o = $('phi1Out'); if (o) o.textContent = fmt(state.phi1, 0) + ' В';
    o = $('phi2Out'); if (o) o.textContent = fmt(state.phi2, 0) + ' В';
    var f = $('f1');
    if (f) f.textContent = 'U = φ₁ − φ₂ = ' + fmt(state.phi1, 0) + ' − ' + fmt(state.phi2, 0) + ' = ' + fmt(U(), 1) + ' В';
    state.animT = 0;
    updateScene();
    if (graphU) graphU.redraw();
  }

  function potColor(v) {
    var t = P.clamp(v / 200, 0, 1);
    var r = Math.round(59 + (239 - 59) * t), g = Math.round(130 + (68 - 130) * t), b = Math.round(246 + (68 - 246) * t);
    return (r << 16) | (g << 8) | b;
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
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 1, 0] });
    if (!lab) return;
    parts.a = lab.addSphere({ radius: 0.3, color: 0xef4444, x: -1.6, y: 1, z: 0 });
    parts.b = lab.addSphere({ radius: 0.3, color: 0x3b82f6, x: 1.6, y: 1, z: 0 });
    parts.link = lab.addLine([[-1.6, 1, 0], [1.6, 1, 0]], { color: 0x10b981 });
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
    var pulse = 1 + Math.sin(state.animT * 2) * 0.05;
    parts.a.scale.setScalar(pulse);
    parts.b.scale.setScalar(2 - pulse);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var yA = 0.3 + (state.phi1 / 200) * 2.0, yB = 0.3 + (state.phi2 / 200) * 2.0;
    parts.a.position.y = yA; parts.b.position.y = yB;
    parts.a.material.color.setHex(potColor(state.phi1));
    parts.b.material.color.setHex(potColor(state.phi2));
    setLine(parts.link, -1.6, yA, 1.6, yB);
    P.setLabel(lab, parts.label, 'U = ' + fmt(U(), 1) + ' В', 0, 2.6, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphU = P.makeGraph('graphU', drawU);
    P.range('phi1Range', function (v) { state.phi1 = v; update(); });
    P.range('phi2Range', function (v) { state.phi2 = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
