/* Физика 8 — §29 Магнитное поле. B = 100·√(1+3cos²φ)/r³. График B(r). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var state = { phi: 90, r: 3, running: true };
  var lab = null, parts = { needle: null, compass: null, label: {} };
  var graph = null;

  function rad(deg) { return deg * Math.PI / 180; }
  function fieldAt(r) {
    var c = Math.cos(rad(state.phi));
    return 100 * Math.sqrt(1 + 3 * c * c) / Math.pow(r, 3);
  }
  function field() { return fieldAt(state.r); }
  function needleAngle() {
    var a = rad(state.phi), c = Math.cos(a), s = Math.sin(a);
    var bx = 3 * c * c - 1, by = 3 * c * s;
    var deg = Math.atan2(by, bx) * 180 / Math.PI;
    return ((deg % 360) + 360) % 360;
  }

  function update() {
    var o = P8.$('phiOut'); if (o) o.textContent = P8.fmt(state.phi, 0) + '°';
    o = P8.$('rOut'); if (o) o.textContent = P8.fmt(state.r, 1) + ' см';
    P8.$('f1').textContent = 'B = 100 · √(1 + 3·cos²' + P8.fmt(state.phi, 0) + '°) / ' + P8.fmt(state.r, 1) + '³ = ' + P8.fmt(field(), 2) + ' мТл';
    P8.$('f2').textContent = 'α = ' + P8.fmt(needleAngle(), 0) + '° (угол стрелки от оси магнита)';
    P8.$('f3').textContent = 'B(2r) = B / 8 = ' + P8.fmt(field() / 8, 2) + ' мТл';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.35, phi: 1.2, target: [0, 2.2, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 3.2, height: 0.1, depth: 1.6, color: 0x475569, x: 0, y: 0.85, z: 0, metalness: 0.25 });
    // Магнит: S слева, N справа
    lab.addBox({ width: 1.2, height: 0.6, depth: 0.6, color: 0x3b82f6, x: -0.65, y: 1.2, z: 0, metalness: 0.2, roughness: 0.4 });
    lab.addBox({ width: 1.2, height: 0.6, depth: 0.6, color: 0xef4444, x: 0.65, y: 1.2, z: 0, metalness: 0.2, roughness: 0.4 });
    lab.addLabel('S', { x: -0.65, y: 2.0, z: 0, height: 0.26 });
    lab.addLabel('N', { x: 0.65, y: 2.0, z: 0, height: 0.26 });
    // Линии магнитного поля (петли диполя)
    for (var k = 0; k < 3; k++) {
      var r0 = 1.1 + k * 0.8;
      var pts = [];
      for (var j = 0; j <= 28; j++) {
        var th = Math.PI * (0.13 + 0.74 * j / 28);
        var rr = r0 * Math.pow(Math.sin(th), 2);
        pts.push([rr * Math.cos(th), 1.2 + rr * Math.sin(th), 0]);
      }
      lab.addLine(pts, { color: 0x64748b, opacity: 0.4 });
    }
    // Компас
    parts.compass = lab.addCylinder({ radius: 0.42, height: 0.06, color: 0xe2e8f0, x: 0, y: 2.1, z: 0.35, rx: Math.PI / 2, metalness: 0.2, roughness: 0.4 });
    parts.needle = lab.addBox({ width: 0.72, height: 0.07, depth: 0.04, color: 0xef4444, x: 0, y: 2.1, z: 0.42, metalness: 0.2, roughness: 0.3 });
    parts.t = 0;
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var target = rad(needleAngle());
    parts.needle.rotation.z = target + 0.05 * Math.sin(parts.t * 3);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var a = rad(state.phi);
    var px = state.r * 0.3 * Math.cos(a);
    var py = 1.2 + state.r * 0.3 * Math.sin(a);
    parts.compass.position.set(px, py, 0.35);
    parts.needle.position.set(px, py, 0.42);
    P8.setLabel(lab, parts.label,
      'B = ' + P8.fmt(field(), 2) + ' мТл,  стрелка: ' + P8.fmt(needleAngle(), 0) + '° от оси',
      0, 4.1, 0, 0.28);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(fieldAt(1) * 1.1, 0.1);
    var g = P8.frame(ctx, w, h, {
      xMin: 1, xMax: 8, xStep: 1.75, yMin: 0, yMax: yMax,
      xLabel: 'расстояние r, см', yLabel: 'B, мТл', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, yMax < 5 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 1, 8, fieldAt, c, 80);
    P8.point(ctx, g, g.xOf(state.r), g.yOf(field()),
      'r = ' + P8.fmt(state.r, 1) + ' см, B = ' + P8.fmt(field(), 2) + ' мТл', c);
    P8.formula(ctx, g, 'B = 100·√(1 + 3cos²φ) / r³', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('phiRange', function (v) { state.phi = v; update(); });
    P8.range('rRange', function (v) { state.r = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
