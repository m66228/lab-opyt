/* Физика 10 — Основное уравнение МКТ. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { n: 2.5, t: 300, running: true, animT: 0 };
  var lab = null, parts = { label: {} };
  var graphP = null;

  var K = 1.38e-23;
  var MAXP = 60;
  var BOX = { x: 2.6, y0: 0.3, y1: 3.7, z: 1.2 };

  function sup(n) {
    var map = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(n).split('').map(function (ch) { return map[ch] || ch; }).join('');
  }
  function sci(v, d) {
    if (!isFinite(v) || v === 0) return '0';
    var e = Math.floor(Math.log(Math.abs(v)) / Math.LN10);
    return fmt(v / Math.pow(10, e), d) + '·10' + sup(e);
  }
  function pressure() { return state.n * 1e25 * K * state.t; }

  function drawP(ctx, w, h, c) {
    var nn = state.n * 1e25;
    var yMax = Math.max(1, nn * K * 600 * 1.15);
    var g = P.frame(ctx, w, h, { c: c, xMin: 100, xMax: 600, xStep: 100, yMin: 0, yMax: yMax, xLabel: 'T, К', yLabel: 'p, Па' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 100, 600, function (T) { return nn * K * T; }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(nn * K * state.t), 'T', c.accent);
  }

  function visibleCount() { return P.clamp(Math.round(state.n / 5 * MAXP), 4, MAXP); }

  function update() {
    var o = $('nOut'); if (o) o.textContent = fmt(state.n, 2) + ' ·10²⁵ м⁻³';
    o = $('tOut'); if (o) o.textContent = fmt(state.t, 0) + ' К';
    var p = pressure();
    var Ek = 1.5 * K * state.t;
    var f1 = $('f1'); if (f1) f1.textContent = 'p = ' + sci(p, 3) + ' Па';
    var f2 = $('f2'); if (f2) f2.textContent = 'Eₖ = ' + sci(Ek, 3) + ' Дж';
    state.animT = 0;
    updateScene();
    if (graphP) graphP.redraw();
  }

  function randVel(sp) {
    var u = Math.random() * 2 - 1, v = Math.random() * 2 - 1, w = Math.random() * 2 - 1;
    var len = Math.sqrt(u * u + v * v + w * w) || 1;
    sp.userData.v = { x: u / len, y: v / len, z: w / len };
  }

  function buildScene() {
    var stage = $('scene3d');
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.4, phi: 1.0, target: [0, 2, 0] });
    if (!lab) return;
    lab.addBox({ width: 6, height: 4, depth: 3, color: 0x94a3b8, x: 0, y: 2, z: 0, opacity: 0.12, transparent: true, side: 'double' });
    parts.ps = [];
    for (var i = 0; i < MAXP; i++) {
      var sp = lab.addSphere({
        radius: 0.12, color: 0x3b82f6,
        x: (Math.random() - 0.5) * 5, y: BOX.y0 + Math.random() * (BOX.y1 - BOX.y0), z: (Math.random() - 0.5) * 2.2
      });
      randVel(sp);
      parts.ps.push(sp);
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (state.running) { state.animT += dt; animate(dt); P.animTime(state.animT, 'animTime'); }
    });
    applyScene();
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var speed = 2.4 * Math.sqrt(state.t / 300);
    var n = visibleCount();
    for (var i = 0; i < parts.ps.length; i++) {
      var sp = parts.ps[i];
      if (i >= n) continue;
      var v = sp.userData.v;
      sp.position.x += v.x * speed * dt;
      sp.position.y += v.y * speed * dt;
      sp.position.z += v.z * speed * dt;
      if (sp.position.x > BOX.x) { sp.position.x = BOX.x; v.x = -Math.abs(v.x); }
      if (sp.position.x < -BOX.x) { sp.position.x = -BOX.x; v.x = Math.abs(v.x); }
      if (sp.position.y > BOX.y1) { sp.position.y = BOX.y1; v.y = -Math.abs(v.y); }
      if (sp.position.y < BOX.y0) { sp.position.y = BOX.y0; v.y = Math.abs(v.y); }
      if (sp.position.z > BOX.z) { sp.position.z = BOX.z; v.z = -Math.abs(v.z); }
      if (sp.position.z < -BOX.z) { sp.position.z = -BOX.z; v.z = Math.abs(v.z); }
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var n = visibleCount();
    // Цвет частиц: холодные — синие, горячие — красные.
    var u = P.clamp((state.t - 100) / 500, 0, 1);
    var col = new lab.THREE.Color(0x3b82f6).lerp(new lab.THREE.Color(0xef4444), u);
    for (var i = 0; i < parts.ps.length; i++) {
      var sp = parts.ps[i];
      sp.visible = i < n;
      if (sp.material) sp.material.color.copy(col);
    }
    P.setLabel(lab, parts.label, 'n = ' + fmt(state.n, 1) + '·10²⁵ м⁻³, T = ' + fmt(state.t, 0) + ' К', 0, 4.4, 0, 0.3);
    animate(0);
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphP = P.makeGraph('graphP', drawP);
    P.range('nRange', function (v) { state.n = v; update(); });
    P.range('tRange', function (v) { state.t = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
