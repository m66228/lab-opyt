/* Физика 10 — Тепловые двигатели. КПД цикла Карно η = 1 − T₂/T₁. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;

  var state = { t1: 500, t2: 300, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphEta = null;

  function eta() { return state.t2 < state.t1 ? (1 - state.t2 / state.t1) * 100 : 0; }

  function update() {
    var o = $('t1Out'); if (o) o.textContent = fmt(state.t1, 0) + ' К';
    o = $('t2Out'); if (o) o.textContent = fmt(state.t2, 0) + ' К';
    var f1 = $('f1');
    if (f1) f1.textContent = 'η = 1 − ' + fmt(state.t2, 0) + '/' + fmt(state.t1, 0) + ' = ' + fmt(eta(), 1) + ' %';
    updateScene();
    if (graphEta) graphEta.redraw();
  }

  function drawEta(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 200, xMax: 500, xStep: 50, yMin: 0, yMax: 100,
      xLabel: 'T₂, К', yLabel: 'η, %', yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 200, 500, function (T2) { return T2 < state.t1 ? (1 - T2 / state.t1) * 100 : 0; }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t2), g.yOf(eta()), 'T₂ = ' + fmt(state.t2, 0) + ' К', c.accent);
    P.formula(ctx, g, 'η = 1 − T₂/T₁', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 1.2, 0], fov: 45 });
    if (!lab) return;

    // цилиндр с газом
    lab.addCylinder({ radius: 0.8, height: 0.1, color: 0x94a3b8, x: 0, y: 0.3, z: 0 });
    lab.addCylinder({ radius: 0.8, height: 2.0, color: 0x94a3b8, x: 0, y: 1.3, z: 0, opacity: 0.12, transparent: true, openEnded: true, side: 'double', depthWrite: false });
    parts.gas = lab.addCylinder({ radius: 0.72, height: 1, color: 0xf97316, x: 0, y: 0.9, z: 0, opacity: 0.4, transparent: true, depthWrite: false });
    parts.piston = lab.addCylinder({ radiusTop: 0.76, radiusBottom: 0.76, height: 0.16, color: 0xf59e0b, x: 0, y: 1.4, z: 0 });

    // нагреватель (горячий) снизу и холодильник (холодный) сбоку
    parts.hot = lab.addBox({ width: 1.9, height: 0.3, depth: 1.9, color: 0xef4444, emissive: 0x7f1d1d, x: 0, y: 0.15, z: 0 });
    parts.cold = lab.addBox({ width: 1.1, height: 0.9, depth: 1.1, color: 0x3b82f6, emissive: 0x1e3a8a, x: 2.4, y: 0.45, z: 0 });
    // маховик
    parts.wheel = lab.addTorus({ radius: 0.55, tube: 0.12, color: 0x22c55e, x: -2.4, y: 1.2, z: 0 });

    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate(dt);
    });
    updateScene();
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var e = eta() / 100;                       // КПД 0…1
    var ph = state.animT * (1 + 3 * e);        // быстрее при большем КПД
    var y = 1.2 + 0.5 * e + Math.sin(ph) * (0.12 + 0.4 * e);
    parts.piston.position.y = y;
    var gh = Math.max(0.1, y - 0.35);
    parts.gas.scale.y = gh;
    parts.gas.position.y = 0.35 + gh / 2;
    parts.wheel.rotation.z = ph * 1.5;         // маховик вращается тем быстрее, чем выше КПД
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var k1 = P.clamp((state.t1 - 300) / 500, 0, 1);   // «горячность» нагревателя
    var k2 = P.clamp((state.t2 - 200) / 300, 0, 1);   // «холодность» холодильника
    parts.hot.material.emissive.setRGB(0.85 * k1 + 0.15, 0.15 * (1 - k1), 0.05 * (1 - k1));
    parts.hot.material.emissiveIntensity = 0.4 + 0.8 * k1;
    parts.cold.material.emissive.setRGB(0.05, 0.2 * (1 - k2), 0.85 * k2 + 0.15);
    parts.cold.material.emissiveIntensity = 0.4 + 0.8 * k2;
    parts.gas.material.color.setRGB(0.95, 0.3 + 0.4 * k1, 0.1 + 0.3 * k1);
    P.setLabel(lab, parts.label,
      'η = ' + fmt(eta(), 1) + ' % · T₁ = ' + fmt(state.t1, 0) + ' К, T₂ = ' + fmt(state.t2, 0) + ' К',
      0, 2.95, 0, 0.26);
    animate(0.016);
  }

  P.init(function () {
    graphEta = P.makeGraph('graphEta', drawEta);
    P.range('t1Range', function (v) { state.t1 = v; update(); });
    P.range('t2Range', function (v) { state.t2 = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
