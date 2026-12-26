/* Физика 9 — §28 Наклонная плоскость. F = mg sin α; КПД = Aпол/Aзатр. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var G = 10, L = 2, CYCLE = 4, state = { angle: 30, m: 5, mu: 0.1, running: true, animT: 0 };
  var lab = null, parts = { ramp: null, block: null, support: null, forceArrow: null, label: {}, labelAngle: {} };
  var graphF = null, graphKpd = null, RAMP_LEN = 7, PIVOT = [-3.7, 0.24, 0];

  function rad(deg) { return deg * Math.PI / 180; }
  function idealForce(deg) { return state.m * G * Math.sin(rad(deg == null ? state.angle : deg)); }
  function actualForce(deg) {
    var a = rad(deg == null ? state.angle : deg);
    return state.m * G * (Math.sin(a) + state.mu * Math.cos(a));
  }
  function height() { return L * Math.sin(rad(state.angle)); }
  function useful() { return state.m * G * height(); }
  function spent() { return actualForce() * L; }
  function kpd(deg) {
    var a = rad(deg == null ? state.angle : deg);
    var s = Math.sin(a), c = Math.cos(a);
    var den = s + state.mu * c;
    return den > 0 ? (s / den) * 100 : 0;
  }

  function update() {
    var o = $('angleOut'); if (o) o.textContent = fmt(state.angle, 0) + '°';
    o = $('massOut'); if (o) o.textContent = fmt(state.m, 1) + ' кг';
    o = $('muOut'); if (o) o.textContent = fmt(state.mu, 2);
    $('f1').textContent = 'F₀ = ' + fmt(state.m, 1) + ' · 10 · sin ' + fmt(state.angle, 0) + '° = ' + fmt(idealForce(), 2) + ' Н';
    $('f2').textContent = 'F = ' + fmt(state.m, 1) + ' · 10 · (sin ' + fmt(state.angle, 0) + '° + ' + fmt(state.mu, 2) + '·cos ' + fmt(state.angle, 0) + '°) = ' + fmt(actualForce(), 2) + ' Н';
    $('f3').textContent = 'Aпол = ' + fmt(useful(), 2) + ' Дж; Aзатр = ' + fmt(spent(), 2) + ' Дж';
    $('f4').textContent = fmt(useful(), 2) + ' / ' + fmt(spent(), 2) + ' · 100% = ' + fmt(kpd(), 1) + '%';
    state.animT = 0;
    updateScene();
    if (graphF) graphF.redraw();
    if (graphKpd) graphKpd.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 14, theta: 0.4, phi: 1.13, target: [0, 2.3, 0], fov: 45 });
    if (!lab) return;
    var THREE = lab.THREE;
    lab.addBox({ width: 6.4, height: 0.2, depth: 2.4, color: 0x475569, x: -0.6, y: 0.1, z: 0, metalness: 0.25 });
    // Наклонная плоскость (группа вращается вокруг нижнего края)
    parts.ramp = new THREE.Group();
    parts.ramp.position.set(PIVOT[0], PIVOT[1], PIVOT[2]);
    lab.scene.add(parts.ramp);
    lab.addBox({ width: RAMP_LEN, height: 0.18, depth: 2.1, color: 0x94a3b8, x: RAMP_LEN / 2, y: 0, z: 0, parent: parts.ramp, metalness: 0.25, roughness: 0.55 });
    lab.addBox({ width: RAMP_LEN, height: 0.06, depth: 0.12, color: 0xf59e0b, x: RAMP_LEN / 2, y: 0.12, z: 1.02, parent: parts.ramp });
    lab.addBox({ width: RAMP_LEN, height: 0.06, depth: 0.12, color: 0xf59e0b, x: RAMP_LEN / 2, y: 0.12, z: -1.02, parent: parts.ramp });
    parts.block = lab.addBox({ width: 0.95, height: 0.72, depth: 0.95, color: 0x4f46e5, x: 1, y: 0.45, z: 0, parent: parts.ramp, metalness: 0.15, roughness: 0.45 });
    lab.addLabel('Груз', { x: 0, y: 0.55, z: 0, height: 0.22, parent: parts.block });
    // Стрелка силы тяги вдоль плоскости
    parts.forceArrow = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444, parent: parts.ramp });
    // Опора под верхней частью плоскости
    parts.support = lab.addBox({ width: 0.34, height: 1, depth: 1.7, color: 0x64748b, x: 0, y: 0.5, z: 0, metalness: 0.25 });
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT % CYCLE);
      animate();
    });
  }

  function setForceArrow(len) {
    if (!parts.forceArrow) return;
    var x0 = 1.1, x1 = x0 + len, y = 0.85;
    var hx = Math.min(0.25, len);
    var pts = [
      new lab.THREE.Vector3(x0, y, 0), new lab.THREE.Vector3(x1, y, 0),
      new lab.THREE.Vector3(x1, y, 0), new lab.THREE.Vector3(x1 - hx, y + 0.13, 0),
      new lab.THREE.Vector3(x1, y, 0), new lab.THREE.Vector3(x1 - hx, y - 0.13, 0)
    ];
    parts.forceArrow.geometry.dispose();
    parts.forceArrow.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts);
  }

  function applyAngle() {
    var a = rad(state.angle);
    parts.ramp.rotation.z = a;
    var sx = PIVOT[0] + 5.4 * Math.cos(a);
    var h = 5.4 * Math.sin(a);
    parts.support.position.x = sx;
    parts.support.scale.y = Math.max(0.1, h + 0.12);
    parts.support.position.y = (h + 0.12) / 2;
  }

  function animate() {
    if (!lab || !parts.ready) return;
    applyAngle();
    var tau = state.animT % CYCLE;
    var frac = tau / CYCLE;
    // Движение с остановкой вверху и плавным возвратом вниз
    var q = frac < 0.78 ? frac / 0.78 : 1 - (frac - 0.78) / 0.22;
    parts.block.position.x = 0.85 + q * (RAMP_LEN - 2.2);
    parts.block.position.y = 0.09 + 0.36;
    setForceArrow(P.clamp(actualForce() * 0.011, 0.3, 2.2));
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'α = ' + fmt(state.angle, 0) + '°; m = ' + fmt(state.m, 1) + ' кг; μ = ' + fmt(state.mu, 2) + '; F = ' + fmt(actualForce(), 2) + ' Н; КПД = ' + fmt(kpd(), 1) + '%', 0, 7.0, 0, 0.32);
    P.setLabel(lab, parts.labelAngle, 'α', PIVOT[0] + 0.85, PIVOT[1] + 0.28, 0.9, 0.24);
    animate();
  }

  function drawF(ctx, w, h, c) {
    var yMax = Math.max(10, Math.ceil((state.m * G * (1 + state.mu)) * 1.12 / 10) * 10);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 5, xMax: 60, xStep: 11, yMin: 0, yMax: yMax,
      xLabel: 'угол α, °', yLabel: 'F, Н',
      xFmt: function (v) { return fmt(v, 0) + '°'; }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.curve(ctx, g, 5, 60, actualForce, c.accent, 2.5, 100);
    P.point(ctx, g, g.xOf(state.angle), g.yOf(actualForce()), 'α = ' + fmt(state.angle, 0) + '°; F = ' + fmt(actualForce(), 2) + ' Н', c.accent);
    P.formula(ctx, g, 'F = mg(sin α + μ·cos α)', c.accent);
  }

  function drawKpd(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 5, xMax: 60, xStep: 11, yMin: 0, yMax: 100,
      xLabel: 'угол α, °', yLabel: 'КПД, %',
      xFmt: function (v) { return fmt(v, 0) + '°'; }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.curve(ctx, g, 5, 60, kpd, '#10b981', 2.5, 100);
    P.point(ctx, g, g.xOf(state.angle), g.yOf(kpd()), 'α = ' + fmt(state.angle, 0) + '°; КПД = ' + fmt(kpd(), 1) + '%', '#10b981');
    P.formula(ctx, g, 'КПД = Aпол / Aзатр · 100%', '#10b981');
  }

  P.init(function () {
    graphF = P.makeGraph('graphF', drawF);
    graphKpd = P.makeGraph('graphKpd', drawKpd);
    buildScene();
    P.range('angleRange', function (v) { state.angle = v; update(); });
    P.range('massRange', function (v) { state.m = v; update(); });
    P.range('muRange', function (v) { state.mu = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
