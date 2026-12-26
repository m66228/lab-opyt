/* Физика 10 — Изобарный процесс. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { t: 300, gas: 'воздух', running: true, animT: 0 };
  var lab = null, parts = { label: {} };
  var graphV = null;

  var R = 8.31, NU = 0.08, PRES = 1e5;
  var MAXP = 32;
  var Mtab = { 'воздух': 0.029, 'гелий': 0.004, 'азот': 0.028, 'кислород': 0.032, 'CO2': 0.044, 'аргон': 0.040 };
  var colTab = { 'воздух': 0x38bdf8, 'гелий': 0xfbbf24, 'азот': 0x22c55e, 'кислород': 0xef4444, 'CO2': 0x64748b, 'аргон': 0xa855f7 };

  function volL() { return NU * R * state.t / PRES * 1000; }

  function drawV(ctx, w, h, c) {
    var vAt = function (T) { return NU * R * T / PRES * 1000; };
    var g = P.frame(ctx, w, h, { c: c, xMin: 200, xMax: 500, xStep: 50, yMin: 0, yMax: 4, xLabel: 'T, К', yLabel: 'V, л' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 200, 500, vAt, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(vAt(state.t)), 'T', c.accent);
  }

  function update() {
    var o = $('tOut'); if (o) o.textContent = fmt(state.t, 0) + ' К';
    var V = volL();
    var M = Mtab[state.gas] || 0.029;
    var el = $('f1');
    if (el) el.textContent = 'V = ' + fmt(V, 3) + ' л; M = ' + fmt(M, 3) + ' кг/моль';
    state.animT = 0;
    updateScene();
    if (graphV) graphV.redraw();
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

  function cylHeight() { return P.clamp(0.4 + volL() * 0.4, 0.4, 3.0); }

  function animate() {
    if (!lab || !parts.ready) return;
    var H = cylHeight();
    parts.cyl.scale.y = H;
    parts.cyl.position.y = H / 2;
    parts.piston.position.y = H;
    var amp = P.clamp(0.5 + Math.sqrt(state.t / 300) * 0.6, 0.4, 1.6);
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
    P.setLabel(lab, parts.label, state.gas + ', T = ' + fmt(state.t, 0) + ' К', 0, 3.4, 0, 0.28);
    animate();
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphV = P.makeGraph('graphV', drawV);
    P.chosen('gasSelect', function (v) { state.gas = v; update(); });
    P.range('tRange', function (v) { state.t = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
