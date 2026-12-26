/* Физика 11 — Производство и передача электроэнергии. Потери в ЛЭП. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 100.0, b: 110.0, c: 10.0, mode: 'ЛЭП', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, flow: [] };
  var graph = null;

  function Pw() { return state.a * 1e6; }
  function Uv() { return Math.max(1, state.b * 1e3); }
  function currentI() { return Pw() / Uv(); }
  function lossMW() { return currentI() * currentI() * state.c / 1e6; }
  function eff() { return P.clamp((1 - lossMW() / Math.max(0.001, state.a)) * 100, -9999, 100); }
  function lossColor(r) {
    var red = Math.round(34 + r * (239 - 34));
    var grn = Math.round(197 + r * (68 - 197));
    var blu = Math.round(94 + r * (68 - 94));
    return (red << 16) | (grn << 8) | blu;
  }

  function drawGraph(ctx, w, h, c) {
    var xMax = 220, yMax = state.a * 1.2;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 10, xMax: xMax, yMin: 0, yMax: yMax,
      xStep: P.niceStep((xMax - 10) / 4), yStep: P.niceStep(yMax / 4),
      xLabel: 'U, кВ', yLabel: 'ΔP, МВт',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    var lossAt = function (uKV) { var u = Math.max(1, uKV * 1e3); var ii = Pw() / u; return ii * ii * state.c / 1e6; };
    P.curve(ctx, g, 10, xMax, lossAt, c.accent, 2.5, 160);
    var dP = lossMW();
    if (state.b >= 10 && state.b <= xMax && dP <= yMax) {
      P.seg(ctx, g, state.b, 0, state.b, dP, '#f59e0b', 1.4);
      P.point(ctx, g, g.xOf(state.b), g.yOf(dP), 'ΔP=' + fmt(dP, 1) + ' МВт', c.accent);
    }
    P.formula(ctx, g, 'ΔP = P²·R/U², P = ' + fmt(state.a, 0) + ' МВт, R = ' + fmt(state.c, 1) + ' Ом', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 0) + ' МВт';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 0) + ' кВ';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 1) + ' Ом';
    if ($('result')) $('result').textContent =
      'I = P/U = ' + fmt(currentI(), 1) + ' А; ΔP = I²R = ' + fmt(lossMW(), 2) + ' МВт; КПД = ' + fmt(eff(), 1) + ' %';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 15, theta: 0.5, phi: 1.0, target: [0, 2, 0] });
    if (!lab) return;
    parts.gen = lab.addBox({ width: 1.2, height: 2.0, depth: 1.2, color: 0x4f46e5, x: -4.5, y: 1.0, z: 0 });
    parts.city = lab.addBox({ width: 1.6, height: 2.4, depth: 1.6, color: 0x0ea5e9, x: 4.5, y: 1.2, z: 0 });
    parts.pylonA = lab.addCylinder({ radius: 0.08, height: 4, color: 0x64748b, x: -2, y: 2, z: 0 });
    parts.pylonB = lab.addCylinder({ radius: 0.08, height: 4, color: 0x64748b, x: 2, y: 2, z: 0 });
    parts.armA = lab.addBox({ width: 1.6, height: 0.1, depth: 0.1, color: 0x64748b, x: -2, y: 3.7, z: 0 });
    parts.armB = lab.addBox({ width: 1.6, height: 0.1, depth: 0.1, color: 0x64748b, x: 2, y: 3.7, z: 0 });
    parts.wire = lab.addLine([[-4.5, 3.7, 0], [4.5, 3.7, 0]], { color: 0x94a3b8, opacity: 0.8 });
    var i;
    for (i = 0; i < 6; i++) {
      parts.flow.push(lab.addSphere({ radius: 0.18, color: 0x22c55e, emissive: 0x22c55e, x: -4.5, y: 3.7, z: 0 }));
    }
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
    var ratio = P.clamp(lossMW() / Math.max(1, state.a), 0, 1);
    var speed = 1.0 + 3.0 * P.clamp(currentI() / 1000, 0, 1);
    var i;
    for (i = 0; i < parts.flow.length; i++) {
      var x = -4.5 + ((i / parts.flow.length) * 9 + state.animT * speed) % 9;
      parts.flow[i].position.x = x;
      var m = parts.flow[i].material;
      if (m.emissive) m.emissiveIntensity = 0.25 + 1.4 * ratio;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var ratio = P.clamp(lossMW() / Math.max(1, state.a), 0, 1);
    var col = lossColor(ratio), i;
    for (i = 0; i < parts.flow.length; i++) {
      parts.flow[i].material.color.setHex(col);
      if (parts.flow[i].material.emissive) parts.flow[i].material.emissive.setHex(col);
    }
    P.setLabel(lab, parts.label,
      state.mode + ': P=' + fmt(state.a, 0) + ' МВт, U=' + fmt(state.b, 0) + ' кВ, потери ' + fmt(lossMW(), 1) + ' МВт',
      0, 5.0, 0, 0.3);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
