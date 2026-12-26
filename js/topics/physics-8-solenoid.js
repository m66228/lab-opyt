/* Физика 8 — §31 Катушка и электромагнит. B = μ₀·μ·N·I/l. График B(I). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var MU0 = 4 * Math.PI * 1e-7, LEN = 0.1;
  var state = { I: 3, N: 20, core: 'air', running: true };
  var lab = null, parts = { rings: [], dots: [], core: null, label: {} };
  var graph = null;

  function mu() { return state.core === 'iron' ? 500 : 1; }
  function fieldAt(I) { return MU0 * mu() * state.N * I / LEN; }
  function field() { return fieldAt(state.I); }
  function unit() { return state.core === 'iron' ? 'Тл' : 'мТл'; }
  function disp(B) { return state.core === 'iron' ? B : B * 1000; }

  function update() {
    var o = P8.$('iOut'); if (o) o.textContent = P8.fmt(state.I, 1) + ' А';
    o = P8.$('nOut'); if (o) o.textContent = P8.fmt(state.N, 0);
    var B = field();
    P8.$('f1').textContent = 'B = 4π·10⁻⁷ · ' + mu() + ' · ' + P8.fmt(state.N, 0) + ' · ' + P8.fmt(state.I, 1) +
      ' / 0,1 = ' + P8.fmt(disp(B), 2) + ' ' + unit();
    P8.$('f2').textContent = state.core === 'iron' ? 'μ = 500 (железо)' : 'μ = 1 (воздух)';
    P8.$('f3').textContent = state.core === 'iron' ? 'в 500 раз' : 'в 1 раз (без усиления)';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.45, phi: 1.1, target: [0, 1.5, 0], fov: 45 });
    if (!lab) return;
    // Сердечник
    parts.core = lab.addCylinder({
      radius: 0.36, height: 2.3, color: 0x94a3b8, x: 0, y: 1.5, z: 0,
      rz: Math.PI / 2, metalness: 0.4, roughness: 0.4
    });
    // Витки катушки
    var i;
    for (i = 0; i < 11; i++) {
      var ring = lab.addTorus({
        radius: 0.5, tube: 0.07, color: 0xb45309, emissive: 0x7c2d12,
        x: -1.0 + i * 0.2, y: 1.5, z: 0, ry: Math.PI / 2, roughness: 0.4, metalness: 0.3
      });
      parts.rings.push(ring);
      var d = lab.addSphere({ radius: 0.075, color: 0x38bdf8, emissive: 0x0369a1, x: -1.0 + i * 0.2, y: 1.5, z: 0.5, roughness: 0.3 });
      parts.dots.push({ mesh: d, x: -1.0 + i * 0.2, ph: i * 0.7 });
    }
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
    var speed = 0.8 + state.I * 0.35;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var a = parts.t * speed + d.ph;
      d.mesh.position.set(d.x, 1.5 + 0.5 * Math.cos(a), 0.5 * Math.sin(a));
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.core.visible = state.core === 'iron';
    var k = P8.clamp((state.I / 10) * (state.N / 50) + 0.08, 0.1, 1);
    for (var i = 0; i < parts.rings.length; i++) {
      if (parts.rings[i].material.emissive) {
        parts.rings[i].material.emissive.setRGB(0.55 * k, 0.2 * k, 0);
        parts.rings[i].material.emissiveIntensity = state.core === 'iron' ? 1.4 : 0.9;
      }
    }
    P8.setLabel(lab, parts.label,
      'N = ' + P8.fmt(state.N, 0) + ', I = ' + P8.fmt(state.I, 1) + ' А, B = ' + P8.fmt(disp(field()), 2) + ' ' + unit() +
      (state.core === 'iron' ? ' (с сердечником)' : ''),
      0, 2.7, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(disp(fieldAt(10)) * 1.1, 0.01);
    var g = P8.frame(ctx, w, h, {
      xMin: 0.5, xMax: 10, xStep: 1.9, yMin: 0, yMax: yMax,
      xLabel: 'сила тока I, А', yLabel: 'B, ' + unit(), colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, yMax < 0.1 ? 3 : yMax < 2 ? 2 : yMax < 20 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.5, 10, function (I) { return disp(fieldAt(I)); }, c, 2);
    P8.point(ctx, g, g.xOf(state.I), g.yOf(disp(field())),
      'I = ' + P8.fmt(state.I, 1) + ' А, B = ' + P8.fmt(disp(field()), 2) + ' ' + unit(), c);
    P8.formula(ctx, g, 'B = μ₀ · μ · N · I / l', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('iRange', function (v) { state.I = v; update(); });
    P8.range('nRange', function (v) { state.N = v; update(); });
    P8.select('coreSelect', function (v) { state.core = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
