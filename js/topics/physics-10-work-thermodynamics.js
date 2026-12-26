/* Физика 10 — Работа в термодинамике. A = p·ΔV. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;

  var state = { p: 1.0, dv: 1.0, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false };
  var graphA = null;

  // A = p·ΔV; p — в единицах 10⁵ Па, dv — в литрах (1 л = 10⁻³ м³)
  function workAt(p, dv) { return p * 1e5 * dv * 1e-3; }
  function dirName() { return state.dv > 0.001 ? 'расширение' : (state.dv < -0.001 ? 'сжатие' : 'нет изменения'); }

  function update() {
    var o = $('pOut'); if (o) o.textContent = fmt(state.p, 2) + ' ·10⁵ Па';
    o = $('dvOut'); if (o) o.textContent = fmt(state.dv, 2) + ' л';
    var A = workAt(state.p, state.dv);
    var f1 = $('f1');
    if (f1) {
      f1.textContent = 'A = p·ΔV = ' + fmt(state.p, 2) + '·10⁵ · ' +
        fmt(state.dv, 2) + '·10⁻³ = ' + fmt(A, 1) + ' Дж (' + dirName() + ')';
    }
    updateScene();
    if (graphA) graphA.redraw();
  }

  function drawA(ctx, w, h, c) {
    var yMax = Math.max(1, workAt(3, 2) * 1.1);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: -2, xMax: 2, xStep: 0.5, yMin: -yMax, yMax: yMax,
      xLabel: 'ΔV, л', yLabel: 'A, Дж', yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, -2, 2, function (V) { return workAt(state.p, V); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.dv), g.yOf(workAt(state.p, state.dv)), 'ΔV = ' + fmt(state.dv, 1) + ' л', c.accent);
    P.formula(ctx, g, 'A = p · ΔV', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.4, phi: 1.0, target: [0, 1.2, 0], fov: 45 });
    if (!lab) return;

    // дно цилиндра
    lab.addCylinder({ radius: 0.75, height: 0.1, color: 0x94a3b8, x: 0, y: 0.05, z: 0 });
    // прозрачные стенки цилиндра
    lab.addCylinder({ radius: 0.7, height: 2.6, color: 0x94a3b8, x: 0, y: 1.3, z: 0, opacity: 0.1, transparent: true, openEnded: true, side: 'double', depthWrite: false });
    // газ
    parts.gas = lab.addCylinder({ radius: 0.62, height: 1, color: 0x3b82f6, x: 0, y: 1.0, z: 0, opacity: 0.35, transparent: true, depthWrite: false });
    // поршень и шток
    parts.piston = lab.addCylinder({ radiusTop: 0.68, radiusBottom: 0.68, height: 0.16, color: 0xf59e0b, x: 0, y: 2.0, z: 0 });
    parts.rod = lab.addCylinder({ radius: 0.09, height: 1.0, color: 0xcbd5e1, x: 0, y: 2.6, z: 0 });

    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate(dt);
    });
    updateScene();
  }

  function heightFor(dv) { return P.clamp(1.4 + dv * 0.5, 0.5, 2.4); }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var step = dt || 0.016;
    var target = heightFor(state.dv);
    var y = parts.piston.position.y;
    y += (target - y) * Math.min(1, step * 4);
    parts.piston.position.y = y;
    var gh = Math.max(0.1, y - 0.2);
    parts.gas.scale.y = gh;
    parts.gas.position.y = 0.1 + gh / 2;
    parts.rod.position.y = y + 0.5;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var A = workAt(state.p, state.dv);
    var k = P.clamp((state.p - 0.5) / 2.5, 0, 1);
    parts.gas.material.color.setRGB(0.2 + 0.6 * k, 0.5 - 0.2 * k, 0.95 - 0.5 * k);
    P.setLabel(lab, parts.label, 'A = ' + fmt(A, 0) + ' Дж · ' + dirName(), 0, 3.5, 0, 0.26);
    animate(0.016);
  }

  P.init(function () {
    graphA = P.makeGraph('graphA', drawA);
    P.range('pRange', function (v) { state.p = v; update(); });
    P.range('dvRange', function (v) { state.dv = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
