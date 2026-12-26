/* Физика 8 — §40 Дефекты зрения. Очки. Близорукость D = −1/d, дальнозоркость D = 1/0,25 − 1/d. */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { defect: 'myopia', d: 0.5, running: true };
  var lab = null, parts = { rays: [], lVal: {} };
  var graph = null;

  function powerAt(d, defect) {
    if (defect === 'myopia') return -1 / d;
    return 1 / 0.25 - 1 / d;
  }
  function power() { return powerAt(state.d, state.defect); }
  function rangeFor(defect) {
    return defect === 'myopia' ? { min: 0.1, max: 1 } : { min: 0.3, max: 1.5 };
  }

  function update() {
    var o = P8.$('dOut'); if (o) o.textContent = P8.fmt(state.d, 2) + ' м';
    var D = power();
    P8.$('f1').textContent = state.defect === 'myopia' ?
      ('D = −1 / ' + P8.fmt(state.d, 2) + ' = ' + P8.fmt(D, 2) + ' дптр') :
      ('D = 1 / 0,25 − 1 / ' + P8.fmt(state.d, 2) + ' = 4 − ' + P8.fmt(1 / state.d, 2) + ' = ' + P8.fmt(D, 2) + ' дптр');
    P8.$('f2').textContent = D < 0 ? 'рассеивающие линзы (D < 0)' : (D > 0 ? 'собирающие линзы (D > 0)' : 'очки не нужны');
    P8.$('f3').textContent = D !== 0 ? ('F = 1 / ' + P8.fmt(D, 2) + ' = ' + P8.fmt(1 / D, 2) + ' м') : '—';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.2, phi: 1.38, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    // Глаз
    parts.eye = lab.addSphere({
      radius: 1.4, color: 0xbfdbfe, opacity: 0.16, transparent: true,
      x: 0, y: 1.6, z: 0, roughness: 0.2, depthWrite: false
    });
    parts.lens = lab.addSphere({
      radius: 0.7, color: 0x93c5fd, opacity: 0.55, transparent: true,
      x: -1.0, y: 1.6, z: 0, roughness: 0.2, depthWrite: false
    });
    parts.lens.scale.set(0.3, 1, 0.85);
    parts.retina = lab.addBox({
      width: 0.08, height: 2.2, depth: 2.2, color: 0xfca5a5, emissive: 0x7f1d1d,
      x: 1.15, y: 1.6, z: 0, roughness: 0.4
    });
    // Очковая линза
    parts.glasses = lab.addSphere({
      radius: 0.78, color: 0x60a5fa, opacity: 0.5, transparent: true,
      x: -2.25, y: 1.6, z: 0, roughness: 0.2, depthWrite: false
    });
    parts.glasses.scale.set(0.22, 1, 0.9);
    // Предмет
    parts.objBody = lab.addBox({ width: 0.14, height: 0.55, depth: 0.14, color: 0xf59e0b, x: -3.2, y: 1.6 + 0.275, z: 0, roughness: 0.4 });
    parts.objTip = lab.addCone({ radius: 0.12, height: 0.22, color: 0xf59e0b, x: -3.2, y: 1.6 + 0.55 + 0.11, z: 0, roughness: 0.4 });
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

  function addRay(path, lineColor, dotColor, dotEmissive, opacity, nDots, speed) {
    var pts = path.map(function (p) { return [p[0], p[1], 0]; });
    var line = lab.addLine(pts, { color: lineColor, opacity: opacity });
    var dots = [];
    for (var i = 0; i < nDots; i++) {
      var m = lab.addSphere({ radius: 0.065, color: dotColor, emissive: dotEmissive, x: pts[0][0], y: pts[0][1], z: 0.03, roughness: 0.3 });
      dots.push({ mesh: m, ph: i / nDots });
    }
    parts.rays.push({ line: line, dots: dots, path: pts, speed: speed });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var myopia = state.defect === 'myopia';
    var T = [-3.2, 2.26, 0];
    var R = [1.15, 1.25, 0];
    clearRays();
    // Зелёные лучи: с очками — сходятся на сетчатке
    addRay([T, [-2.25, 2.3, 0], R], 0x22c55e, 0xfde047, 0xeab308, 0.9, 2, 0.4);
    addRay([T, [-2.25, 0.9, 0], R], 0x22c55e, 0xfde047, 0xeab308, 0.9, 2, 0.4);
    // Красные лучи: без очков
    var Fp = myopia ? [0.3, 1.25] : [2.15, 1.25];
    var top = [-1.0, 2.2], bot = [-1.0, 1.0];
    var k = (1.15 - (-1.0)) / (Fp[0] + 1.0);
    var yTop = P8.clamp(top[1] + (Fp[1] - top[1]) * k, 0.65, 2.6);
    var yBot = P8.clamp(bot[1] + (Fp[1] - bot[1]) * k, 0.65, 2.6);
    addRay([T, top, [1.15, yTop, 0]], 0xef4444, 0xfca5a5, 0x991b1b, 0.85, 1, 0.32);
    addRay([T, bot, [1.15, yBot, 0]], 0xef4444, 0xfca5a5, 0x991b1b, 0.85, 1, 0.32);
    P8.setLabel(lab, parts.lVal,
      (myopia ? 'Близорукость' : 'Дальнозоркость') + ': D очков = ' + P8.fmt(power(), 2) + ' дптр',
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
    var myopia = state.defect === 'myopia';
    var rng = rangeFor(state.defect);
    var g = P8.frame(ctx, w, h, {
      xMin: rng.min, xMax: rng.max, xStep: (rng.max - rng.min) / 4,
      yMin: -10, yMax: 5, yStep: 5,
      xLabel: 'расстояние d, м', yLabel: 'D, дптр', colors: c,
      xFmt: function (v) { return P8.fmt(v, 2); },
      yFmt: function (v) { return P8.fmt(v, 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, rng.min, rng.max, function (d) { return powerAt(d, state.defect); }, c, 80);
    P8.point(ctx, g, g.xOf(state.d), g.yOf(power()),
      'd = ' + P8.fmt(state.d, 2) + ' м, D = ' + P8.fmt(power(), 2) + ' дптр', c);
    P8.formula(ctx, g, myopia ? 'D = −1 / d' : 'D = 1/0,25 − 1/d', c);
  }

  function applyDefect() {
    var el = P8.$('dRange');
    var rng = rangeFor(state.defect);
    if (el) {
      el.min = rng.min; el.max = rng.max;
      state.d = P8.clamp(state.d, rng.min, rng.max);
      el.value = state.d;
    }
    update();
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('defectSelect', function (v) { state.defect = v; applyDefect(); });
    P8.range('dRange', function (v) { state.d = v; update(); });
    P8.pause(state);
    P8.solution();
    applyDefect();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
