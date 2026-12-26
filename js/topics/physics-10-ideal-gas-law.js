/* Физика 10 — Уравнение состояния идеального газа. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { fixed: 'T', p: 1.0, v: 2.0, t: 300, gas: 'воздух', running: true, animT: 0 };
  var lab = null, parts = { label: {} };
  var graphPV = null, graphPT = null;

  var R = 8.31;
  var NU = 0.08023; // моль — подобрано так, чтобы исходные p=1·10⁵ Па, V=2 л, T=300 К были согласованы.
  var MAXP = 40;
  var Mtab = { 'воздух': 0.029, 'гелий': 0.004, 'азот': 0.028, 'кислород': 0.032, 'CO2': 0.044, 'аргон': 0.040 };
  var colTab = { 'воздух': 0x38bdf8, 'гелий': 0xfbbf24, 'азот': 0x22c55e, 'кислород': 0xef4444, 'CO2': 0x64748b, 'аргон': 0xa855f7 };

  function drawPV(ctx, w, h, c) {
    var T = state.t;
    var pAt = function (V) { return NU * R * T / (V * 1e-3) / 1e5; };
    var xMax = Math.max(5, Math.ceil(state.v));
    var yMax = P.clamp(pAt(0.5) * 1.1, 1.5, 60);
    var g = P.frame(ctx, w, h, { c: c, xMin: 0.5, xMax: xMax, yMin: 0, yMax: yMax, xLabel: 'V, л', yLabel: 'p, 10⁵ Па' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.5, xMax, pAt, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.v), g.yOf(state.p), 'сост.', c.accent);
  }

  function drawPT(ctx, w, h, c) {
    var V = state.v;
    var pAt = function (T) { return NU * R * T / (V * 1e-3) / 1e5; };
    var tMax = Math.max(500, Math.ceil(state.t / 50) * 50);
    var g = P.frame(ctx, w, h, { c: c, xMin: 200, xMax: tMax, yMin: 0, yMax: P.clamp(pAt(tMax) * 1.1, 1.5, 60), xLabel: 'T, К', yLabel: 'p, 10⁵ Па' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 200, tMax, pAt, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(state.p), 'сост.', c.accent);
  }

  function update() {
    var P0 = state.p * 1e5, Vm = state.v * 1e-3;
    if (state.fixed === 'p') { state.p = NU * R * state.t / Vm / 1e5; P0 = state.p * 1e5; }
    else if (state.fixed === 'V') { state.v = NU * R * state.t / P0 * 1e3; Vm = state.v * 1e-3; }
    else { state.t = P0 * Vm / (NU * R); }

    var o = $('pOut'); if (o) o.textContent = fmt(state.p, 2) + ' ·10⁵ Па';
    o = $('vOut'); if (o) o.textContent = fmt(state.v, 2) + ' л';
    o = $('tOut'); if (o) o.textContent = fmt(state.t, 0) + ' К';

    var check = (state.p * 1e5) * (state.v * 1e-3) / (NU * R * state.t);
    var f1 = $('f1'); if (f1) f1.textContent = 'pV/(νRT) = ' + fmt(check, 3);

    var M = Mtab[state.gas] || 0.029;
    var rho = state.p * 1e5 * M / (R * state.t);
    var f2 = $('f2'); if (f2) f2.textContent = 'M = ' + fmt(M, 3) + ' кг/моль; ρ = ' + fmt(rho, 3) + ' кг/м³';

    var ep = $('pRange'), ev = $('vRange'), et = $('tRange');
    if (ep) ep.disabled = (state.fixed === 'p');
    if (ev) ev.disabled = (state.fixed === 'V');
    if (et) et.disabled = (state.fixed === 'T');

    state.animT = 0;
    updateScene();
    if (graphPV) graphPV.redraw();
    if (graphPT) graphPT.redraw();
  }

  function randVel(sp) {
    var u = Math.random() * 2 - 1, v = Math.random() * 2 - 1, w = Math.random() * 2 - 1;
    var len = Math.sqrt(u * u + v * v + w * w) || 1;
    sp.userData.v = { x: u / len, y: v / len, z: w / len };
  }

  function buildScene() {
    var stage = $('scene3d');
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.0, target: [0, 1.1, 0] });
    if (!lab) return;
    lab.addCylinder({ radiusTop: 1.0, radiusBottom: 1.0, height: 0.1, color: 0x94a3b8, y: 0.05, opacity: 0.6 });
    parts.cyl = lab.addCylinder({ radiusTop: 0.9, radiusBottom: 0.9, height: 1, color: 0x38bdf8, opacity: 0.22, y: 0.6 });
    parts.piston = lab.addCylinder({ radiusTop: 0.95, radiusBottom: 0.95, height: 0.12, color: 0xf59e0b, y: 1.2 });
    parts.ps = [];
    for (var i = 0; i < MAXP; i++) {
      var sp = lab.addSphere({
        radius: 0.11, color: 0x38bdf8,
        x: (Math.random() - 0.5) * 1.3, y: 0.2 + Math.random() * 0.9, z: (Math.random() - 0.5) * 1.3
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

  function cylHeight() { return P.clamp(0.4 + state.v * 0.4, 0.4, 3.2); }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var H = cylHeight();
    parts.cyl.scale.y = H;
    parts.cyl.position.y = H / 2;
    parts.piston.position.y = H;
    var speed = 1.6 * Math.sqrt(P.clamp(state.t, 50, 3000) / 300);
    var rrMax = 0.75, yTop = Math.max(0.3, H - 0.12);
    for (var i = 0; i < parts.ps.length; i++) {
      var sp = parts.ps[i], v = sp.userData.v;
      sp.position.x += v.x * speed * dt;
      sp.position.y += v.y * speed * dt;
      sp.position.z += v.z * speed * dt;
      var rr = Math.sqrt(sp.position.x * sp.position.x + sp.position.z * sp.position.z);
      if (rr > rrMax) {
        var nx = sp.position.x / rr, nz = sp.position.z / rr;
        var dot = v.x * nx + v.z * nz;
        v.x -= 2 * dot * nx; v.z -= 2 * dot * nz;
        sp.position.x = nx * rrMax; sp.position.z = nz * rrMax;
      }
      if (sp.position.y > yTop) { sp.position.y = yTop; v.y = -Math.abs(v.y); }
      if (sp.position.y < 0.12) { sp.position.y = 0.12; v.y = Math.abs(v.y); }
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var c = colTab[state.gas] || 0x38bdf8;
    for (var i = 0; i < parts.ps.length; i++) if (parts.ps[i].material) parts.ps[i].material.color.setHex(c);
    P.setLabel(lab, parts.label, state.gas + ', V = ' + fmt(state.v, 1) + ' л', 0, 3.4, 0, 0.28);
    animate(0);
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphPV = P.makeGraph('graphPV', drawPV);
    graphPT = P.makeGraph('graphPT', drawPT);
    P.chosen('fixedSelect', function (v) { state.fixed = v; update(); });
    P.chosen('gasSelect', function (v) { state.gas = v; update(); });
    P.range('pRange', function (v) { state.p = v; update(); });
    P.range('vRange', function (v) { state.v = v; update(); });
    P.range('tRange', function (v) { state.t = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
