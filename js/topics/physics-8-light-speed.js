/* Физика 8 — §33 Скорость света. t = s/v. График t(s). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var MED = {
    vacuum: { v: 3e8, name: 'Вакуум' },
    air: { v: 2.997e8, name: 'Воздух' },
    water: { v: 2.25e8, name: 'Вода' },
    glass: { v: 2.0e8, name: 'Стекло' }
  };
  var state = { med: 'vacuum', s: 150, running: true };
  var lab = null, parts = { dots: [], label: {} };
  var graph = null;

  function med() { return MED[state.med] || MED.vacuum; }
  function vKm() { return med().v / 1000; }
  function timeAt(s) { return s * 1e6 / vKm(); }
  function time() { return timeAt(state.s); }

  function update() {
    var o = P8.$('distOut'); if (o) o.textContent = P8.fmt(state.s, 0) + ' млн км';
    var t = time();
    P8.$('f1').textContent = 'v = ' + P8.fmt(vKm(), 0) + ' км/с (' + med().name + ')';
    P8.$('f2').textContent = 't = ' + P8.fmt(state.s, 0) + '·10⁶ / ' + P8.fmt(vKm(), 0) + ' = ' + P8.fmt(t, 1) + ' с';
    P8.$('f3').textContent = 't = ' + P8.fmt(t, 1) + ' / 60 = ' + P8.fmt(t / 60, 2) + ' мин';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.35, phi: 1.2, target: [0, 1.8, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 5.8, height: 0.08, depth: 2.0, color: 0x475569, x: 0, y: 0.55, z: 0, metalness: 0.25 });
    lab.addSphere({ radius: 0.34, color: 0xfef08a, emissive: 0xfacc15, x: -2.5, y: 1.7, z: 0, roughness: 0.2 });
    // Препятствие
    lab.addBox({ width: 0.4, height: 0.9, depth: 1.6, color: 0x334155, x: -0.5, y: 1.7, z: 0, metalness: 0.3, roughness: 0.5 });
    // Экран
    parts.screen = lab.addBox({ width: 0.12, height: 2.4, depth: 2.4, color: 0xf8fafc, x: 2.6, y: 1.7, z: 0, roughness: 0.5 });
    // Лучи
    var paths = [
      [[-2.45, 1.87, 0], [2.52, 2.5, 0]],
      [[-2.45, 1.53, 0], [2.52, 0.9, 0]]
    ];
    for (var i = 0; i < paths.length; i++) {
      lab.addLine(paths[i], { color: 0xfde047, opacity: 0.8 });
      var d = lab.addSphere({ radius: 0.075, color: 0xfde047, emissive: 0xeab308, x: paths[i][0][0], y: paths[i][0][1], z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, path: paths[i], ph: i * 0.5, speed: 0.4 });
    }
    // Средний луч упирается в препятствие
    var blocked = [[-2.45, 1.7, 0], [-0.72, 1.7, 0]];
    lab.addLine(blocked, { color: 0xfde047, opacity: 0.8 });
    var d3 = lab.addSphere({ radius: 0.075, color: 0xfde047, emissive: 0xeab308, x: -2.45, y: 1.7, z: 0, roughness: 0.3 });
    parts.dots.push({ mesh: d3, path: blocked, ph: 0.25, speed: 0.55 });
    lab.addLabel('Источник', { x: -2.5, y: 2.45, z: 0, height: 0.24 });
    lab.addLabel('Препятствие', { x: -0.5, y: 2.55, z: 0, height: 0.24 });
    lab.addLabel('Экран', { x: 2.6, y: 3.1, z: 0, height: 0.24 });
    parts.t = 0;
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var factor = 3e8 / med().v;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var p = P8.pathPoint(d.path, parts.t * d.speed / factor + d.ph);
      if (p) d.mesh.position.set(p[0], p[1], p[2]);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P8.setLabel(lab, parts.label,
      med().name + ': v = ' + P8.fmt(vKm(), 0) + ' км/с,  s = ' + P8.fmt(state.s, 0) + ' млн км,  t = ' + P8.fmt(time(), 1) + ' с',
      0, 3.5, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(timeAt(300) * 1.1, 1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 300, xStep: 75, yMin: 0, yMax: yMax,
      xLabel: 'расстояние s, млн км', yLabel: 't, с', colors: c,
      yFmt: function (v) { return P8.fmt(v, 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 300, timeAt, c, 2);
    P8.point(ctx, g, g.xOf(state.s), g.yOf(time()),
      's = ' + P8.fmt(state.s, 0) + ' млн км, t = ' + P8.fmt(time(), 1) + ' с', c);
    P8.formula(ctx, g, 't = s / v', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('mediumSelect', function (v) { state.med = v; update(); });
    P8.range('distRange', function (v) { state.s = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
