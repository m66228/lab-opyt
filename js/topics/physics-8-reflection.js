/* Физика 8 — §34 Отражение света. β = α. График β(α). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var LEN = 2.0, HIT_Y = 0.66;
  var state = { alpha: 45, surface: 'mirror', running: true };
  var lab = null, parts = { rays: [], lA: {}, lB: {}, val: {} };
  var graph = null;

  function rad(d) { return d * Math.PI / 180; }
  function beta() { return state.alpha; }

  function update() {
    var o = P8.$('angleOut'); if (o) o.textContent = P8.fmt(state.alpha, 0) + '°';
    P8.$('f1').textContent = 'β = α = ' + P8.fmt(state.alpha, 0) + '°';
    P8.$('f2').textContent = 'γ = 2 · ' + P8.fmt(state.alpha, 0) + '° = ' + P8.fmt(2 * state.alpha, 0) + '°';
    P8.$('f3').textContent = state.surface === 'rough' ? 'рассеянное (шероховатая поверхность)' : 'зеркальное (гладкая поверхность)';
    rebuild();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.35, phi: 1.25, target: [0, 1.8, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 4.4, height: 0.1, depth: 2.6, color: 0xbfdbfe, x: 0, y: HIT_Y - 0.05, z: 0, metalness: 0.7, roughness: 0.15 });
    // Перпендикуляр к поверхности (нормаль)
    lab.addLine([[0, HIT_Y, 0], [0, 3.0, 0]], { color: 0x64748b, opacity: 0.7 });
    lab.addLabel('нормаль', { x: 0.35, y: 2.95, z: 0, height: 0.24 });
    parts.t = 0;
    parts.ready = true;
    rebuild();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      animate();
    });
  }

  function clearRays() {
    for (var i = 0; i < parts.rays.length; i++) {
      var r = parts.rays[i];
      if (r.line) lab.remove(r.line);
      for (var j = 0; j < r.dots.length; j++) lab.remove(r.dots[j].mesh);
    }
    parts.rays = [];
  }

  function addRay(path, color, opacity, nDots, speed) {
    var pts = path.map(function (p) { return [p[0], p[1], 0]; });
    var line = lab.addLine(pts, { color: color, opacity: opacity });
    var dots = [];
    for (var i = 0; i < nDots; i++) {
      var m = lab.addSphere({ radius: 0.075, color: 0xfde047, emissive: 0xf59e0b, x: pts[0][0], y: pts[0][1], z: 0.03, roughness: 0.3 });
      dots.push({ mesh: m, ph: i / nDots });
    }
    parts.rays.push({ line: line, dots: dots, path: pts, speed: speed });
  }

  function rebuild() {
    if (!lab || !parts.ready) return;
    clearRays();
    var a = rad(state.alpha), H = [0, HIT_Y];
    var from = [-LEN * Math.sin(a), HIT_Y + LEN * Math.cos(a)];
    var rough = state.surface === 'rough';
    var outDirs;
    if (!rough) {
      outDirs = [a];
    } else {
      var degs = [20, 42, 58, 34, 70];
      outDirs = degs.map(function (d) { return rad(d); });
    }
    for (var i = 0; i < outDirs.length; i++) {
      var b = outDirs[i];
      var to = [LEN * Math.sin(b), HIT_Y + LEN * Math.cos(b)];
      if (i === 0) addRay([from, H, to], 0xfde047, 0.9, 2, 0.45);
      else addRay([from, H, to], 0xfde047, 0.75, 1, 0.35 + i * 0.04);
    }
    // Подписи углов
    var ax = from[0] * 0.5 + 0.22, ay = HIT_Y + (from[1] - HIT_Y) * 0.5 + 0.1;
    P8.setLabel(lab, parts.lA, 'α = ' + P8.fmt(state.alpha, 0) + '°', ax, ay, 0, 0.24);
    if (!rough) {
      var b0 = outDirs[0];
      var bx = LEN * Math.sin(b0) * 0.5 + 0.28, by = HIT_Y + LEN * Math.cos(b0) * 0.5 + 0.1;
      P8.setLabel(lab, parts.lB, 'β = ' + P8.fmt(beta(), 0) + '°', bx, by, 0, 0.24);
    } else {
      P8.setLabel(lab, parts.lB, 'β — разный', 0.95, 1.95, 0, 0.24);
    }
    P8.setLabel(lab, parts.val,
      rough ? 'Рассеянное отражение: лучи идут в разные стороны' :
        ('β = α = ' + P8.fmt(state.alpha, 0) + '°,  γ = 2α = ' + P8.fmt(2 * state.alpha, 0) + '°'),
      0, 3.4, 0, 0.27);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    for (var i = 0; i < parts.rays.length; i++) {
      var r = parts.rays[i];
      for (var j = 0; j < r.dots.length; j++) {
        var p = P8.pathPoint(r.path, parts.t * r.speed + r.dots[j].ph);
        if (p) r.dots[j].mesh.position.set(p[0], p[1], 0.03);
      }
    }
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 80, xStep: 20, yMin: 0, yMax: 80, yStep: 20,
      xLabel: 'угол падения α, °', yLabel: 'угол отражения β, °', colors: c
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 80, function (x) { return x; }, c, 2);
    P8.point(ctx, g, g.xOf(state.alpha), g.yOf(beta()),
      'α = ' + P8.fmt(state.alpha, 0) + '°, β = ' + P8.fmt(beta(), 0) + '°', c);
    P8.formula(ctx, g, 'β = α', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('angleRange', function (v) { state.alpha = v; update(); });
    P8.select('surfaceSelect', function (v) { state.surface = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
