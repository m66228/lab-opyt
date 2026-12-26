/* Физика 9 — §27 Простые механизмы: рычаг и блоки. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { P: 60, l1: 1.5, l2: 3, mech: 'lever', running: true, animT: 0, oscT: 0 };
  var lab = null, parts = {
    leverGroup: null, pulleySupport: null, fixedGroup: null, movableGroup: null,
    beamGroup: null, armL: null, armR: null, effortL: null, loadR: null, stringL: null, stringR: null, arrowL: null, arrowR: null,
    fixedWheel: null, movableWheel: null,
    label: {}, labelF1: {}, labelP: {}, labelArmL: {}, labelArmR: {}, labelFixedF: {}, labelFixedP: {}, labelMovF: {}, labelMovP: {}
  };
  var graph = null, PIVOT_Y = 2.7, ARM_SCALE = 0.55, WHEEL_Y = 3.6;

  function effort() {
    if (state.mech === 'fixed') return state.P;
    if (state.mech === 'movable') return state.P / 2;
    return state.P * state.l2 / state.l1;
  }
  function ratio() { return state.l2 / state.l1; }
  function leverTilt() {
    if (!state.running) return 0;
    return 0.09 * Math.exp(-2.2 * state.oscT) * Math.cos(6 * state.oscT);
  }

  function update() {
    var o = $('loadOut'); if (o) o.textContent = fmt(state.P, 0) + ' Н';
    o = $('l1Out'); if (o) o.textContent = fmt(state.l1, 1) + ' м';
    o = $('l2Out'); if (o) o.textContent = fmt(state.l2, 1) + ' м';
    var F = effort();
    if (state.mech === 'lever') {
      $('l1').textContent = 'Условие равновесия рычага: F₁·l₁ = P·l₂';
      $('f1').textContent = 'F₁ · ' + fmt(state.l1, 1) + ' = ' + fmt(state.P, 0) + ' · ' + fmt(state.l2, 1);
      $('l2').textContent = 'Приложенная сила: F₁ = P·l₂ / l₁';
      $('f2').textContent = 'F₁ = ' + fmt(state.P, 0) + ' · ' + fmt(state.l2, 1) + ' / ' + fmt(state.l1, 1) + ' = ' + fmt(F, 1) + ' Н';
      $('l3').textContent = 'Выигрыш в силе: P / F₁';
      $('f3').textContent = fmt(state.P, 0) + ' / ' + fmt(F, 1) + ' = ' + fmt(state.P / F, 2) + ' раза';
      $('l4').textContent = 'Проверка: F₁·l₁ = P·l₂';
      $('f4').textContent = fmt(F, 1) + ' · ' + fmt(state.l1, 1) + ' = ' + fmt(F * state.l1, 1) + ' Н·м = ' + fmt(state.P * state.l2, 1) + ' Н·м';
    } else if (state.mech === 'fixed') {
      $('l1').textContent = 'Неподвижный блок: сила равна весу груза';
      $('f1').textContent = 'F₁ = P = ' + fmt(state.P, 0) + ' Н';
      $('l2').textContent = 'Выигрыш в силе: P / F₁';
      $('f2').textContent = fmt(state.P, 0) + ' / ' + fmt(state.P, 0) + ' = 1 — выигрыша нет';
      $('l3').textContent = 'Что даёт неподвижный блок';
      $('f3').textContent = 'меняет направление силы';
      $('l4').textContent = 'Работа при подъёме';
      $('f4').textContent = 'A = P·h; выигрыша в работе нет';
    } else {
      $('l1').textContent = 'Подвижный блок: сила в 2 раза меньше веса';
      $('f1').textContent = 'F₁ = P / 2 = ' + fmt(state.P, 0) + ' / 2 = ' + fmt(F, 1) + ' Н';
      $('l2').textContent = 'Выигрыш в силе: P / F₁';
      $('f2').textContent = fmt(state.P, 0) + ' / ' + fmt(F, 1) + ' = 2 раза';
      $('l3').textContent = 'Проверка: F₁·2 = P';
      $('f3').textContent = fmt(F, 1) + ' · 2 = ' + fmt(state.P, 0) + ' Н';
      $('l4').textContent = 'Выигрыш в работе';
      $('f4').textContent = 'отсутствует: путь верёвки в 2 раза больше';
    }
    state.oscT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13.5, theta: 0.38, phi: 1.13, target: [0, 2.2, 0], fov: 45 });
    if (!lab) return;
    var THREE = lab.THREE;
    // --- Рычаг ---
    parts.leverGroup = new THREE.Group();
    lab.scene.add(parts.leverGroup);
    lab.addBox({ width: 2.8, height: 0.2, depth: 1.6, color: 0x475569, x: 0, y: 0.1, z: 0, parent: parts.leverGroup, metalness: 0.25 });
    lab.addBox({ width: 0.32, height: 2.5, depth: 0.42, color: 0x64748b, x: 0, y: 1.35, z: 0, parent: parts.leverGroup, metalness: 0.25 });
    lab.addCone({ radius: 0.26, height: 0.42, color: 0xf59e0b, x: 0, y: 2.72, z: 0, parent: parts.leverGroup });
    parts.beamGroup = new THREE.Group();
    parts.beamGroup.position.set(0, PIVOT_Y, 0);
    parts.leverGroup.add(parts.beamGroup);
    parts.armL = lab.addBox({ width: 1, height: 0.17, depth: 0.34, color: 0x3b82f6, x: -0.5, y: 0, z: 0, parent: parts.beamGroup, metalness: 0.25, roughness: 0.4 });
    parts.armR = lab.addBox({ width: 1, height: 0.17, depth: 0.34, color: 0xf59e0b, x: 0.5, y: 0, z: 0, parent: parts.beamGroup, metalness: 0.25, roughness: 0.4 });
    lab.addCylinder({ radius: 0.22, height: 0.5, color: 0xf59e0b, x: 0, y: 0, z: 0, rx: Math.PI / 2, parent: parts.beamGroup, metalness: 0.3 });
    parts.effortL = lab.addBox({ width: 1, height: 1, depth: 1, color: 0x3b82f6, x: -1, y: 1, z: 0, parent: parts.leverGroup, metalness: 0.15, roughness: 0.45 });
    parts.loadR = lab.addBox({ width: 1, height: 1, depth: 1, color: 0xf59e0b, x: 1, y: 1, z: 0, parent: parts.leverGroup, metalness: 0.15, roughness: 0.45 });
    parts.stringL = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x475569, parent: parts.leverGroup });
    parts.stringR = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x475569, parent: parts.leverGroup });
    parts.arrowL = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444, parent: parts.leverGroup });
    parts.arrowR = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444, parent: parts.leverGroup });
    // --- Опоры блоков ---
    parts.pulleySupport = new THREE.Group();
    lab.scene.add(parts.pulleySupport);
    lab.addBox({ width: 4.8, height: 0.2, depth: 0.9, color: 0x64748b, x: 0, y: 4.6, z: 0, parent: parts.pulleySupport, metalness: 0.25 });
    lab.addBox({ width: 0.22, height: 4.5, depth: 0.36, color: 0x64748b, x: -1.95, y: 2.3, z: 0, parent: parts.pulleySupport, metalness: 0.25 });
    lab.addBox({ width: 4.8, height: 0.2, depth: 1.8, color: 0x475569, x: 0, y: 0.1, z: 0, parent: parts.pulleySupport, metalness: 0.25 });
    // --- Неподвижный блок ---
    parts.fixedGroup = new THREE.Group();
    lab.scene.add(parts.fixedGroup);
    parts.fixedWheel = lab.addTorus({ radius: 0.55, tube: 0.09, color: 0xf59e0b, x: 0, y: WHEEL_Y, z: 0, parent: parts.fixedGroup, metalness: 0.3, roughness: 0.4 });
    lab.addBox({ width: 0.55, height: 0.07, depth: 0.16, color: 0x334155, x: 0.22, y: 0, z: 0, parent: parts.fixedWheel });
    lab.addCylinder({ radius: 0.16, height: 0.5, color: 0x334155, x: 0, y: WHEEL_Y, z: 0, rx: Math.PI / 2, parent: parts.fixedGroup });
    lab.addBox({ width: 0.16, height: 0.85, depth: 0.25, color: 0x64748b, x: 0, y: 4.05, z: 0, parent: parts.fixedGroup });
    var ropeFixed = [[-0.55, 1.92, 0], [-0.55, WHEEL_Y, 0]];
    for (var i = 0; i <= 16; i++) {
      var th = Math.PI - (Math.PI * i / 16);
      ropeFixed.push([0.55 * Math.cos(th), WHEEL_Y + 0.55 * Math.sin(th), 0]);
    }
    ropeFixed.push([0.55, WHEEL_Y, 0], [0.55, 2.25, 0]);
    lab.addLine(ropeFixed, { color: 0x334155, parent: parts.fixedGroup });
    lab.addBox({ width: 0.95, height: 0.85, depth: 0.85, color: 0xf59e0b, x: -0.55, y: 1.5, z: 0, parent: parts.fixedGroup, metalness: 0.15, roughness: 0.45 });
    // --- Подвижный блок ---
    parts.movableGroup = new THREE.Group();
    lab.scene.add(parts.movableGroup);
    parts.movableWheel = lab.addTorus({ radius: 0.5, tube: 0.085, color: 0xf59e0b, x: 0, y: 2.55, z: 0, parent: parts.movableGroup, metalness: 0.3, roughness: 0.4 });
    lab.addBox({ width: 0.5, height: 0.07, depth: 0.16, color: 0x334155, x: 0.2, y: 0, z: 0, parent: parts.movableWheel });
    lab.addCylinder({ radius: 0.15, height: 0.46, color: 0x334155, x: 0, y: 2.55, z: 0, rx: Math.PI / 2, parent: parts.movableGroup });
    var ropeMov = [[-0.5, 4.48, 0], [-0.5, 2.55, 0]];
    for (var j = 0; j <= 16; j++) {
      var th2 = Math.PI + Math.PI * j / 16;
      ropeMov.push([0.5 * Math.cos(th2), 2.55 + 0.5 * Math.sin(th2), 0]);
    }
    ropeMov.push([0.5, 2.55, 0], [0.5, 4.48, 0]);
    lab.addLine(ropeMov, { color: 0x334155, parent: parts.movableGroup });
    lab.addLine([[0, 2.05, 0], [0, 1.55, 0]], { color: 0x475569, parent: parts.movableGroup });
    lab.addBox({ width: 1, height: 0.9, depth: 0.9, color: 0xf59e0b, x: 0, y: 1.1, z: 0, parent: parts.movableGroup, metalness: 0.15, roughness: 0.45 });
    lab.addCylinder({ radius: 0.1, height: 0.18, color: 0x334155, x: -0.5, y: 4.39, z: 0, rx: Math.PI / 2, parent: parts.movableGroup });
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      if (state.mech === 'lever') state.oscT += dt;
      P.animTime(state.animT);
      animate();
    });
  }

  function setLinePts(line, pts) {
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
  }
  function setArrowDown(line, x0, y0, len) {
    var hx = Math.min(0.24, len);
    setLinePts(line, [[x0, y0, 0], [x0, y0 - len, 0], [x0, y0 - len, 0], [x0 - 0.13, y0 - len + hx, 0], [x0, y0 - len, 0], [x0 + 0.13, y0 - len + hx, 0]]);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    if (state.mech === 'lever') {
      var tilt = leverTilt();
      var L1 = state.l1 * ARM_SCALE, L2 = state.l2 * ARM_SCALE;
      parts.armL.scale.x = L1; parts.armL.position.x = -L1 / 2;
      parts.armR.scale.x = L2; parts.armR.position.x = L2 / 2;
      parts.beamGroup.rotation.z = tilt;
      var endLX = -L1 * Math.cos(tilt), endLY = PIVOT_Y + L1 * Math.sin(tilt);
      var endRX = L2 * Math.cos(tilt), endRY = PIVOT_Y - L2 * Math.sin(tilt);
      var F = effort();
      var sL = 0.36 + Math.min(F, 200) * 0.0019;
      var sR = 0.36 + Math.min(state.P, 200) * 0.0019;
      var wLY = endLY - 0.72 - sL / 2, wRY = endRY - 0.72 - sR / 2;
      parts.effortL.scale.set(sL, sL, sL); parts.effortL.position.set(endLX, wLY, 0);
      parts.loadR.scale.set(sR, sR, sR); parts.loadR.position.set(endRX, wRY, 0);
      setLinePts(parts.stringL, [[endLX, endLY, 0], [endLX, wLY + sL / 2, 0]]);
      setLinePts(parts.stringR, [[endRX, endRY, 0], [endRX, wRY + sR / 2, 0]]);
      setArrowDown(parts.arrowL, endLX, wLY - sL / 2, P.clamp(0.28 + F * 0.004, 0.28, 0.95));
      setArrowDown(parts.arrowR, endRX, wRY - sR / 2, P.clamp(0.28 + state.P * 0.004, 0.28, 0.95));
      P.setLabel(lab, parts.labelF1, 'F₁ = ' + fmt(F, 1) + ' Н', endLX, wLY + sL / 2 + 0.36, 0, 0.23);
      P.setLabel(lab, parts.labelP, 'P = ' + fmt(state.P, 0) + ' Н', endRX, wRY + sR / 2 + 0.36, 0, 0.23);
      P.setLabel(lab, parts.labelArmL, 'l₁ = ' + fmt(state.l1, 1) + ' м', endLX / 2, PIVOT_Y + 0.38, 0, 0.22);
      P.setLabel(lab, parts.labelArmR, 'l₂ = ' + fmt(state.l2, 1) + ' м', endRX / 2, PIVOT_Y + 0.38, 0, 0.22);
    } else if (state.mech === 'fixed') {
      parts.fixedWheel.rotation.z = -state.animT * 1.2;
      P.setLabel(lab, parts.labelFixedF, 'F₁ = ' + fmt(effort(), 1) + ' Н', 1.05, 2.9, 0, 0.25);
      P.setLabel(lab, parts.labelFixedP, 'P = ' + fmt(state.P, 0) + ' Н', -0.55, 1.0, 0, 0.25);
    } else {
      parts.movableWheel.rotation.z = state.animT * 1.2;
      P.setLabel(lab, parts.labelMovF, 'F₁ = ' + fmt(effort(), 1) + ' Н', 1.05, 4.0, 0, 0.25);
      P.setLabel(lab, parts.labelMovP, 'P = ' + fmt(state.P, 0) + ' Н', 0, 0.55, 0, 0.25);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var m = state.mech;
    parts.leverGroup.visible = m === 'lever';
    parts.pulleySupport.visible = m !== 'lever';
    parts.fixedGroup.visible = m === 'fixed';
    parts.movableGroup.visible = m === 'movable';
    var txt = m === 'lever'
      ? 'Рычаг: F₁·l₁ = P·l₂;  F₁ = ' + fmt(effort(), 1) + ' Н;  выигрыш ' + fmt(state.P / effort(), 2) + ' раза'
      : (m === 'fixed' ? 'Неподвижный блок: F₁ = P = ' + fmt(state.P, 0) + ' Н; выигрыша в силе нет' : 'Подвижный блок: F₁ = P/2 = ' + fmt(effort(), 1) + ' Н; выигрыш в силе в 2 раза');
    P.setLabel(lab, parts.label, txt, 0, 5.45, 0, 0.3);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var Pw = state.P, r = ratio();
    var isLever = state.mech === 'lever';
    var yMax = isLever ? Math.max(10, Math.ceil((Pw * 6) * 1.1 / 50) * 50) : Math.max(10, Math.ceil(Pw * 1.25 / 50) * 50);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 6, xStep: 1, yMin: 0, yMax: yMax,
      xLabel: 'отношение плеч l₂ / l₁', yLabel: 'F₁, Н'
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    if (isLever) {
      P.seg(ctx, g, 0, 0, 6, Pw * 6, c.accent, 2.5);
      P.point(ctx, g, g.xOf(r), g.yOf(Pw * r), 'l₂/l₁ = ' + fmt(r, 2) + '; F₁ = ' + fmt(Pw * r, 1) + ' Н', c.accent);
      P.formula(ctx, g, 'F₁ = P·(l₂/l₁)  (P = ' + fmt(Pw, 0) + ' Н)', c.accent);
    } else {
      var F = effort();
      P.seg(ctx, g, 0, F, 6, F, '#10b981', 2.5);
      P.point(ctx, g, g.xOf(r), g.yOf(F), 'F₁ = ' + fmt(F, 1) + ' Н', '#10b981');
      P.formula(ctx, g, (state.mech === 'fixed' ? 'F₁ = P' : 'F₁ = P/2') + ' — сила не зависит от плеч', '#10b981');
    }
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.chosen('mechSelect', function (v) { state.mech = v; state.oscT = 0; update(); });
    P.range('loadRange', function (v) { state.P = v; state.oscT = 0; update(); });
    P.range('l1Range', function (v) { state.l1 = v; state.oscT = 0; update(); });
    P.range('l2Range', function (v) { state.l2 = v; state.oscT = 0; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
