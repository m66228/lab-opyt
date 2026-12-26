/* Физика 10 — Взаимодействие частиц вещества. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { r: 1.6, running: true, animT: 0 };
  var lab = null, parts = { label: {} };
  var graphF = null;

  // Модельная сила межмолекулярного взаимодействия F(r) = 12·(r⁻¹³ − r⁻⁷).
  // F > 0 — отталкивание (малые r), F < 0 — притяжение (большие r).
  // Нуль силы при r = 1, минимум (максимум притяжения) при r ≈ 1,109.
  function force(r) { return 12 * (Math.pow(r, -13) - Math.pow(r, -7)); }

  function drawF(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 0.5, xMax: 3.0, xStep: 0.5, yMin: -8, yMax: 8, xLabel: 'r, ед.', yLabel: 'F, усл. ед.' });
    if (g.plotW <= 10) return;
    P.seg(ctx, g, 0.5, 0, 3.0, 0, c.line, 1);
    P.curve(ctx, g, 0.5, 3.0, function (x) { return P.clamp(force(x), -8, 8); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(1), g.yOf(0), 'r₀', c.accent);
    P.point(ctx, g, g.xOf(1.109), g.yOf(-2.69), 'min', c.accent);
    var fr = P.clamp(force(state.r), -8, 8);
    P.point(ctx, g, g.xOf(state.r), g.yOf(fr), 'r', c.accent);
  }

  // Длина стрелки силы (визуальная, сжатая по величине).
  function arrowLen(F) {
    return P.clamp(0.25 + Math.pow(Math.abs(F), 0.3) * 0.2, 0.25, 1.5);
  }

  function forceText(F) {
    if (F > 1e-3) return 'отталкивание';
    if (F < -1e-3) return 'притяжение';
    return 'равновесие';
  }

  function update() {
    var o = $('rOut'); if (o) o.textContent = fmt(state.r, 2) + ' ед.';
    var F = force(state.r);
    var el = $('f1');
    if (el) el.textContent = 'F = ' + fmt(F, 3) + ' (усл. ед.) — ' + forceText(F);
    state.animT = 0;
    updateScene();
    if (graphF) graphF.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.4, phi: 1.0, target: [0, 1, 0] });
    if (!lab) return;
    lab.addBox({ width: 9, height: 0.06, depth: 1.4, color: 0x94a3b8, x: 0, y: 0.02, z: 0, opacity: 0.5 });
    parts.m1 = lab.addSphere({ radius: 0.35, color: 0x3b82f6, x: -state.r / 2, y: 0.4, z: 0 });
    parts.m2 = lab.addSphere({ radius: 0.35, color: 0xef4444, x: state.r / 2, y: 0.4, z: 0 });
    parts.link = lab.addLine([[-state.r / 2, 0.4, 0], [state.r / 2, 0.4, 0]], { color: 0x10b981 });
    parts.arrowL = lab.addCone({ radius: 0.12, height: 1, color: 0xef4444, x: -state.r / 2, y: 0.4, z: 0 });
    parts.arrowR = lab.addCone({ radius: 0.12, height: 1, color: 0xef4444, x: state.r / 2, y: 0.4, z: 0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (state.running) { state.animT += dt; animate(); P.animTime(state.animT, 'animTime'); }
    });
    applyScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var vib = Math.sin(state.animT * 3) * 0.04;
    var xL = -state.r / 2 + vib;
    var xR = state.r / 2 - vib;
    parts.m1.position.x = xL;
    parts.m2.position.x = xR;
    var pos = parts.link.geometry.attributes.position;
    pos.setXYZ(0, xL, 0.4, 0); pos.setXYZ(1, xR, 0.4, 0);
    pos.needsUpdate = true;

    var F = force(state.r);
    var len = arrowLen(F);
    var rep = F >= 0;
    var col = rep ? 0xef4444 : 0x3b82f6;
    parts.arrowL.material.color.setHex(col);
    parts.arrowR.material.color.setHex(col);
    parts.arrowL.scale.y = len;
    parts.arrowR.scale.y = len;
    // Отталкивание — стрелки наружу, притяжение — внутрь.
    if (rep) {
      parts.arrowL.rotation.z = Math.PI / 2;
      parts.arrowL.position.x = xL - (0.4 + len / 2);
      parts.arrowR.rotation.z = -Math.PI / 2;
      parts.arrowR.position.x = xR + (0.4 + len / 2);
    } else {
      parts.arrowL.rotation.z = -Math.PI / 2;
      parts.arrowL.position.x = xL + (0.4 + len / 2);
      parts.arrowR.rotation.z = Math.PI / 2;
      parts.arrowR.position.x = xR - (0.4 + len / 2);
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var F = force(state.r);
    P.setLabel(lab, parts.label, 'r = ' + fmt(state.r, 2) + ' ед.: ' + forceText(F), 0, 1.6, 0, 0.3);
    animate();
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphF = P.makeGraph('graphF', drawF);
    P.range('rRange', function (v) { state.r = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
