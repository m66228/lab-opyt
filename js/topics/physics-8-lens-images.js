/* Физика 8 — §38 Построение изображений в тонких линзах. f = F·d/(d−F). График Γ(d). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var S = 2, H = 0.3, hS = H * S, YC = 1.5;
  var state = { type: 'converging', F: 0.2, d: 0.3, running: true };
  var lab = null, parts = { rays: [], img: [], lVal: {}, lObj: {}, lImg: {} };
  var graph = null;

  function calc() {
    var d = state.d, F = state.F;
    if (state.type === 'converging') {
      if (Math.abs(d - F) < 1e-6) return null;
      var f = F * d / (d - F);
      return { f: f, m: -f / d, real: f > 0 };
    }
    var f2 = -F * d / (d + F);
    return { f: f2, m: -f2 / d, real: false };
  }
  function gammaAt(d) {
    if (state.type === 'converging') {
      if (Math.abs(d - state.F) < 1e-6) return Infinity;
      return Math.abs(state.F / (d - state.F));
    }
    return Math.abs(state.F / (d + state.F));
  }
  function charTxt(o) {
    if (!o) return 'изображения нет (предмет в фокусе)';
    var am = Math.abs(o.m);
    var size = am > 1.02 ? 'увеличенное' : (am < 0.98 ? 'уменьшенное' : 'равное');
    return size + ', ' + (o.m < 0 ? 'перевёрнутое' : 'прямое') + ', ' + (o.real ? 'действительное' : 'мнимое');
  }

  function update() {
    var o = P8.$('fOut'); if (o) o.textContent = P8.fmt(state.F, 2) + ' м';
    o = P8.$('dOut'); if (o) o.textContent = P8.fmt(state.d, 2) + ' м';
    var r = calc();
    if (!r) {
      P8.$('f1').textContent = 'изображения нет: предмет в фокусе (d = F)';
      P8.$('f2').textContent = '—';
      P8.$('f3').textContent = '—';
    } else {
      P8.$('f1').textContent = state.type === 'converging' ?
        ('f = ' + P8.fmt(state.F, 2) + ' · ' + P8.fmt(state.d, 2) + ' / (' + P8.fmt(state.d, 2) + ' − ' + P8.fmt(state.F, 2) + ') = ' + P8.fmt(r.f, 2) + ' м') :
        ('f = −' + P8.fmt(state.F, 2) + ' · ' + P8.fmt(state.d, 2) + ' / (' + P8.fmt(state.d, 2) + ' + ' + P8.fmt(state.F, 2) + ') = ' + P8.fmt(r.f, 2) + ' м');
      var g = Math.abs(r.m);
      P8.$('f2').textContent = 'Γ = |' + P8.fmt(r.f, 2) + ' / ' + P8.fmt(state.d, 2) + '| = ' + P8.fmt(g, 2);
      P8.$('f3').textContent = 'H = ' + P8.fmt(H, 2) + ' · ' + P8.fmt(g, 2) + ' = ' + P8.fmt(H * g, 2) + ' м';
    }
    P8.$('f4').textContent = charTxt(r);
    updateScene(r);
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.3, phi: 1.38, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    lab.addLine([[-1.9, YC, 0], [2.95, YC, 0]], { color: 0x64748b, opacity: 0.4 });
    parts.lens = lab.addSphere({
      radius: 0.85, color: 0x93c5fd, opacity: 0.4, transparent: true,
      x: 0, y: YC, z: 0, roughness: 0.2, depthWrite: false
    });
    parts.lens.scale.set(0.2, 1, 1);
    // Фокусы
    parts.f1 = lab.addSphere({ radius: 0.07, color: 0xf59e0b, emissive: 0x7c2d12, x: -1, y: YC, z: 0, roughness: 0.3 });
    parts.f2 = lab.addSphere({ radius: 0.07, color: 0xf59e0b, emissive: 0x7c2d12, x: 1, y: YC, z: 0, roughness: 0.3 });
    // Предмет
    parts.objBody = lab.addBox({ width: 0.1, height: hS, depth: 0.1, color: 0xf59e0b, x: -0.6, y: YC + hS / 2, z: 0, roughness: 0.4 });
    parts.objTip = lab.addCone({ radius: 0.09, height: 0.16, color: 0xf59e0b, x: -0.6, y: YC + hS + 0.08, z: 0, roughness: 0.4 });
    // Изображение
    parts.imgBody = lab.addBox({ width: 0.1, height: 1, depth: 0.1, color: 0x22c55e, x: 1, y: YC, z: 0, roughness: 0.4 });
    parts.imgTip = lab.addCone({ radius: 0.09, height: 0.16, color: 0x22c55e, x: 1, y: YC, z: 0, roughness: 0.4 });
    parts.img = [parts.imgBody, parts.imgTip];
    parts.t = 0;
    parts.ready = true;
    updateScene(calc());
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

  function updateScene(o) {
    if (!lab || !parts.ready) return;
    var dS = state.d * S;
    var fp = state.F * S;
    var conv = state.type === 'converging';
    var ox = -dS;
    parts.objBody.position.set(ox, YC + hS / 2, 0);
    parts.objTip.position.set(ox, YC + hS + 0.08, 0);
    parts.f1.position.x = -fp;
    parts.f2.position.x = fp;

    // Изображение
    var showImg = false, hi = 0, xi = 0;
    if (o && isFinite(o.f) && isFinite(o.m)) {
      xi = o.f * S;
      hi = Math.abs(o.m) * hS;
      if (Math.abs(xi) <= 2.9 && hi <= 2.2 && hi > 0.02) showImg = true;
    }
    parts.imgBody.visible = showImg;
    parts.imgTip.visible = showImg;
    if (showImg) {
      var inv = o.m < 0;
      var col = o.real ? 0x22c55e : 0x60a5fa;
      parts.imgBody.material.color.setHex(col);
      parts.imgTip.material.color.setHex(col);
      parts.imgBody.material.transparent = !o.real;
      parts.imgBody.material.opacity = o.real ? 1 : 0.65;
      parts.imgTip.material.transparent = !o.real;
      parts.imgTip.material.opacity = o.real ? 1 : 0.65;
      parts.imgBody.scale.y = hi;
      parts.imgBody.position.set(xi, inv ? YC - hi / 2 : YC + hi / 2, 0);
      parts.imgTip.position.set(xi, inv ? YC - hi - 0.08 : YC + hi + 0.08, 0);
      parts.imgTip.rotation.z = inv ? Math.PI : 0;
    }

    clearRays();
    var O = [ox, YC + hS, 0];
    var Lp = [0, YC + hS, 0];
    // Луч 1: параллельно оси, затем через фокус
    var path1 = [O, Lp];
    if (conv) {
      var xEnd1 = Math.min(2.95, Math.max(fp + 0.9, 1.1));
      var yEnd1 = YC - hS * xEnd1 / Math.max(fp, 0.05);
      path1.push([xEnd1, yEnd1, 0]);
    } else {
      var xE = Math.min(2.95, Math.max(fp * 1.8 + 0.3, 0.9));
      var yE = YC + hS + hS * xE / Math.max(fp, 0.05);
      path1.push([xE, yE, 0]);
    }
    addRay(path1, 0xfde047, 0.9, 2, 0.4);
    // Луч 2: через оптический центр
    var C = [0, YC, 0];
    var xEnd2 = Math.min(2.95, Math.max(0.8, dS * 2 + 0.4));
    var yEnd2 = YC + ((YC - O[1]) / dS) * xEnd2;
    var path2 = [O, C, [xEnd2, yEnd2, 0]];
    addRay(path2, 0xfb923c, 0.85, 2, 0.34);
    // Продолжение лучей назад для мнимого изображения
    if (o && o.f < 0 && showImg) {
      addRay([[0, YC + hS], [xi, YC + o.m * hS]], 0xfde047, 0.4, 0, 0.3);
      addRay([[0, YC], [xi, YC + o.m * hS]], 0xfb923c, 0.4, 0, 0.3);
    }

    P8.setLabel(lab, parts.lObj, 'Предмет', ox, YC + hS + 0.55, 0, 0.24);
    if (showImg) {
      P8.setLabel(lab, parts.lImg, 'Изображение', xi, (o.m < 0 ? YC - hi - 0.5 : YC + hi + 0.5), 0, 0.24);
    } else {
      P8.setLabel(lab, parts.lImg, o ? 'изображение далеко' : 'изображения нет', 1.6, YC + 1.5, 0, 0.24);
    }
    P8.setLabel(lab, parts.lVal,
      o ? (charTxt(o) + ';  Γ = ' + P8.fmt(Math.abs(o.m), 2)) : 'd = F — лучи после линзы параллельны',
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
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0.06, xMax: 0.8, xStep: 0.185, yMin: 0, yMax: 4, yStep: 1,
      xLabel: 'расстояние до предмета d, м', yLabel: 'Γ', colors: c,
      xFmt: function (v) { return P8.fmt(v, 2); },
      yFmt: function (v) { return P8.fmt(v, 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    // Кривая с разрывом в полюсе d = F
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    var pen = false, i;
    for (i = 0; i <= 140; i++) {
      var d = 0.06 + (0.8 - 0.06) * i / 140;
      var gm = gammaAt(d);
      if (!isFinite(gm) || gm > 4) { pen = false; continue; }
      var px = g.xOf(d), py = g.yOf(gm);
      if (!pen) { ctx.moveTo(px, py); pen = true; } else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var o = calc();
    if (o && isFinite(o.m) && Math.abs(o.m) <= 4) {
      P8.point(ctx, g, g.xOf(state.d), g.yOf(Math.abs(o.m)),
        'd = ' + P8.fmt(state.d, 2) + ' м, Γ = ' + P8.fmt(Math.abs(o.m), 2), c);
    }
    P8.formula(ctx, g, 'Γ = |f / d|,  1/F = 1/d + 1/f', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('typeSelect', function (v) { state.type = v; update(); });
    P8.range('fRange', function (v) { state.F = v; update(); });
    P8.range('dRange', function (v) { state.d = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
