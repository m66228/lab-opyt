/* Физика 9 — §23 Закон всемирного тяготения. F = G·m₁m₂/r². */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var G = 6.67e-11;
  var state = { m1: 6, m2: 8, r: 2, running: true, animT: 0 };
  var lab = null, parts = { body1: null, body2: null, arrow1: null, arrow2: null, label: {}, label1: {}, label2: {} };
  var graph = null, Y = 1.7;

  function force() { return G * (state.m1 * 1e20) * (state.m2 * 1e20) / Math.pow(state.r * 1e6, 2); }
  function forceScaled() { return 6.67 * state.m1 * state.m2 / (state.r * state.r); }
  function sci(v, d) {
    if (!isFinite(v) || v === 0) return '0';
    d = d == null ? 2 : d;
    var exp = Math.floor(Math.log(Math.abs(v)) / Math.LN10);
    var mant = v / Math.pow(10, exp);
    var ms = fmt(mant, d);
    if (ms === '10') { ms = '1'; exp += 1; }
    var sup = '⁰¹²³⁴⁵⁶⁷⁸⁹', sign = exp < 0 ? '⁻' : '';
    var es = String(Math.abs(exp)).split('').map(function (ch) { return sup[Number(ch)]; }).join('');
    return ms + '·10' + sign + es;
  }
  function radius(m) { return 0.42 + m * 0.022; }
  function baseDist() { return 1.25 + state.r * 0.52; }

  function update() {
    var o = $('m1Out'); if (o) o.textContent = fmt(state.m1, 0) + '·10²⁰ кг';
    o = $('m2Out'); if (o) o.textContent = fmt(state.m2, 0) + '·10²⁰ кг';
    o = $('rOut'); if (o) o.textContent = fmt(state.r, 1) + '·10⁶ м';
    $('f1').textContent = 'F ∝ ' + fmt(state.m1, 0) + '·' + fmt(state.m2, 0) + ' / ' + fmt(state.r, 1) + '²';
    $('f2').textContent = 'F = 6,67·' + fmt(state.m1, 0) + '·' + fmt(state.m2, 0) + ' / ' + fmt(state.r, 1) + '² · 10¹⁷ Н = ' + fmt(forceScaled(), 2) + '·10¹⁷ Н';
    $('f3').textContent = 'F = ' + sci(force(), 2) + ' Н';
    $('f4').textContent = 'G = 6,67·10⁻¹¹ Н·м²/кг²';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 15, theta: 0.36, phi: 1.2, target: [0, 1.7, 0], fov: 45 });
    if (!lab) return;
    parts.body1 = lab.addSphere({ radius: 0.6, color: 0xf59e0b, x: -2, y: Y, z: 0, roughness: 0.4, metalness: 0.15 });
    parts.body2 = lab.addSphere({ radius: 0.6, color: 0x3b82f6, x: 2, y: Y, z: 0, roughness: 0.4, metalness: 0.15 });
    parts.arrow1 = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444 });
    parts.arrow2 = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444 });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT);
      animate();
    });
  }

  function setArrow(line, x0, y, x1) {
    if (!line) return;
    var dir = x1 >= x0 ? 1 : -1, len = Math.abs(x1 - x0), hx = Math.min(0.28, len);
    var pts = [
      new lab.THREE.Vector3(x0, y, 0.02), new lab.THREE.Vector3(x1, y, 0.02),
      new lab.THREE.Vector3(x1, y, 0.02), new lab.THREE.Vector3(x1 - dir * hx, y + 0.15, 0.02),
      new lab.THREE.Vector3(x1, y, 0.02), new lab.THREE.Vector3(x1 - dir * hx, y - 0.15, 0.02)
    ];
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var r1 = radius(state.m1), r2 = radius(state.m2);
    parts.body1.scale.setScalar(r1 / 0.6);
    parts.body2.scale.setScalar(r2 / 0.6);
    var d0 = baseDist();
    var q = 0.5 - 0.5 * Math.cos(state.animT * 0.9);
    var half = Math.max(r1 + 0.1, d0 / 2 - 0.14 * d0 * q);
    var x1 = -half, x2 = half;
    parts.body1.position.x = x1;
    parts.body2.position.x = x2;
    P.setLabel(lab, parts.label1, 'm₁', x1, Y - r1 - 0.42, 0, 0.27);
    P.setLabel(lab, parts.label2, 'm₂', x2, Y - r2 - 0.42, 0, 0.27);
    var len = P.clamp(0.35 + Math.log10(1 + forceScaled()) * 0.4, 0.4, 2.3);
    var gap = (x2 - r2) - (x1 + r1);
    var act = Math.min(len, Math.max(0.2, gap * 0.4));
    setArrow(parts.arrow1, x1 + r1 + 0.02, Y, x1 + r1 + 0.02 + act);
    setArrow(parts.arrow2, x2 - r2 - 0.02, Y, x2 - r2 - 0.02 - act);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'F₁₂ = F₂₁ = ' + fmt(forceScaled(), 2) + '·10¹⁷ Н; r = ' + fmt(state.r, 1) + '·10⁶ м; тела притягиваются', 0, 3.55, 0, 0.31);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(5, Math.ceil((6.67 * state.m1 * state.m2) * 1.12 / 5) * 5);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0.5, xMax: 10, xStep: 1.5, yMin: 0, yMax: yMax,
      xLabel: 'расстояние r, 10⁶ м', yLabel: 'F, 10¹⁷ Н',
      xFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    var k = 6.67 * state.m1 * state.m2;
    P.curve(ctx, g, 0.5, 10, function (r) { return k / (r * r); }, c.accent, 2.5, 160);
    P.point(ctx, g, g.xOf(state.r), g.yOf(forceScaled()), 'r = ' + fmt(state.r, 1) + '; F = ' + fmt(forceScaled(), 2) + '·10¹⁷ Н', c.accent);
    P.formula(ctx, g, 'F = G·m₁m₂ / r²', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('m1Range', function (v) { state.m1 = v; update(); });
    P.range('m2Range', function (v) { state.m2 = v; update(); });
    P.range('rRange', function (v) { state.r = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
