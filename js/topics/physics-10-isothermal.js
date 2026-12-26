/* Физика 10 — Изотермический процесс. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { v: 2.0, gas: 'воздух', running: true, animT: 0 };
  var lab = null, parts = { label: {} };
  var graphP = null;

  var R = 8.31, NU = 0.08, T = 300;
  var MAXP = 32;
  var Mtab = { 'воздух': 0.029, 'гелий': 0.004, 'азот': 0.028, 'кислород': 0.032, 'CO2': 0.044, 'аргон': 0.040 };
  var colTab = { 'воздух': 0x38bdf8, 'гелий': 0xfbbf24, 'азот': 0x22c55e, 'кислород': 0xef4444, 'CO2': 0x64748b, 'аргон': 0xa855f7 };

  function pressure() { return NU * R * T / (state.v * 1e-3); }

  function drawP(ctx, w, h, c) {
    var pAt = function (V) { return NU * R * T / (V * 1e-3) / 1e5; };
    var g = P.frame(ctx, w, h, { c: c, xMin: 0.5, xMax: 5, xStep: 1, yMin: 0, yMax: 4.5, xLabel: 'V, л', yLabel: 'p, 10⁵ Па' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.5, 5, pAt, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.v), g.yOf(pAt(state.v)), 'V', c.accent);
  }

  function update() {
    var o = $('vOut'); if (o) o.textContent = fmt(state.v, 2) + ' л';
    var p = pressure();
    var M = Mtab[state.gas] || 0.029;
    var el = $('f1');
    if (el) el.textContent = 'p = ' + fmt(p / 1e5, 3) + ' ·10⁵ Па; M = ' + fmt(M, 3) + ' кг/моль';
    state.animT = 0;
    updateScene();
    if (graphP) graphP.redraw();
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
        radius: 0.11, color: 0x3b82f6,
        x: (Math.random() - 0.5) * 1.3, y: 0.2 + Math.random() * 0.9, z: (Math.random() - 0.5) * 1.3
      });
      sp.userData.ph = Math.random() * Math.PI * 2;
      parts.ps.push(sp);
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (state.running) { state.animT += dt; animate(); P.animTime(state.animT, 'animTime'); }
    });
    applyScene();
  }

  function cylHeight() { return P.clamp(0.4 + state.v * 0.4, 0.4, 3.0); }

  function animate() {
    if (!lab || !parts.ready) return;
    var H = cylHeight();
    parts.cyl.scale.y = H;
    parts.cyl.position.y = H / 2;
    parts.piston.position.y = H;
    // Амплитуда/скорость растут при сжатии (давление растёт при T = const).
    var pf = P.clamp((2 / state.v), 0.3, 4);
    var amp = P.clamp(0.22 + pf * 0.22, 0.18, 1.0);
    var rrMax = 0.75, yTop = Math.max(0.3, H - 0.12);
    for (var i = 0; i < parts.ps.length; i++) {
      var sp = parts.ps[i];
      var ph = sp.userData.ph + i;
      sp.position.x = P.clamp(sp.position.x + Math.sin(state.animT * 2 + ph) * amp * 0.06, -rrMax, rrMax);
      sp.position.z = P.clamp(sp.position.z + Math.cos(state.animT * 2 + ph) * amp * 0.06, -rrMax, rrMax);
      sp.position.y += Math.sin(state.animT * 3 + ph) * amp * 0.05;
      if (sp.position.y > yTop) sp.position.y = yTop;
      if (sp.position.y < 0.12) sp.position.y = 0.12;
      var rr = Math.sqrt(sp.position.x * sp.position.x + sp.position.z * sp.position.z);
      if (rr > rrMax) { sp.position.x = sp.position.x / rr * rrMax; sp.position.z = sp.position.z / rr * rrMax; }
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var c = colTab[state.gas] || 0x3b82f6;
    for (var i = 0; i < parts.ps.length; i++) if (parts.ps[i].material) parts.ps[i].material.color.setHex(c);
    P.setLabel(lab, parts.label, state.gas + ', T = 300 К', 0, 3.4, 0, 0.28);
    animate();
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphP = P.makeGraph('graphP', drawP);
    P.chosen('gasSelect', function (v) { state.gas = v; update(); });
    P.range('vRange', function (v) { state.v = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
