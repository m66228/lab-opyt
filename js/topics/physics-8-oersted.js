/* Физика 8 — §30 Опыт Эрстеда. B = K·I, α = atan(B/B₀). График B(I). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var K = 20, B0 = 50;
  var state = { I: 3, dir: 'right', running: true };
  var lab = null, parts = { dots: [], needle: null, label: {} };
  var graph = null;

  function fieldAt(I) { return K * I; }
  function field() { return fieldAt(state.I); }
  function alpha() { return Math.atan(field() / B0) * 180 / Math.PI; }

  function update() {
    var o = P8.$('iOut'); if (o) o.textContent = P8.fmt(state.I, 1) + ' А';
    P8.$('f1').textContent = 'B = ' + K + ' · ' + P8.fmt(state.I, 1) + ' = ' + P8.fmt(field(), 1) + ' мкТл';
    P8.$('f2').textContent = 'α = atan(' + P8.fmt(field(), 1) + ' / ' + B0 + ') = ' + P8.fmt(alpha(), 1) + '°';
    P8.$('f3').textContent = state.I === 0 ? 'тока нет — стрелка не поворачивается' :
      (state.dir === 'right' ? 'по часовой стрелке (ток вправо)' : 'против часовой стрелки (ток влево)');
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.45, phi: 1.1, target: [0, 1.0, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 4.4, height: 0.1, depth: 2.6, color: 0x475569, x: 0, y: 0.12, z: 0, metalness: 0.25 });
    // Проводник с током вдоль оси X
    parts.wire = lab.addCylinder({
      radius: 0.06, height: 5.0, color: 0xb45309, x: 0, y: 1.3, z: 0,
      rz: Math.PI / 2, metalness: 0.4, roughness: 0.4
    });
    // Магнитная стрелка на подставке
    parts.disk = lab.addCylinder({ radius: 0.62, height: 0.06, color: 0xe2e8f0, x: 0, y: 0.24, z: 0, metalness: 0.2, roughness: 0.4 });
    parts.needle = lab.addBox({ width: 1.0, height: 0.05, depth: 0.09, color: 0xef4444, x: 0, y: 0.31, z: 0, metalness: 0.2, roughness: 0.3 });
    var i;
    for (i = 0; i < 8; i++) {
      var d = lab.addSphere({ radius: 0.08, color: 0x38bdf8, emissive: 0x0369a1, x: -2.4 + i * 0.6, y: 1.3, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, x: -2.4 + i * 0.6, ph: i / 8 });
    }
    lab.addLabel('Проводник с током', { x: 0, y: 2.0, z: 0, height: 0.25 });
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
    var sgn = state.dir === 'right' ? 1 : -1;
    var i, u;
    for (i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      u = ((d.ph + parts.t * (0.08 + state.I * 0.035)) % 1 + 1) % 1;
      d.mesh.position.x = sgn > 0 ? (-2.4 + u * 4.8) : (2.4 - u * 4.8);
      d.mesh.position.y = 1.3;
      d.mesh.position.z = 0;
    }
    var target = (sgn > 0 ? 1 : -1) * alpha() * Math.PI / 180;
    parts.needle.rotation.y = target + (state.I > 0 ? 0.04 * Math.sin(parts.t * 3) : 0);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P8.setLabel(lab, parts.label,
      state.I === 0 ? 'Тока нет: стрелка направлена вдоль провода' :
        ('B = ' + P8.fmt(field(), 1) + ' мкТл, поворот стрелки ' + P8.fmt(alpha(), 1) + '°'),
      0, 2.5, 0, 0.28);
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 10, xStep: 2.5, yMin: 0, yMax: 220, yStep: 55,
      xLabel: 'сила тока I, А', yLabel: 'B, мкТл', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 10, fieldAt, c, 2);
    P8.point(ctx, g, g.xOf(state.I), g.yOf(field()),
      'I = ' + P8.fmt(state.I, 1) + ' А, B = ' + P8.fmt(field(), 1) + ' мкТл', c);
    P8.formula(ctx, g, 'B = K · I,  K = 20 мкТл/А', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('iRange', function (v) { state.I = v; update(); });
    P8.select('dirSelect', function (v) { state.dir = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
