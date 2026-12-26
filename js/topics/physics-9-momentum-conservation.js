/* Физика 9 — §37–38 Закон сохранения импульса. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { m1: 2, m2: 3, v1: 4, type: 'elastic', running: true, animT: 0, cycleT: 0 };
  var lab = null, parts = { b1: null, b2: null, label: {} };
  var graph = null, U2 = -1, T = 5.0, R = 0.35;

  function before() { return state.m1 * state.v1 + state.m2 * U2; }

  function afterVelocities() {
    var m1 = state.m1, m2 = state.m2, u1 = state.v1, u2 = U2;
    if (state.type === 'inelastic') {
      var v = (m1 * u1 + m2 * u2) / (m1 + m2);
      return { v1: v, v2: v };
    }
    var v1 = ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2);
    var v2 = (2 * m1 * u1 + (m2 - m1) * u2) / (m1 + m2);
    return { v1: v1, v2: v2 };
  }

  function after() { var a = afterVelocities(); return state.m1 * a.v1 + state.m2 * a.v2; }

  function update() {
    var o = $('mass1Out'); if (o) o.textContent = fmt(state.m1, 1) + ' кг';
    o = $('mass2Out'); if (o) o.textContent = fmt(state.m2, 1) + ' кг';
    o = $('vel1Out'); if (o) o.textContent = fmt(state.v1, 1) + ' м/с';
    var a = afterVelocities();
    var p1 = state.m1 * state.v1;
    var p2 = state.m2 * U2;
    var pb = p1 + p2;
    var pa = state.m1 * a.v1 + state.m2 * a.v2;
    $('f1').textContent = 'p₁ = ' + fmt(state.m1, 1) + ' · ' + fmt(state.v1, 1) + ' = ' + fmt(p1, 2) + ' кг·м/с';
    $('f2').textContent = 'p₂ = ' + fmt(state.m2, 1) + ' · ' + fmt(U2, 1) + ' = ' + fmt(p2, 2) + ' кг·м/с';
    $('f3').textContent = 'p = ' + fmt(p1, 2) + ' + ' + fmt(p2, 2) + ' = ' + fmt(pb, 2) + ' кг·м/с';
    $('f4').textContent = 'p′ = ' + fmt(state.m1 * a.v1, 2) + ' + ' + fmt(state.m2 * a.v2, 2) + ' = ' + fmt(pa, 2) + ' кг·м/с';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.35, phi: 1.1, target: [0, 1.0, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 9.5, height: 0.08, depth: 1.8, color: 0x94a3b8, x: 0, y: 0.03, z: 0, opacity: 0.6 });
    parts.b1 = lab.addSphere({ radius: R, color: 0x3b82f6, x: -4.0, y: 0.42, z: 0, metalness: 0.2, roughness: 0.35 });
    parts.b2 = lab.addSphere({ radius: R, color: 0xef4444, x: 4.0, y: 0.42, z: 0, metalness: 0.2, roughness: 0.35 });
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var a = afterVelocities();
    var rel = state.v1 - U2;
    var tHit = 7.3 / Math.max(Math.abs(rel) * 0.18, 0.05);
    var tau = state.animT % (tHit + 2.5);
    var x1, x2;
    if (tau < tHit) {
      x1 = -4.0 + state.v1 * 0.18 * tau;
      x2 = 4.0 + U2 * 0.18 * tau;
    } else {
      var dt2 = tau - tHit;
      if (state.type === 'inelastic') {
        var v = a.v1 * 0.18;
        var xc = -4.0 + state.v1 * 0.18 * tHit;
        x1 = xc + v * dt2;
        x2 = xc + v * dt2;
      } else {
        x1 = (-4.0 + state.v1 * 0.18 * tHit) + a.v1 * 0.18 * dt2;
        x2 = (4.0 + U2 * 0.18 * tHit) + a.v2 * 0.18 * dt2;
      }
    }
    parts.b1.position.x = x1;
    parts.b2.position.x = x2;
    P.setLabel(lab, parts.label, 'p до = ' + fmt(before(), 2) + '; p после = ' + fmt(after(), 2) + ' кг·м/с', 0, 2.3, 0, 0.3);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var pb = before(), pa = after();
    var yMax = Math.max(1, Math.ceil(Math.max(Math.abs(pb), Math.abs(pa)) * 1.25));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 2, xStep: 1, yMin: -yMax, yMax: yMax, xLabel: 'удар', yLabel: 'p, кг·м/с' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    function bar(cx, val, color, label) {
      var x = g.xOf(cx), y0 = g.yOf(0), y1 = g.yOf(val), bw = g.plotW * 0.22;
      ctx.fillStyle = color;
      ctx.fillRect(x - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0));
      ctx.strokeStyle = color; ctx.lineWidth = 1.5;
      ctx.strokeRect(x - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0));
      ctx.fillStyle = c.strong; ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = val >= 0 ? 'bottom' : 'top';
      ctx.fillText(label, x, val >= 0 ? y1 - 4 : y1 + 4);
    }
    bar(0.5, pb, c.accent, 'до: ' + fmt(pb, 2));
    bar(1.5, pa, '#10b981', 'после: ' + fmt(pa, 2));
    ctx.fillStyle = c.text; ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('До удара', g.xOf(0.5), g.padT + g.plotH + 24);
    ctx.fillText('После удара', g.xOf(1.5), g.padT + g.plotH + 24);
    P.formula(ctx, g, 'm₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('mass1Range', function (v) { state.m1 = v; update(); });
    P.range('mass2Range', function (v) { state.m2 = v; update(); });
    P.range('vel1Range', function (v) { state.v1 = v; update(); });
    P.chosen('typeSelect', function (v) { state.type = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
