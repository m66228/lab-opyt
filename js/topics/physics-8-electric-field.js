/* Физика 8 — §17 Электрическое поле. E = k·|Q|/r², F = E·q₀. */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var K = 9e9, Q0 = 1e-6, SCALE = 2.2;
  var state = { q: 5, r: 0.3, running: true };
  var lab = null, parts = { lines: [], dots: [], label: {}, lq: {}, ltest: {} };
  var graph = null;

  function fieldAt(r) { return K * Math.abs(state.q) * 1e-6 / (r * r); }
  function field() { return fieldAt(state.r); }
  function force() { return field() * Q0; }
  function sgn(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + P8.fmt(Math.abs(v), 0); }

  function update() {
    var o = P8.$('qOut'); if (o) o.textContent = sgn(state.q) + ' мкКл';
    o = P8.$('rOut'); if (o) o.textContent = P8.fmt(state.r, 2) + ' м';
    var E = field();
    P8.$('f1').textContent = 'E = 9·10⁹ · ' + Math.abs(state.q) + '·10⁻⁶ / ' + P8.fmt(state.r, 2) + '² = ' +
      (E > 0 ? P8.fmt(E / 1000, 0) + ' кН/Кл' : '0 Н/Кл');
    P8.$('f2').textContent = 'F = ' + P8.fmt(E, 0) + ' · 10⁻⁶ = ' + P8.fmt(force(), 3) + ' Н';
    P8.$('f3').textContent = state.q > 0 ? 'от заряда (отталкивание)' : (state.q < 0 ? 'к заряду (притяжение)' : 'поля нет');
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.08, target: [0, 1.5, 0], fov: 45 });
    if (!lab) return;
    parts.source = lab.addSphere({ radius: 0.36, color: 0xef4444, emissive: 0x7f1d1d, x: 0, y: 1.5, z: 0, roughness: 0.35 });
    // Радиальные линии поля
    var dirs = [];
    var i, j;
    for (i = 0; i < 6; i++) {
      var a = i * Math.PI / 3;
      dirs.push([Math.cos(a), Math.sin(a), 0]);
    }
    for (i = 0; i < 3; i++) {
      var a2 = i * Math.PI / 3 + 0.5;
      dirs.push([Math.cos(a2) * 0.85, 0, Math.sin(a2) * 0.5]);
      dirs.push([0, Math.cos(a2) * 0.85, Math.sin(a2) * 0.5]);
    }
    for (i = 0; i < dirs.length; i++) {
      var d = dirs[i];
      var ln = lab.addLine([
        [d[0] * 0.55, 1.5 + d[1] * 0.55, d[2] * 0.55],
        [d[0] * 2.4, 1.5 + d[1] * 2.4, d[2] * 2.4]
      ], { color: 0xef4444, opacity: 0.45 });
      parts.lines.push(ln);
      var dot = lab.addSphere({ radius: 0.07, color: 0xfbbf24, emissive: 0xf59e0b, x: 0, y: 1.5, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: dot, d: d, ph: (i * 0.17) % 1 });
    }
    parts.test = lab.addSphere({ radius: 0.13, color: 0xfde047, emissive: 0x854d0e, x: SCALE * state.r, y: 1.5, z: 0, roughness: 0.3 });
    // Соединительная линия от заряда к пробному
    parts.link = lab.addLine([[0, 1.5, 0], [SCALE * state.r, 1.5, 0]], { color: 0x94a3b8, opacity: 0.4 });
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
    var active = state.q !== 0;
    var inward = state.q < 0;
    for (var i = 0; i < parts.dots.length; i++) {
      var p = parts.dots[i];
      p.mesh.visible = active;
      if (!active) continue;
      var u = ((parts.t * 0.5 + p.ph) % 1 + 1) % 1;
      var r = inward ? (2.4 - u * 1.85) : (0.55 + u * 1.85);
      p.mesh.position.set(p.d[0] * r, 1.5 + p.d[1] * r, p.d[2] * r);
    }
    if (parts.source && parts.source.material) {
      parts.source.material.emissiveIntensity = 0.6 + 0.3 * Math.sin(parts.t * 3);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var active = state.q !== 0;
    var col = state.q < 0 ? 0x3b82f6 : 0xef4444;
    parts.source.material.color.setHex(active ? col : 0x94a3b8);
    parts.source.material.emissive.setHex(active ? (state.q < 0 ? 0x0a1f45 : 0x450a0a) : 0x1e293b);
    for (var i = 0; i < parts.lines.length; i++) {
      parts.lines[i].visible = active;
      if (parts.lines[i].material) parts.lines[i].material.color.setHex(col);
    }
    var tx = SCALE * state.r;
    parts.test.position.x = tx;
    parts.link.visible = active;
    // Обновить конец соединительной линии
    if (parts.link.geometry && parts.link.geometry.attributes && parts.link.geometry.attributes.position) {
      var arr = parts.link.geometry.attributes.position;
      arr.setXYZ(1, tx, 1.5, 0);
      arr.needsUpdate = true;
    }
    P8.setLabel(lab, parts.lq, 'Q = ' + sgn(state.q) + ' мкКл', 0, 2.55, 0, 0.25);
    P8.setLabel(lab, parts.ltest, 'q₀ = 1 мкКл', tx, 1.95, 0, 0.24);
    P8.setLabel(lab, parts.label,
      active ? ('E = ' + P8.fmt(field() / 1000, 0) + ' кН/Кл,  F = ' + P8.fmt(force(), 3) + ' Н') : 'Поле отсутствует: Q = 0',
      0, 3.0, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(fieldAt(0.1) / 1000 * 1.1, 1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0.1, xMax: 1, xStep: 0.15, yMin: 0, yMax: yMax,
      xLabel: 'расстояние r, м', yLabel: 'E, кН/Кл', colors: c,
      xFmt: function (v) { return P8.fmt(v, 2); },
      yFmt: function (v) { return P8.fmt(v, yMax < 5 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.1, 1, function (r) { return fieldAt(r) / 1000; }, c, 80);
    P8.point(ctx, g, g.xOf(state.r), g.yOf(field() / 1000),
      'r = ' + P8.fmt(state.r, 2) + ' м, E = ' + P8.fmt(field() / 1000, 0) + ' кН/Кл', c);
    P8.formula(ctx, g, 'E = k · |Q| / r²', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('qRange', function (v) { state.q = v; update(); });
    P8.range('rRange', function (v) { state.r = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
