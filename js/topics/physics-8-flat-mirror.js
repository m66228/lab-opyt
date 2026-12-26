/* Физика 8 — §35 Плоское зеркало. L = 2d, h′ = h. График L(d). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var BASE_Y = 0.3;
  var state = { d: 2, h: 1.7, running: true };
  var lab = null, parts = { ray: null, lObj: {}, lImg: {}, lVal: {} };
  var graph = null;

  function total() { return 2 * state.d; }

  function update() {
    var o = P8.$('distOut'); if (o) o.textContent = P8.fmt(state.d, 2) + ' м';
    o = P8.$('heightOut'); if (o) o.textContent = P8.fmt(state.h, 1) + ' м';
    P8.$('f1').textContent = 'L = 2 · ' + P8.fmt(state.d, 2) + ' = ' + P8.fmt(total(), 2) + ' м';
    P8.$('f2').textContent = 'h′ = h = ' + P8.fmt(state.h, 1) + ' м';
    P8.$('f3').textContent = 'мнимое, равное, симметричное';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.45, phi: 1.15, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 5.8, height: 0.08, depth: 3.2, color: 0x475569, x: 0, y: 0.26, z: 0, metalness: 0.25 });
    // Плоское зеркало
    parts.mirror = lab.addBox({
      width: 0.06, height: 2.9, depth: 2.6, color: 0xbfdbfe, opacity: 0.45, transparent: true,
      x: 0, y: 1.75, z: 0, metalness: 0.5, roughness: 0.1
    });
    lab.addLabel('Зеркало', { x: 0, y: 0.55, z: 1.5, height: 0.24 });
    // Предмет
    parts.objBody = lab.addBox({ width: 0.16, height: 1, depth: 0.16, color: 0xf59e0b, x: -1, y: 1, z: 0, roughness: 0.4 });
    parts.objTip = lab.addCone({ radius: 0.16, height: 0.28, color: 0xf59e0b, x: -1, y: 2, z: 0, roughness: 0.4 });
    // Изображение (мнимое)
    parts.imgBody = lab.addBox({ width: 0.16, height: 1, depth: 0.16, color: 0x60a5fa, opacity: 0.5, transparent: true, x: 1, y: 1, z: 0, roughness: 0.4 });
    parts.imgTip = lab.addCone({ radius: 0.16, height: 0.28, color: 0x60a5fa, opacity: 0.5, transparent: true, x: 1, y: 2, z: 0, roughness: 0.4 });
    // Глаз наблюдателя
    lab.addSphere({ radius: 0.17, color: 0x334155, x: -2.8, y: 2.1, z: 0.35, roughness: 0.4 });
    parts.t = 0;
    parts.ready = true;
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      animate();
    });
  }

  function clearRay() {
    if (!parts.ray) return;
    if (parts.ray.line) lab.remove(parts.ray.line);
    if (parts.ray.axis) lab.remove(parts.ray.axis);
    for (var i = 0; i < parts.ray.dots.length; i++) lab.remove(parts.ray.dots[i].mesh);
    parts.ray = null;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var ds = state.d * 0.5, hs = state.h * 0.9;
    var tipY = BASE_Y + hs + 0.28;
    parts.objBody.position.set(-ds, BASE_Y + hs / 2, 0);
    parts.objBody.scale.y = hs;
    parts.objTip.position.set(-ds, BASE_Y + hs + 0.14, 0);
    parts.imgBody.position.set(ds, BASE_Y + hs / 2, 0);
    parts.imgBody.scale.y = hs;
    parts.imgTip.position.set(ds, BASE_Y + hs + 0.14, 0);

    P8.setLabel(lab, parts.lObj, 'Предмет', -ds, BASE_Y + hs + 0.7, 0, 0.24);
    P8.setLabel(lab, parts.lImg, 'Изображение', ds, BASE_Y + hs + 0.7, 0, 24 / 100);
    P8.setLabel(lab, parts.lVal,
      'd = ' + P8.fmt(state.d, 2) + ' м, L = 2d = ' + P8.fmt(total(), 2) + ' м, h′ = ' + P8.fmt(state.h, 1) + ' м',
      0, 3.4, 0, 0.27);

    clearRay();
    // Луч: кончик предмета — зеркало — глаз
    var T = [-ds, tipY, 0];
    var M = [0, (tipY + 2.1) / 2, 0];
    var E = [-2.8, 2.1, 0.35];
    var line = lab.addLine([T, M, E], { color: 0xfde047, opacity: 0.85 });
    var axis = lab.addLine([T, [ds, tipY, 0]], { color: 0x94a3b8, opacity: 0.45 });
    var dots = [];
    for (var i = 0; i < 2; i++) {
      var m = lab.addSphere({ radius: 0.075, color: 0xfde047, emissive: 0xeab308, x: T[0], y: T[1], z: 0.02, roughness: 0.3 });
      dots.push({ mesh: m, ph: i / 2 });
    }
    parts.ray = { line: line, axis: axis, dots: dots, path: [T, M, E] };
  }

  function animate() {
    if (!lab || !parts.ray || !parts.ready) return;
    for (var i = 0; i < parts.ray.dots.length; i++) {
      var p = P8.pathPoint(parts.ray.path, parts.t * 0.4 + parts.ray.dots[i].ph);
      if (p) parts.ray.dots[i].mesh.position.set(p[0], p[1], 0.03);
    }
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0.5, xMax: 5, xStep: 1.125, yMin: 0, yMax: 11, yStep: 2.75,
      xLabel: 'расстояние до зеркала d, м', yLabel: 'L = 2d, м', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.5, 5, function (d) { return 2 * d; }, c, 2);
    P8.point(ctx, g, g.xOf(state.d), g.yOf(total()),
      'd = ' + P8.fmt(state.d, 2) + ' м, L = ' + P8.fmt(total(), 2) + ' м', c);
    P8.formula(ctx, g, 'L = 2 · d', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('distRange', function (v) { state.d = v; update(); });
    P8.range('heightRange', function (v) { state.h = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
