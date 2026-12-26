/* Физика 9 — §13–14 s = v₀t + at²/2; окружность: v = ωR, aц = v²/R. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var TMAX = 10, state = { mode: 'line', v0: 2, a: 2, t: 3, running: true, animT: 0 };
  var lab = null, parts = { lineGroup: null, circleGroup: null, ballLine: null, ballCircle: null, ring: null, velArrow: null, accArrow: null, label: {} };
  var graph = null, CYCLE = 6;

  function isCircle() { return state.mode === 'circle'; }
  function radius() { return state.a; }
  function omega() { return state.v0 / state.a; }
  function centripetal() { return state.v0 * state.v0 / state.a; }
  function lineS(t) { return state.v0 * t + state.a * t * t / 2; }
  function lineV(t) { return state.v0 + state.a * t; }

  function updateLabelsAndMode() {
    var circle = isCircle();
    $('v0Label').textContent = circle ? 'Скорость v' : 'Начальная скорость v₀';
    $('v0Out').textContent = fmt(state.v0, 1) + ' м/с';
    $('aLabel').textContent = circle ? 'Радиус R' : 'Ускорение a';
    $('aOut').textContent = fmt(state.a, 1) + (circle ? ' м' : ' м/с²');
    $('tOut').textContent = fmt(state.t, 1) + ' с';
    $('graphTitle').textContent = circle ? 'График: угловая скорость ω и линейная скорость v' : 'График: путь s(t) — парабола';
    $('graphNote').textContent = circle
      ? 'При равномерном движении по окружности линейная скорость v и угловая скорость ω постоянны. Справа показаны их значения; ускорение направлено к центру.'
      : 'При равноускоренном движении s(t) — ветвь параболы. Чем больше ускорение, тем круче график.';
  }

  function update() {
    updateLabelsAndMode();
    if (isCircle()) {
      var w = omega(), ac = centripetal();
      $('l1').textContent = 'Угловая скорость: ω = v / R';
      $('f1').textContent = 'ω = ' + fmt(state.v0, 1) + ' / ' + fmt(state.a, 1) + ' = ' + fmt(w, 2) + ' рад/с';
      $('l2').textContent = 'Линейная скорость: v = ω·R';
      $('f2').textContent = 'v = ' + fmt(w, 2) + ' · ' + fmt(state.a, 1) + ' = ' + fmt(state.v0, 1) + ' м/с';
      $('l3').textContent = 'Центростремительное ускорение: aц = v² / R';
      $('f3').textContent = 'aц = ' + fmt(state.v0, 1) + '² / ' + fmt(state.a, 1) + ' = ' + fmt(ac, 2) + ' м/с²';
      $('l4').textContent = 'Период обращения: T = 2πR / v';
      $('f4').textContent = 'T = 2·3,14·' + fmt(state.a, 1) + ' / ' + fmt(state.v0, 1) + ' ≈ ' + fmt(2 * Math.PI * state.a / state.v0, 2) + ' с';
    } else {
      var s = lineS(state.t), v = lineV(state.t);
      $('l1').textContent = 'Путь: s = v₀t + a·t²/2';
      $('f1').textContent = 's = ' + fmt(state.v0, 1) + '·' + fmt(state.t, 1) + ' + ' + fmt(state.a, 1) + '·' + fmt(state.t, 1) + '²/2 = ' + fmt(s, 2) + ' м';
      $('l2').textContent = 'Скорость в момент t: v = v₀ + a·t';
      $('f2').textContent = 'v = ' + fmt(state.v0, 1) + ' + ' + fmt(state.a, 1) + ' · ' + fmt(state.t, 1) + ' = ' + fmt(v, 2) + ' м/с';
      $('l3').textContent = 'Ускорение';
      $('f3').textContent = 'a = ' + fmt(state.a, 1) + ' м/с²';
      $('l4').textContent = 'Проверка: s = (v₀ + v)·t / 2';
      $('f4').textContent = '(' + fmt(state.v0, 1) + ' + ' + fmt(v, 2) + ') · ' + fmt(state.t, 1) + ' / 2 = ' + fmt((state.v0 + v) * state.t / 2, 2) + ' м';
    }
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.42, phi: 1.14, target: [0, 2.3, 0], fov: 45 });
    if (!lab) return;
    var THREE = lab.THREE;
    // Прямолинейное движение: наклонная плоскость
    parts.lineGroup = new THREE.Group();
    lab.scene.add(parts.lineGroup);
    var ang = Math.atan2(4.4, 8.6);
    lab.addBox({ width: 9.9, height: 0.18, depth: 2.1, color: 0x94a3b8, x: 0, y: 2.8, z: 0, rz: -ang, parent: parts.lineGroup, metalness: 0.25, roughness: 0.55 });
    lab.addBox({ width: 0.35, height: 0.65, depth: 1.9, color: 0x64748b, x: 3.9, y: 0.33, z: 0, parent: parts.lineGroup });
    lab.addBox({ width: 0.35, height: 5.0, depth: 1.9, color: 0x64748b, x: -4.3, y: 2.5, z: 0, parent: parts.lineGroup });
    lab.addLabel('Старт', { x: -4.2, y: 6.1, z: 0, height: 0.25, parent: parts.lineGroup });
    parts.ballLine = lab.addSphere({ radius: 0.32, color: 0xef4444, x: -4.2, y: 5.3, z: 0, parent: parts.lineGroup, roughness: 0.35, metalness: 0.15 });
    // Движение по окружности
    parts.circleGroup = new THREE.Group();
    lab.scene.add(parts.circleGroup);
    parts.ring = lab.addTorus({ radius: 2, tube: 0.04, color: 0x64748b, x: 0, y: 0.35, z: 0, rx: Math.PI / 2, parent: parts.circleGroup });
    parts.ballCircle = lab.addSphere({ radius: 0.34, color: 0x4f46e5, x: 2, y: 0.62, z: 0, parent: parts.circleGroup, roughness: 0.35 });
    parts.velArrow = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x10b981, parent: parts.circleGroup });
    parts.accArrow = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444, parent: parts.circleGroup });
    lab.addLabel('v — по касательной', { x: 0, y: 3.7, z: 1.7, height: 0.24, parent: parts.circleGroup });
    lab.addLabel('aц — к центру', { x: 0, y: 3.3, z: -1.7, height: 0.24, parent: parts.circleGroup });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      if (!isCircle() && state.animT >= CYCLE) state.animT = 0;
      P.animTime(isCircle() ? state.animT % 10 : state.animT);
      animate();
    });
  }

  function setArrow(line, x0, y0, x1, y1, z) {
    if (!line) return;
    var dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len, hx = 0.24;
    var pts = [
      new lab.THREE.Vector3(x0, y0, z), new lab.THREE.Vector3(x1, y1, z),
      new lab.THREE.Vector3(x1, y1, z), new lab.THREE.Vector3(x1 - ux * hx - uy * 0.12, y1 - uy * hx + ux * 0.12, z),
      new lab.THREE.Vector3(x1, y1, z), new lab.THREE.Vector3(x1 - ux * hx + uy * 0.12, y1 - uy * hx - ux * 0.12, z)
    ];
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    if (!isCircle()) {
      var sEnd = lineS(CYCLE);
      var q = sEnd > 0 ? P.clamp(lineS(state.animT) / sEnd, 0, 1) : 0;
      parts.ballLine.position.x = -4.2 + 8.4 * q;
      parts.ballLine.position.y = 5.28 - 4.36 * q;
      parts.ballLine.rotation.z = -q * 14;
      return;
    }
    var R = radius(), rScene = 1.0 + R * 0.45;
    parts.ring.scale.setScalar(rScene / 2);
    var wVis = P.clamp(0.35 + omega() * 0.16, 0.35, 4.5);
    var phi = state.animT * wVis;
    var bx = rScene * Math.cos(phi), bz = rScene * Math.sin(phi), by = 0.68;
    parts.ballCircle.position.set(bx, by, bz);
    parts.ballCircle.rotation.y = -phi;
    // Касательная и радиус к центру
    var dvx = -Math.sin(phi), dvz = Math.cos(phi);
    var vLen = P.clamp(state.v0 * 0.09, 0.35, 1.9);
    setArrow(parts.velArrow, bx, by + 0.15, bx + dvx * vLen, by + 0.15, bz + dvz * vLen);
    var aLen = P.clamp(centripetal() * 0.035, 0.3, 1.9);
    var rr = Math.sqrt(bx * bx + bz * bz) || 1;
    setArrow(parts.accArrow, bx, by - 0.15, bx - (bx / rr) * aLen, by - 0.15, bz - (bz / rr) * aLen);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var circle = isCircle();
    parts.lineGroup.visible = !circle;
    parts.circleGroup.visible = circle;
    if (circle) {
      lab.setTarget(0, 1.4, 0);
      P.setLabel(lab, parts.label, 'v = ' + fmt(state.v0, 1) + ' м/с; R = ' + fmt(state.a, 1) + ' м; aц = ' + fmt(centripetal(), 2) + ' м/с²; ω = ' + fmt(omega(), 2) + ' рад/с', 0, 4.3, 0, 0.3);
    } else {
      lab.setTarget(0, 2.3, 0);
      P.setLabel(lab, parts.label, 's(' + fmt(state.t, 1) + ' с) = ' + fmt(lineS(state.t), 2) + ' м; v(' + fmt(state.t, 1) + ' с) = ' + fmt(lineV(state.t), 2) + ' м/с', 0, 6.2, 0, 0.3);
    }
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    if (isCircle()) {
      var v = state.v0, om = omega();
      var yMax = Math.max(1, Math.ceil(Math.max(v, om) * 1.25));
      var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: TMAX, xStep: 2, yMin: 0, yMax: yMax, xLabel: 'время t, с', yLabel: 'v, м/с;  ω, рад/с' });
      if (g.plotW <= 10 || g.plotH <= 10) return;
      P.seg(ctx, g, 0, v, TMAX, v, '#10b981', 2.5);
      P.seg(ctx, g, 0, om, TMAX, om, '#f59e0b', 2.5);
      ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#10b981'; ctx.fillText('v = ' + fmt(v, 1) + ' м/с', g.xOf(0.2), g.yOf(v) - 5);
      ctx.fillStyle = '#f59e0b'; ctx.fillText('ω = ' + fmt(om, 2) + ' рад/с', g.xOf(0.2), g.yOf(om) - 5);
      P.formula(ctx, g, 'v = ω·R;  aц = v²/R', c.accent);
      return;
    }
    var sEnd = lineS(TMAX);
    var yMax2 = Math.max(5, Math.ceil(sEnd * 1.1 / 5) * 5);
    var g2 = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: TMAX, xStep: 2, yMin: 0, yMax: yMax2, xLabel: 'время t, с', yLabel: 's, м' });
    if (g2.plotW <= 10 || g2.plotH <= 10) return;
    P.curve(ctx, g2, 0, TMAX, lineS, c.accent, 2.5, 100);
    P.point(ctx, g2, g2.xOf(state.t), g2.yOf(lineS(state.t)), 's = ' + fmt(lineS(state.t), 2) + ' м', c.accent);
    P.formula(ctx, g2, 's = v₀t + a·t²/2', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.chosen('modeSelect', function (v) {
      state.mode = v; state.animT = 0;
      if (isCircle()) {
        $('aRange').min = '0.5'; $('aRange').max = '5'; $('aRange').step = '0.1';
        if (state.a < 0.5) state.a = 2;
        $('aRange').value = state.a;
        $('v0Range').min = '0.5'; $('v0Range').max = '20'; $('v0Range').step = '0.5';
        if (state.v0 < 0.5) { state.v0 = 2; $('v0Range').value = 2; }
      } else {
        $('aRange').min = '0'; $('aRange').max = '5'; $('aRange').step = '0.2';
        $('v0Range').min = '0'; $('v0Range').max = '20'; $('v0Range').step = '0.5';
        $('aRange').value = state.a; $('v0Range').value = state.v0;
      }
      update();
    });
    P.range('v0Range', function (v) { state.v0 = v; state.animT = 0; update(); });
    P.range('aRange', function (v) { state.a = v; state.animT = 0; update(); });
    P.range('tRange', function (v) { state.t = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
