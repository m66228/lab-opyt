/* Физика 10 — Внутренняя энергия идеального газа. U = (3/2)νRT. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var R = 8.31;

  var state = { t: 300, nu: 1.0, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ps: [], ready: false };
  var graphU = null;
  var HALF = 1.6;                       // половина размера сосуда

  function energyAt(T) { return 1.5 * state.nu * R * T; }

  function update() {
    var o = $('tOut'); if (o) o.textContent = fmt(state.t, 2) + ' К';
    o = $('nuOut'); if (o) o.textContent = fmt(state.nu, 2) + ' моль';
    var f1 = $('f1');
    if (f1) f1.textContent = 'U = ' + fmt(energyAt(state.t), 0) + ' Дж';
    updateScene();
    if (graphU) graphU.redraw();
  }

  function drawU(ctx, w, h, c) {
    var yMax = energyAt(600) * 1.1 || 1;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 200, xMax: 600, xStep: 100, yMin: 0, yMax: yMax,
      xLabel: 'температура T, К', yLabel: 'U, Дж',
      yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 200, 600, function (T) { return energyAt(T); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(energyAt(state.t)), 'T = ' + fmt(state.t, 0) + ' К', c.accent);
    P.formula(ctx, g, 'U = (3/2) · ν · R · T', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.4, 0], fov: 45 });
    if (!lab) return;

    parts.vessel = lab.addBox({ width: HALF * 2, height: HALF * 2, depth: HALF * 2, color: 0x94a3b8, x: 0, y: HALF, z: 0, opacity: 0.08, transparent: true, side: 'double' });

    var i;
    for (i = 0; i < 24; i++) {
      var mesh = lab.addSphere({ radius: 0.13, color: 0x3b82f6, x: (Math.random() - 0.5) * HALF * 1.8, y: HALF + (Math.random() - 0.5) * HALF * 1.8, z: (Math.random() - 0.5) * HALF * 1.8 });
      parts.ps.push({
        mesh: mesh,
        vx: Math.random() - 0.5, vy: Math.random() - 0.5, vz: Math.random() - 0.5
      });
    }
    parts.ready = true;

    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate(dt);
    });
    updateScene();
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var active = P.clamp(Math.round(4 + state.nu * 4), 4, parts.ps.length);   // число молекул ∝ ν
    var k = P.clamp((state.t - 200) / 400, 0, 1);
    for (var i = 0; i < parts.ps.length; i++) {
      parts.ps[i].mesh.visible = i < active;
      parts.ps[i].mesh.material.color.setRGB(0.2 + 0.75 * k, 0.35 + 0.1 * (1 - k), 0.95 - 0.6 * k);
    }
    animate(0);
    P.setLabel(lab, parts.label, 'U = ' + fmt(energyAt(state.t), 0) + ' Дж, ν = ' + fmt(state.nu, 1) + ' моль', 0, 3.6, 0, 0.26);
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var step = dt || 0.016;
    var v = Math.sqrt(state.t / 300) * 1.6;       // скорость ∝ √T
    var active = P.clamp(Math.round(4 + state.nu * 4), 4, parts.ps.length);
    for (var i = 0; i < active; i++) {
      var p = parts.ps[i], m = p.mesh;
      m.position.x += p.vx * v * step;
      m.position.y += p.vy * v * step;
      m.position.z += p.vz * v * step;
      if (m.position.x < -HALF + 0.15 || m.position.x > HALF - 0.15) { p.vx = -p.vx; m.position.x = P.clamp(m.position.x, -HALF + 0.15, HALF - 0.15); }
      if (m.position.y < 0.15 || m.position.y > HALF * 2 - 0.15) { p.vy = -p.vy; m.position.y = P.clamp(m.position.y, 0.15, HALF * 2 - 0.15); }
      if (m.position.z < -HALF + 0.15 || m.position.z > HALF - 0.15) { p.vz = -p.vz; m.position.z = P.clamp(m.position.z, -HALF + 0.15, HALF - 0.15); }
    }
  }

  P.init(function () {
    graphU = P.makeGraph('graphU', drawU);
    P.range('tRange', function (v) { state.t = v; update(); });
    P.range('nuRange', function (v) { state.nu = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
