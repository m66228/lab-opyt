/* Физика 8 — §12 Электризация тел. Взаимодействие зарядов. F = k·|q₁q₂|/r². */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var K = 9e9, PIVOT_X = 0.65, TOP_Y = 3.2, L = 1.6;
  var state = { q1: 6, q2: -4, r: 0.3, running: true };
  var lab = null, parts = { l1: {}, l2: {}, val: {} };
  var graph = null;

  function forceAt(r) { return K * Math.abs(state.q1 * 1e-6 * state.q2 * 1e-6) / (r * r); }
  function force() { return forceAt(state.r); }
  function sgn(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + P8.fmt(Math.abs(v), 0); }

  function update() {
    var o = P8.$('q1Out'); if (o) o.textContent = sgn(state.q1) + ' мкКл';
    o = P8.$('q2Out'); if (o) o.textContent = sgn(state.q2) + ' мкКл';
    o = P8.$('rOut'); if (o) o.textContent = P8.fmt(state.r, 2) + ' м';
    var F = force();
    P8.$('f1').textContent = 'F = 9·10⁹ · |' + state.q1 + '·10⁻⁶ · (' + state.q2 + ')·10⁻⁶| / ' +
      P8.fmt(state.r, 2) + '² = ' + P8.fmt(F, 2) + ' Н';
    P8.$('f2').textContent = (state.q1 * state.q2 < 0) ? 'притяжение' :
      (state.q1 * state.q2 > 0 ? 'отталкивание' : 'заряды не действуют друг на друга');
    P8.$('f3').textContent = 'F₂ = F / 4 = ' + P8.fmt(F / 4, 2) + ' Н';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.05, target: [0, 1.9, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 3.2, height: 0.14, depth: 0.6, color: 0x475569, x: 0, y: TOP_Y, z: 0, metalness: 0.3 });
    // Нити
    parts.th1 = lab.addCylinder({ radius: 0.02, height: L, color: 0x94a3b8, x: -PIVOT_X, y: TOP_Y - L / 2, z: 0, roughness: 0.4 });
    parts.th2 = lab.addCylinder({ radius: 0.02, height: L, color: 0x94a3b8, x: PIVOT_X, y: TOP_Y - L / 2, z: 0, roughness: 0.4 });
    // Шары
    parts.b1 = lab.addSphere({ radius: 0.23, color: 0xef4444, emissive: 0x450a0a, x: -PIVOT_X, y: TOP_Y - L, z: 0, roughness: 0.35 });
    parts.b2 = lab.addSphere({ radius: 0.23, color: 0x3b82f6, emissive: 0x0a1f45, x: PIVOT_X, y: TOP_Y - L, z: 0, roughness: 0.35 });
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

  function layout() {
    if (!lab || !parts.ready) return;
    var F = force();
    var attract = state.q1 * state.q2 < 0 && state.q1 !== 0 && state.q2 !== 0;
    var base = state.q1 * state.q2 === 0 ? 0 : P8.clamp(10 * F, 4, 52);
    var theta = (base + (base > 0 ? 1.5 * Math.sin(parts.t * 2.2) : 0)) * Math.PI / 180;
    var dx = (attract ? 1 : -1) * L * Math.sin(theta);
    var dy = L * Math.cos(theta);
    var x1 = -PIVOT_X + dx, y1 = TOP_Y - dy;
    var x2 = PIVOT_X - dx, y2 = TOP_Y - dy;
    parts.b1.position.set(x1, y1, 0);
    parts.b2.position.set(x2, y2, 0);
    parts.th1.position.set(-PIVOT_X + dx / 2, TOP_Y - dy / 2, 0);
    parts.th1.rotation.z = Math.atan2(dx, dy);
    parts.th2.position.set(PIVOT_X - dx / 2, TOP_Y - dy / 2, 0);
    parts.th2.rotation.z = Math.atan2(-dx, dy);
    // Цвет и подписи
    parts.b1.material.color.setHex(state.q1 >= 0 ? 0xef4444 : 0x3b82f6);
    parts.b2.material.color.setHex(state.q2 >= 0 ? 0xef4444 : 0x3b82f6);
    P8.setLabel(lab, parts.l1, 'q₁ = ' + sgn(state.q1) + ' мкКл', x1, y1 - 0.55, 0, 0.24);
    P8.setLabel(lab, parts.l2, 'q₂ = ' + sgn(state.q2) + ' мкКл', x2, y2 - 0.55, 0, 0.24);
    P8.setLabel(lab, parts.val,
      'F = ' + P8.fmt(F, 2) + ' Н — ' + (attract ? 'притяжение' : (state.q1 * state.q2 > 0 ? 'отталкивание' : 'нет силы')),
      0, TOP_Y + 0.45, 0, 0.28);
  }

  function animate() { layout(); }

  function updateScene() {
    if (!lab || !parts.ready) return;
    layout();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(forceAt(0.1) * 1.1, 0.1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0.1, xMax: 1, xStep: 0.15, yMin: 0, yMax: yMax,
      xLabel: 'расстояние r, м', yLabel: 'F, Н', colors: c,
      xFmt: function (v) { return P8.fmt(v, 2); },
      yFmt: function (v) { return P8.fmt(v, yMax < 2 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.1, 1, forceAt, c, 80);
    P8.point(ctx, g, g.xOf(state.r), g.yOf(force()),
      'r = ' + P8.fmt(state.r, 2) + ' м, F = ' + P8.fmt(force(), 2) + ' Н', c);
    P8.formula(ctx, g, 'F = k · |q₁ · q₂| / r²', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('q1Range', function (v) { state.q1 = v; update(); });
    P8.range('q2Range', function (v) { state.q2 = v; update(); });
    P8.range('rRange', function (v) { state.r = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
