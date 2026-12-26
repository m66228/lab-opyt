/* Физика 8 — §37 Линзы. D = 1/F (собирающая +, рассеивающая −). График D(F). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { type: 'converging', F: 0.2, running: true };
  var lab = null, parts = { rays: [], fs1: null, fs2: null, lLens: {}, lFocus: {}, val: {} };
  var graph = null;

  function sign() { return state.type === 'converging' ? 1 : -1; }
  function powerAt(F) { return sign() / F; }
  function power() { return powerAt(state.F); }
  function fs() { return 0.6 + state.F * 5; }

  function update() {
    var o = P8.$('fOut'); if (o) o.textContent = P8.fmt(state.F, 2) + ' м';
    P8.$('f1').textContent = 'D = ' + (sign() < 0 ? '−1' : '1') + ' / ' + P8.fmt(state.F, 2) + ' = ' + P8.fmt(power(), 2) + ' дптр';
    P8.$('f2').textContent = 'F = ' + P8.fmt(state.F, 2) + ' м';
    P8.$('f3').textContent = sign() > 0 ? 'лучи сходятся в фокусе справа' : 'лучи расходятся, фокус мнимый слева';
    rebuild();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.25, phi: 1.38, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    lab.addLine([[-3.6, 1.5, 0], [3.6, 1.5, 0]], { color: 0x64748b, opacity: 0.4 });
    // Линза (тонкая, в плоскости YZ)
    parts.lens = lab.addSphere({
      radius: 0.9, color: 0x93c5fd, opacity: 0.4, transparent: true,
      x: 0, y: 1.5, z: 0, roughness: 0.2, depthWrite: false
    });
    parts.lens.scale.set(0.2, 1, 1);
    parts.fs1 = lab.addSphere({ radius: 0.08, color: 0xf59e0b, emissive: 0x7c2d12, x: 1, y: 1.5, z: 0, roughness: 0.3 });
    parts.fs2 = lab.addSphere({ radius: 0.08, color: 0xf59e0b, emissive: 0x7c2d12, x: -1, y: 1.5, z: 0, roughness: 0.3 });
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
      var m = lab.addSphere({ radius: 0.07, color: 0xfde047, emissive: 0xeab308, x: pts[0][0], y: pts[0][1], z: 0.03, roughness: 0.3 });
      dots.push({ mesh: m, ph: i / nDots });
    }
    parts.rays.push({ line: line, dots: dots, path: pts, speed: speed });
  }

  function rebuild() {
    if (!lab || !parts.ready) return;
    clearRays();
    var f = fs(), conv = sign() > 0;
    var hs = [-0.55, 0, 0.55];
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      var from = [-3.4, 1.5 + h];
      var L = [0, 1.5 + h];
      var path;
      if (conv) {
        var xEnd = f + 0.7;
        var yEnd = 1.5 - h * 0.7 / f;
        path = [from, L, [xEnd, yEnd]];
      } else {
        var xE = Math.min(3.4, f * 1.6);
        var yE = 1.5 + h + h * xE / f;
        path = [from, L, [xE, yE]];
      }
      addRay(path, 0xfde047, 0.85, 1, 0.38 + i * 0.03);
      if (!conv) {
        // Продолжение преломлённого луча назад — к мнимому фокусу слева
        addRay([[-f, 1.5], [0, 1.5 + h]], 0x94a3b8, 0.3, 0, 0.3);
      }
    }
    parts.lens.material.color.setHex(conv ? 0x93c5fd : 0xbfdbfe);
    parts.fs1.position.x = f;
    parts.fs2.position.x = -f;
    parts.fs1.scale.setScalar(conv ? 1 : 0.55);
    parts.fs2.scale.setScalar(conv ? 0.55 : 1);
    parts.fs1.material.opacity = conv ? 1 : 1;
    P8.setLabel(lab, parts.lLens, conv ? 'Собирающая линза' : 'Рассеивающая линза', 0, 3.0, 0, 0.27);
    P8.setLabel(lab, parts.lFocus, 'F', conv ? f : -f, 1.15, 0, 0.24);
    P8.setLabel(lab, parts.val,
      'D = ' + P8.fmt(power(), 2) + ' дптр,  F = ' + P8.fmt(state.F, 2) + ' м',
      0, 3.45, 0, 0.27);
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
    var conv = sign() > 0;
    var g = P8.frame(ctx, w, h, {
      xMin: 0.05, xMax: 0.5, xStep: 0.1125, yMin: conv ? 0 : -20, yMax: conv ? 20 : 0, yStep: 5,
      xLabel: 'фокусное расстояние F, м', yLabel: 'D, дптр', colors: c,
      xFmt: function (v) { return P8.fmt(v, 2); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.05, 0.5, powerAt, c, 80);
    P8.point(ctx, g, g.xOf(state.F), g.yOf(power()),
      'F = ' + P8.fmt(state.F, 2) + ' м, D = ' + P8.fmt(power(), 2) + ' дптр', c);
    P8.formula(ctx, g, conv ? 'D = 1 / F' : 'D = −1 / F', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('typeSelect', function (v) { state.type = v; update(); });
    P8.range('fRange', function (v) { state.F = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
