/* Физика 8 — §36 Преломление света. sinα/sinβ = n. График β(α). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var MED = {
    water: { n: 1.33, name: 'Вода' },
    glass: { n: 1.5, name: 'Стекло' },
    diamond: { n: 2.42, name: 'Алмаз' }
  };
  var HIT_Y = 1.8;
  var state = { med: 'water', alpha: 45, running: true };
  var lab = null, parts = { rays: [], lA: {}, lB: {}, val: {} };
  var graph = null;

  function med() { return MED[state.med] || MED.water; }
  function rad(d) { return d * Math.PI / 180; }
  function betaAt(deg) {
    var s = Math.sin(rad(deg)) / med().n;
    return Math.asin(P8.clamp(s, -1, 1)) * 180 / Math.PI;
  }
  function beta() { return betaAt(state.alpha); }
  function speedKm() { return 300000 / med().n; }

  function update() {
    var o = P8.$('angleOut'); if (o) o.textContent = P8.fmt(state.alpha, 0) + '°';
    P8.$('f1').textContent = 'β = arcsin(sin ' + P8.fmt(state.alpha, 0) + '° / ' + P8.fmt(med().n, 2) + ') = ' + P8.fmt(beta(), 1) + '°';
    P8.$('f2').textContent = 'v = 300 000 / ' + P8.fmt(med().n, 2) + ' = ' + P8.fmt(speedKm(), 0) + ' км/с';
    P8.$('f3').textContent = 'n = ' + P8.fmt(med().n, 2) + ' (' + med().name + ')';
    rebuild();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.35, phi: 1.25, target: [0, 1.9, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 4.8, height: 0.08, depth: 2.6, color: 0x475569, x: 0, y: 0.3, z: 0, metalness: 0.2 });
    // Среда (нижняя полуплоскость)
    parts.medium = lab.addBox({
      width: 4.6, height: 1.5, depth: 2.4, color: 0x38bdf8, opacity: 0.3, transparent: true,
      x: 0, y: 1.05, z: 0, roughness: 0.2, depthWrite: false
    });
    lab.addBox({ width: 4.7, height: 0.03, depth: 2.5, color: 0xe0f2fe, x: 0, y: HIT_Y, z: 0, metalness: 0.4, roughness: 0.1 });
    // Нормаль
    lab.addLine([[0, 0.5, 0], [0, 3.4, 0]], { color: 0x64748b, opacity: 0.7 });
    lab.addLabel('Нормаль', { x: 0.42, y: 3.3, z: 0, height: 0.24 });
    lab.addLabel('Воздух', { x: -1.8, y: 3.15, z: 0, height: 0.24 });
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
      if (parts.rays[i].line) lab.remove(parts.rays[i].line);
      if (parts.rays[i].dots) {
        for (var j = 0; j < parts.rays[i].dots.length; j++) lab.remove(parts.rays[i].dots[j].mesh);
      }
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
    var a = rad(state.alpha), b = rad(beta());
    var H = [0, HIT_Y];
    var from = [-1.9 * Math.sin(a), HIT_Y + 1.9 * Math.cos(a)];
    var to = [1.35 * Math.sin(b), HIT_Y - 1.35 * Math.cos(b)];
    var toR = [1.1 * Math.sin(a), HIT_Y + 1.1 * Math.cos(a)];
    addRay([from, H, to], 0xfde047, 0.9, 2, 0.42);
    addRay([H, toR], 0xfde047, 0.35, 0, 0.3);
    // Подписи углов
    var mx = from[0] * 0.42 - 0.12, my = HIT_Y + (from[1] - HIT_Y) * 0.42 + 0.05;
    P8.setLabel(lab, parts.lA, 'α = ' + P8.fmt(state.alpha, 0) + '°', mx, my, 0, 0.24);
    var bx = to[0] * 0.55 + 0.22, by = HIT_Y - (HIT_Y - to[1]) * 0.55;
    P8.setLabel(lab, parts.lB, 'β = ' + P8.fmt(beta(), 1) + '°', bx, by, 0, 0.24);
    P8.setLabel(lab, parts.val,
      med().name + ': α = ' + P8.fmt(state.alpha, 0) + '°, β = ' + P8.fmt(beta(), 1) + '°, v = ' + P8.fmt(speedKm(), 0) + ' км/с',
      0, 3.75, 0, 0.27);
    parts.medium.material.color.setHex(state.med === 'water' ? 0x38bdf8 : state.med === 'glass' ? 0x93c5fd : 0xe0e7ff);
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
      xLabel: 'угол падения α, °', yLabel: 'угол преломления β, °', colors: c,
      xFmt: function (v) { return P8.fmt(v, 0); },
      yFmt: function (v) { return P8.fmt(v, 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 80, betaAt, c, 80);
    P8.point(ctx, g, g.xOf(state.alpha), g.yOf(beta()),
      'α = ' + P8.fmt(state.alpha, 0) + '°, β = ' + P8.fmt(beta(), 1) + '°', c);
    P8.formula(ctx, g, 'sin α / sin β = n', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('mediumSelect', function (v) { state.med = v; update(); });
    P8.range('angleRange', function (v) { state.alpha = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
