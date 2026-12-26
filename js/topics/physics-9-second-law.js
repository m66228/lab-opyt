/* Физика 9 — §17 Второй закон Ньютона. a = F/m; графики a(F), a(1/m). */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { F: 10, m: 2, running: true, animT: 0, cycleT: 0 };
  var lab = null, parts = { cartGroup: null, arrow: null, label: {} };
  var graphF = null, graphInv = null, START_X = -4.2;

  function accel() { return state.F / state.m; }

  function update() {
    var o = $('forceOut'); if (o) o.textContent = fmt(state.F, 0) + ' Н';
    o = $('massOut'); if (o) o.textContent = fmt(state.m, 1) + ' кг';
    var a = accel();
    $('f1').textContent = 'a = ' + fmt(state.F, 0) + ' / ' + fmt(state.m, 1) + ' = ' + fmt(a, 2) + ' м/с²';
    $('f2').textContent = 'F = ' + fmt(state.m, 1) + ' · ' + fmt(a, 2) + ' = ' + fmt(state.m * a, 2) + ' Н';
    $('f3').textContent = 'm = ' + fmt(state.F, 0) + ' / ' + fmt(a, 2) + ' = ' + fmt(a > 0 ? state.F / a : NaN, 2) + ' кг';
    state.animT = 0;
    updateScene();
    if (graphF) graphF.redraw();
    if (graphInv) graphInv.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.4, phi: 1.12, target: [0, 1.0, 0], fov: 45 });
    if (!lab) return;
    var THREE = lab.THREE;
    lab.addBox({ width: 10.6, height: 0.08, depth: 1.8, color: 0x94a3b8, x: 0, y: 0.03, z: 0, opacity: 0.6 });
    parts.cartGroup = new THREE.Group();
    lab.scene.add(parts.cartGroup);
    // Тележка
    lab.addBox({ width: 1.6, height: 0.45, depth: 0.95, color: 0x4f46e5, x: 0, y: 0.62, z: 0, parent: parts.cartGroup, metalness: 0.2, roughness: 0.45 });
    lab.addBox({ width: 1.68, height: 0.08, depth: 1.02, color: 0x3730a3, x: 0, y: 0.42, z: 0, parent: parts.cartGroup });
    lab.addCylinder({ radius: 0.24, height: 1.04, color: 0x1e293b, x: -0.5, y: 0.27, z: 0, rx: Math.PI / 2, parent: parts.cartGroup });
    lab.addCylinder({ radius: 0.24, height: 1.04, color: 0x1e293b, x: 0.5, y: 0.27, z: 0, rx: Math.PI / 2, parent: parts.cartGroup });
    // Динамометр на передней части тележки
    lab.addBox({ width: 0.6, height: 0.55, depth: 0.42, color: 0xf8fafc, x: 1.12, y: 0.8, z: 0, parent: parts.cartGroup, metalness: 0.15, roughness: 0.4 });
    lab.addBox({ width: 0.2, height: 0.12, depth: 0.2, color: 0xf59e0b, x: 1.46, y: 0.8, z: 0, parent: parts.cartGroup });
    for (var i = 0; i < 4; i++) {
      lab.addBox({ width: 0.04, height: 0.05, depth: 0.44, color: 0xef4444, x: 0.98 + i * 0.1, y: 0.94, z: 0, parent: parts.cartGroup });
    }
    // Стрелка силы
    parts.arrow = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444 });
    lab.addLabel('Динамометр', { x: 1.12, y: 1.55, z: 0, height: 0.23, parent: parts.cartGroup });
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
    var dx = x1 - x0, dir = dx >= 0 ? 1 : -1, len = Math.abs(dx), hx = Math.min(0.26, len);
    var pts = [
      new lab.THREE.Vector3(x0, y, 0), new lab.THREE.Vector3(x1, y, 0),
      new lab.THREE.Vector3(x1, y, 0), new lab.THREE.Vector3(x1 - dir * hx, y + 0.14, 0),
      new lab.THREE.Vector3(x1, y, 0), new lab.THREE.Vector3(x1 - dir * hx, y - 0.14, 0)
    ];
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var a = accel();
    var len = P.clamp(state.F * 0.11, 0.08, 2.4);
    if (a <= 0) {
      parts.cartGroup.position.x = START_X;
      setArrow(parts.arrow, START_X + 1.6, 1.25, START_X + 1.6 + len);
      return;
    }
    var aVis = 0.28 + a * 0.055;
    var tCycle = Math.sqrt(16 / aVis);
    var tau = state.animT % tCycle;
    var x = START_X + 0.5 * aVis * tau * tau;
    parts.cartGroup.position.x = x;
    setArrow(parts.arrow, x + 1.6, 1.25, x + 1.6 + len);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'F = ' + fmt(state.F, 0) + ' Н; m = ' + fmt(state.m, 1) + ' кг; a = ' + fmt(accel(), 2) + ' м/с²', 0, 2.75, 0, 0.32);
    animate();
  }

  function drawF(ctx, w, h, c) {
    var yMax = Math.max(2, Math.ceil((20 / state.m) * 1.12 / 2) * 2);
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 20, xStep: 5, yMin: 0, yMax: yMax, xLabel: 'сила F, Н', yLabel: 'a, м/с²' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 20, 20 / state.m, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.F), g.yOf(accel()), 'F = ' + fmt(state.F, 0) + ' Н; a = ' + fmt(accel(), 2) + ' м/с²', c.accent);
    P.formula(ctx, g, 'a = F / m  (m = ' + fmt(state.m, 1) + ' кг)', c.accent);
  }

  function drawInv(ctx, w, h, c) {
    var yMax = Math.max(2, Math.ceil((state.F * 2) * 1.12 / 4) * 4);
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 2, xStep: 0.5, yMin: 0, yMax: yMax, xLabel: 'обратная масса 1/m, кг⁻¹', yLabel: 'a, м/с²', xFmt: function (v) { return fmt(v, 1); } });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 2, state.F * 2, '#10b981', 2.5);
    P.point(ctx, g, g.xOf(1 / state.m), g.yOf(accel()), '1/m = ' + fmt(1 / state.m, 2) + ' кг⁻¹; a = ' + fmt(accel(), 2) + ' м/с²', '#10b981');
    P.formula(ctx, g, 'a = F · (1/m)  (F = ' + fmt(state.F, 0) + ' Н)', '#10b981');
  }

  P.init(function () {
    graphF = P.makeGraph('graphF', drawF);
    graphInv = P.makeGraph('graphInvM', drawInv);
    buildScene();
    P.range('forceRange', function (v) { state.F = v; update(); });
    P.range('massRange', function (v) { state.m = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
