/* Физика 9 — §24 Вес. P = m(g + a); невесомость и перегрузки. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var G = 9.8, state = { m: 5, a: 2, running: true, animT: 0 };
  var lab = null, parts = { spring: null, scaleBody: null, pointer: null, load: null, arrow: null, label: {}, labelP: {} };
  var graph = null, TOP_Y = 4.32, RULER_X = 0.62;

  function weight() { return Math.max(0, state.m * (G + state.a)); }
  function weightState() {
    if (state.a <= -G + 1e-9) return 'невесомость: P = 0';
    if (state.a > 1e-9) return 'перегрузка: вес больше силы тяжести';
    if (state.a < -1e-9) return 'вес меньше силы тяжести';
    return 'вес равен силе тяжести';
  }

  function update() {
    var o = $('massOut'); if (o) o.textContent = fmt(state.m, 1) + ' кг';
    o = $('aOut'); if (o) o.textContent = (state.a >= 0 ? '+' : '−') + fmt(Math.abs(state.a), 1) + ' м/с²';
    var Pw = weight();
    $('f1').textContent = 'P = ' + fmt(state.m, 1) + ' · (9,8 ' + (state.a >= 0 ? '+ ' : '− ') + fmt(Math.abs(state.a), 1) + ')';
    $('f2').textContent = 'P = ' + fmt(state.m, 1) + ' · ' + fmt(Math.max(0, G + state.a), 1) + ' = ' + fmt(Pw, 2) + ' Н';
    $('f3').textContent = 'P₀ = ' + fmt(state.m, 1) + ' · 9,8 = ' + fmt(state.m * G, 2) + ' Н';
    $('f4').textContent = weightState();
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.4, phi: 1.14, target: [0, 2.6, 0], fov: 45 });
    if (!lab) return;
    // Кабина лифта: пол, потолок, стойки, прозрачная задняя стенка
    lab.addBox({ width: 3.4, height: 0.2, depth: 2.7, color: 0x475569, x: 0, y: 0.2, z: 0, metalness: 0.3 });
    lab.addBox({ width: 3.4, height: 0.2, depth: 2.7, color: 0x475569, x: 0, y: 4.55, z: 0, metalness: 0.3 });
    lab.addBox({ width: 0.16, height: 4.35, depth: 0.16, color: 0x94a3b8, x: -1.62, y: 2.38, z: 1.27 });
    lab.addBox({ width: 0.16, height: 4.35, depth: 0.16, color: 0x94a3b8, x: 1.62, y: 2.38, z: 1.27 });
    lab.addBox({ width: 0.16, height: 4.35, depth: 0.16, color: 0x94a3b8, x: -1.62, y: 2.38, z: -1.27 });
    lab.addBox({ width: 0.16, height: 4.35, depth: 0.16, color: 0x94a3b8, x: 1.62, y: 2.38, z: -1.27 });
    lab.addBox({ width: 3.25, height: 4.2, depth: 0.06, color: 0x93c5fd, x: 0, y: 2.38, z: -1.3, opacity: 0.12, side: 'double', depthWrite: false });
    lab.addLabel('Кабина лифта', { x: 0, y: 0.62, z: 0.9, height: 0.24 });
    // Кронштейн и динамометр
    lab.addBox({ width: 0.5, height: 0.14, depth: 0.5, color: 0xf59e0b, x: 0, y: 4.4, z: 0 });
    parts.spring = lab.addLine([[0, TOP_Y, 0], [0, 3, 0]], { color: 0x3b82f6 });
    parts.scaleBody = lab.addBox({ width: 0.46, height: 0.42, depth: 0.34, color: 0xf8fafc, x: 0, y: 2.75, z: 0, opacity: 0.55, roughness: 0.3 });
    // Линейка шкалы
    lab.addBox({ width: 0.08, height: 2.0, depth: 0.1, color: 0x64748b, x: RULER_X, y: 3.35, z: 0 });
    for (var i = 0; i < 9; i++) {
      lab.addBox({ width: 0.2, height: 0.035, depth: 0.12, color: i % 2 === 0 ? 0xef4444 : 0x475569, x: RULER_X - 0.1, y: 2.5 + i * 0.22, z: 0 });
    }
    parts.pointer = lab.addBox({ width: 0.34, height: 0.07, depth: 0.16, color: 0xef4444, x: RULER_X - 0.2, y: 2.8, z: 0 });
    // Груз на крючке
    parts.load = lab.addBox({ width: 1, height: 1, depth: 1, color: 0x4f46e5, x: 0, y: 1.8, z: 0, metalness: 0.15, roughness: 0.45 });
    lab.addCylinder({ radius: 0.05, height: 0.35, color: 0x475569, x: 0, y: 0.55, z: 0, parent: parts.load });
    // Стрелка ускорения
    parts.arrow = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x10b981 });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT);
      animate();
    });
  }

  function springPts(topY, bottomY) {
    var pts = [], n = 80, turns = 7, radius = 0.17;
    for (var i = 0; i <= n; i++) {
      var f = i / n, ang = f * turns * Math.PI * 2;
      pts.push([radius * Math.cos(ang), topY + (bottomY - topY) * f, radius * Math.sin(ang)]);
    }
    return pts;
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var Pw = weight();
    var L = 0.45 + (Pw / 198) * 1.05;
    var Lvis = Pw > 0 ? L + 0.035 * Math.sin(state.animT * 3.2) : 0.18;
    var bottomY = TOP_Y - Lvis;
    var pts = springPts(TOP_Y, bottomY);
    parts.spring.geometry.dispose();
    parts.spring.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
    parts.pointer.position.y = bottomY;
    parts.scaleBody.position.y = bottomY - 0.06;
    var size = 0.52 + state.m * 0.035;
    parts.load.scale.set(size, size, size);
    parts.load.position.set(0, bottomY - 0.55 - size / 2, 0);
    parts.load.visible = true;
    // Стрелка ускорения
    if (Math.abs(state.a) < 0.05) {
      parts.arrow.visible = false;
    } else {
      parts.arrow.visible = true;
      var dir = state.a > 0 ? 1 : -1;
      var y0 = 2.9, y1 = 2.9 + dir * P.clamp(Math.abs(state.a) * 0.1, 0.4, 1.0);
      var pts2 = [
        new lab.THREE.Vector3(2.05, y0, 0), new lab.THREE.Vector3(2.05, y1, 0),
        new lab.THREE.Vector3(2.05, y1, 0), new lab.THREE.Vector3(1.88, y1 - dir * 0.22, 0),
        new lab.THREE.Vector3(2.05, y1, 0), new lab.THREE.Vector3(2.22, y1 - dir * 0.22, 0)
      ];
      parts.arrow.geometry.dispose();
      parts.arrow.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts2);
      parts.arrow.material.color.setHex(state.a > 0 ? 0x10b981 : 0xf59e0b);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var n = weightState();
    P.setLabel(lab, parts.label, 'm = ' + fmt(state.m, 1) + ' кг;  a = ' + (state.a >= 0 ? '+' : '−') + fmt(Math.abs(state.a), 1) + ' м/с²;  динамометр: P = ' + fmt(weight(), 2) + ' Н', 0, 5.25, 0, 0.3);
    P.setLabel(lab, parts.labelP, n, 0, 0.95, 1.05, 0.22);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(20, Math.ceil((state.m * (G + 10)) * 1.1 / 20) * 20);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: -10, xMax: 10, xStep: 2.5, yMin: 0, yMax: yMax,
      xLabel: 'ускорение лифта a, м/с² (вверх +)', yLabel: 'P, Н',
      xFmt: function (v) { return (v > 0 ? '+' : '') + fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    // Начало графика: a = -g
    P.seg(ctx, g, -G, 0, 10, state.m * (G + 10), c.accent, 2.5);
    // Нулевая часть при a < -g
    P.seg(ctx, g, -10, 0, -G, 0, '#94a3b8', 2.5);
    P.seg(ctx, g, 0, state.m * G, 0, state.m * G, '#94a3b8', 1, 1);
    P.point(ctx, g, g.xOf(state.a), g.yOf(weight()), 'a = ' + (state.a >= 0 ? '+' : '') + fmt(state.a, 1) + ' м/с²; P = ' + fmt(weight(), 2) + ' Н', c.accent);
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = '#10b981'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('невесомость при a = −g', g.padL + 10, g.padT + 24);
    P.formula(ctx, g, 'P = m(g + a)', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('massRange', function (v) { state.m = v; update(); });
    P.range('aRange', function (v) { state.a = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
