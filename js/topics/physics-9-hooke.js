/* Физика 9 — §19 Сила упругости. Закон Гука: F = k·x. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { k: 100, x: 5, running: true, oscT: 0 };
  var lab = null, parts = { spring: null, weight: null, label: {} };
  var graph = null, TOP_Y = 4.15, L0 = 1.45;

  function force() { return state.k * state.x / 100; }
  function stretchBase() { return state.x * 0.05; }
  function stretchNow() {
    if (!state.running) return stretchBase();
    return stretchBase() + 0.12 * Math.exp(-1.4 * state.oscT) * Math.cos(6.5 * state.oscT);
  }

  function update() {
    var o = $('kOut'); if (o) o.textContent = fmt(state.k, 0) + ' Н/м';
    o = $('xOut'); if (o) o.textContent = fmt(state.x, 0) + ' см';
    var xm = state.x / 100, F = force();
    $('f1').textContent = 'F = ' + fmt(state.k, 0) + ' · ' + fmt(xm, 3) + ' = ' + fmt(F, 2) + ' Н';
    $('f2').textContent = 'x = F / k = ' + fmt(F, 2) + ' / ' + fmt(state.k, 0) + ' = ' + fmt(F / state.k, 3) + ' м';
    $('f3').textContent = 'k = ' + fmt(F, 2) + ' / ' + fmt(xm, 3) + ' = ' + fmt(state.k, 0) + ' Н/м';
    state.oscT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12.5, theta: 0.38, phi: 1.14, target: [0, 2.5, 0], fov: 45 });
    if (!lab) return;
    // Штатив
    lab.addBox({ width: 4.8, height: 0.22, depth: 1.7, color: 0x475569, x: 0, y: 0.11, z: 0, metalness: 0.25 });
    lab.addBox({ width: 0.26, height: 4.3, depth: 0.34, color: 0x64748b, x: -2.05, y: 2.15, z: 0, metalness: 0.25 });
    lab.addBox({ width: 0.26, height: 4.3, depth: 0.34, color: 0x64748b, x: 2.05, y: 2.15, z: 0, metalness: 0.25 });
    lab.addBox({ width: 4.4, height: 0.2, depth: 0.5, color: 0x94a3b8, x: 0, y: 4.3, z: 0, metalness: 0.25 });
    lab.addCylinder({ radius: 0.16, height: 0.3, color: 0xf59e0b, x: 0, y: 4.12, z: 0 });
    // Пружина (линия-спираль, геометрия перестраивается)
    parts.spring = lab.addLine([[0, TOP_Y, 0], [0, TOP_Y - 2, 0]], { color: 0x3b82f6 });
    // Груз
    parts.weight = lab.addBox({ width: 0.9, height: 0.72, depth: 0.9, color: 0xef4444, x: 0, y: 1, z: 0, metalness: 0.2, roughness: 0.45 });
    lab.addLabel('Груз', { x: 0, y: 0.55, z: 0, height: 0.23, parent: parts.weight });
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.oscT += dt;
      P.animTime(state.oscT);
      animate();
    });
  }

  function springPts(topY, bottomY) {
    var pts = [], n = 120, turns = 9, radius = 0.34;
    for (var i = 0; i <= n; i++) {
      var f = i / n;
      var ang = f * turns * Math.PI * 2;
      pts.push([radius * Math.cos(ang), topY + (bottomY - topY) * f, radius * Math.sin(ang)]);
    }
    return pts;
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var st = stretchNow();
    var bottomY = TOP_Y - (L0 + st);
    var pts = springPts(TOP_Y, bottomY);
    parts.spring.geometry.dispose();
    parts.spring.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
    parts.weight.position.y = bottomY - 0.38;
    parts.spring.visible = true;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'k = ' + fmt(state.k, 0) + ' Н/м; x = ' + fmt(state.x, 0) + ' см; F = k·x = ' + fmt(force(), 2) + ' Н', 0, 4.9, 0, 0.3);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(2, Math.ceil((state.k * 0.2) * 1.12 / 2) * 2);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 20, xStep: 5, yMin: 0, yMax: yMax,
      xLabel: 'удлинение x, см', yLabel: 'F, Н'
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 20, state.k * 0.2, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.x), g.yOf(force()), 'x = ' + fmt(state.x, 0) + ' см; F = ' + fmt(force(), 2) + ' Н', c.accent);
    P.formula(ctx, g, 'F = k·x  (k = ' + fmt(state.k, 0) + ' Н/м)', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('kRange', function (v) { state.k = v; update(); });
    P.range('xRange', function (v) { state.x = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
