/* Физика 8 — §39 Глаз как оптическая система. D = 1/d + 1/f (f = 0,02 м). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var F_EYE = 0.02;
  var state = { d: 1, running: true };
  var lab = null, parts = { rays: [], lVal: {}, lObj: {} };
  var graph = null;

  function powerAt(d) { return 1 / d + 1 / F_EYE; }
  function power() { return powerAt(state.d); }
  function focal() { return 1 / power(); }

  function update() {
    var o = P8.$('distOut'); if (o) o.textContent = P8.fmt(state.d, 1) + ' м';
    var D = power();
    P8.$('f1').textContent = 'D = 1 / ' + P8.fmt(state.d, 1) + ' + 1 / ' + P8.fmt(F_EYE, 2) + ' = ' + P8.fmt(D, 2) + ' дптр';
    P8.$('f2').textContent = 'F = 1 / ' + P8.fmt(D, 2) + ' = ' + P8.fmt(focal(), 4) + ' м = ' + P8.fmt(focal() * 100, 2) + ' см';
    P8.$('f3').textContent = 'D − 50 = ' + P8.fmt(D - 50, 2) + ' дптр';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.2, phi: 1.38, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    // Глазное яблоко
    parts.eye = lab.addSphere({
      radius: 1.4, color: 0xbfdbfe, opacity: 0.16, transparent: true,
      x: 0, y: 1.6, z: 0, roughness: 0.2, depthWrite: false
    });
    // Хрусталик
    parts.lens = lab.addSphere({
      radius: 0.7, color: 0x93c5fd, opacity: 0.55, transparent: true,
      x: -1.0, y: 1.6, z: 0, roughness: 0.2, depthWrite: false
    });
    parts.lens.scale.set(0.35, 1, 0.85);
    // Сетчатка
    parts.retina = lab.addBox({
      width: 0.08, height: 2.2, depth: 2.2, color: 0xfca5a5, emissive: 0x7f1d1d,
      x: 1.15, y: 1.6, z: 0, roughness: 0.4
    });
    // Предмет (стрелка)
    parts.objBody = lab.addBox({ width: 0.14, height: 0.6, depth: 0.14, color: 0xf59e0b, x: -2, y: 1.9, z: 0, roughness: 0.4 });
    parts.objTip = lab.addCone({ radius: 0.12, height: 0.22, color: 0xf59e0b, x: -2, y: 2.31, z: 0, roughness: 0.4 });
    lab.addLabel('Хрусталик', { x: -1.0, y: 3.05, z: 0, height: 0.24 });
    lab.addLabel('Сетчатка', { x: 1.15, y: 3.05, z: 0, height: 0.24 });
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
      var m = lab.addSphere({ radius: 0.065, color: 0xfde047, emissive: 0xeab308, x: pts[0][0], y: pts[0][1], z: 0.03, roughness: 0.3 });
      dots.push({ mesh: m, ph: i / nDots });
    }
    parts.rays.push({ line: line, dots: dots, path: pts, speed: speed });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var s = 1.0 + 1.8 * Math.log(state.d / 0.2) / Math.log(25);
    var ox = -1.0 - s;
    parts.objBody.position.set(ox, 1.6 + 0.3, 0);
    parts.objTip.position.set(ox, 1.6 + 0.6 + 0.11, 0);
    var T = [ox, 1.6 + 0.71, 0];
    var R = [1.15, 1.33, 0];
    clearRays();
    addRay([T, [-1.0, 2.2], R], 0xfde047, 0.9, 2, 0.42);
    addRay([T, [-1.0, 1.0], R], 0xfde047, 0.9, 2, 0.42);
    addRay([T, [-1.0, 1.6], R], 0xfb923c, 0.75, 1, 0.36);
    P8.setLabel(lab, parts.lObj, 'Предмет', ox, 0.95, 0, 0.24);
    P8.setLabel(lab, parts.lVal,
      'D = ' + P8.fmt(power(), 2) + ' дптр;  на сетчатке — уменьшенное перевёрнутое изображение',
      0, 3.6, 0, 0.27);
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
    parts.retina.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(parts.t * 3);
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0.2, xMax: 5, xStep: 1.2, yMin: 48, yMax: 56, yStep: 2,
      xLabel: 'расстояние до предмета d, м', yLabel: 'D, дптр', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.2, 5, powerAt, c, 80);
    P8.point(ctx, g, g.xOf(state.d), g.yOf(power()),
      'd = ' + P8.fmt(state.d, 1) + ' м, D = ' + P8.fmt(power(), 2) + ' дптр', c);
    P8.formula(ctx, g, 'D = 1/d + 1/f', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('distRange', function (v) { state.d = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
