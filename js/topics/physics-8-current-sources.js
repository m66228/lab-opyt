/* Физика 8 — §19 Источники тока. Время работы t = q/I. График t(I). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var SRC = {
    element: { U: 1.5, q: 1800, name: 'Гальванический элемент', note: '1,5 В, 0,5 А·ч', color: 0x60a5fa },
    battery: { U: 4.5, q: 7200, name: 'Батарея', note: '4,5 В, 2 А·ч', color: 0x34d399 },
    acc: { U: 12, q: 180000, name: 'Аккумулятор', note: '12 В, 50 А·ч', color: 0xf59e0b }
  };
  var state = { src: 'element', I: 2, running: true };
  var lab = null, parts = { dots: [], loop: null, label: {} };
  var graph = null;

  function src() { return SRC[state.src] || SRC.element; }
  function hoursAt(I) { return src().q / I / 3600; }
  function seconds() { return src().q / state.I; }

  function update() {
    var o = P8.$('iOut'); if (o) o.textContent = P8.fmt(state.I, 1) + ' А';
    var t = seconds();
    P8.$('f1').textContent = 't = ' + P8.fmt(src().q, 0) + ' / ' + P8.fmt(state.I, 1) + ' = ' +
      P8.fmt(t, 0) + ' с = ' + P8.fmt(t / 3600, 2) + ' ч';
    P8.$('f2').textContent = src().note + ' = ' + P8.fmt(src().q, 0) + ' Кл';
    P8.$('f3').textContent = 'U = ' + P8.fmt(src().U, 1) + ' В';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.45, phi: 1.2, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 0.8, z: 0, metalness: 0.4 });
    lab.addBox({ width: 4, height: 0.07, depth: 0.07, color: 0x64748b, x: 0, y: 2.4, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.07, height: 1.6, depth: 0.07, color: 0x64748b, x: -2, y: 1.6, z: 0, metalness: 0.4 });
    lab.addBox({ width: 0.07, height: 1.6, depth: 0.07, color: 0x64748b, x: 2, y: 1.6, z: 0, metalness: 0.4 });
    parts.bat = lab.addBox({ width: 0.9, height: 0.4, depth: 0.34, color: 0x60a5fa, x: 0, y: 0.8, z: 0, metalness: 0.3, roughness: 0.4 });
    parts.lamp = lab.addSphere({ radius: 0.26, color: 0xfef08a, emissive: 0xfacc15, x: 0, y: 2.4, z: 0, roughness: 0.2 });
    parts.loop = P8.loopPath(-2, 0.8, 2, 2.4, 0, 3);
    for (var i = 0; i < 5; i++) {
      var d = lab.addSphere({ radius: 0.08, color: 0x38bdf8, emissive: 0x0369a1, x: -2, y: 0.8, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, ph: i / 5 });
    }
    lab.addLabel('Источник', { x: 0, y: 0.3, z: 0, height: 0.24 });
    lab.addLabel('Лампа', { x: 0, y: 3.0, z: 0, height: 0.24 });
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
    var speed = 0.06 + state.I * 0.035;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var p = P8.pathPoint(parts.loop, parts.t * speed + d.ph);
      if (p) d.mesh.position.set(p[0], p[1], p[2]);
    }
    parts.lamp.material.emissiveIntensity = P8.clamp(0.15 + state.I / 12, 0.15, 1) * (0.9 + 0.1 * Math.sin(parts.t * 5));
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var s = src();
    parts.bat.material.color.setHex(s.color);
    parts.lamp.material.emissiveIntensity = P8.clamp(0.15 + state.I / 12, 0.15, 1);
    P8.setLabel(lab, parts.label,
      s.name + ': ' + s.note + ',  t = ' + P8.fmt(seconds() / 3600, 2) + ' ч при I = ' + P8.fmt(state.I, 1) + ' А',
      0, 3.45, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(hoursAt(1) * 1.1, 0.05);
    var g = P8.frame(ctx, w, h, {
      xMin: 1, xMax: 10, xStep: 1.5, yMin: 0, yMax: yMax,
      xLabel: 'сила тока I, А', yLabel: 't, ч', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, yMax < 2 ? 2 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 1, 10, hoursAt, c, 60);
    P8.point(ctx, g, g.xOf(state.I), g.yOf(hoursAt(state.I)),
      'I = ' + P8.fmt(state.I, 1) + ' А, t = ' + P8.fmt(hoursAt(state.I), 2) + ' ч', c);
    P8.formula(ctx, g, 't = q / I', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('sourceSelect', function (v) { state.src = v; update(); });
    P8.range('iRange', function (v) { state.I = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
