/* Физика 9 — §25–26 Момент силы. M = F·l; равновесие M₁ = M₂. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { F1: 8, l1: 2, l2: 1.5, running: true, oscT: 0 };
  var lab = null, parts = { beamGroup: null, armL: null, armR: null, weightL: null, weightR: null, stringL: null, stringR: null, arrowL: null, arrowR: null, label: {}, labelL: {}, labelR: {}, labelF1: {}, labelF2: {}, labelArmL: {}, labelArmR: {} };
  var graph = null, PIVOT_Y = 2.7, ARM_SCALE = 0.55;

  function force2() { return state.F1 * state.l1 / state.l2; }
  function moment1() { return state.F1 * state.l1; }
  function moment2() { return force2() * state.l2; }

  function currentTilt() {
    if (!state.running) return 0;
    return 0.1 * Math.exp(-2.2 * state.oscT) * Math.cos(6 * state.oscT);
  }

  function update() {
    var o = $('f1Out'); if (o) o.textContent = fmt(state.F1, 0) + ' Н';
    o = $('l1Out'); if (o) o.textContent = fmt(state.l1, 1) + ' м';
    o = $('l2Out'); if (o) o.textContent = fmt(state.l2, 1) + ' м';
    $('f1').textContent = 'M₁ = ' + fmt(state.F1, 0) + ' · ' + fmt(state.l1, 1) + ' = ' + fmt(moment1(), 2) + ' Н·м';
    $('f2').textContent = 'F₂ = ' + fmt(state.F1, 0) + ' · ' + fmt(state.l1, 1) + ' / ' + fmt(state.l2, 1) + ' = ' + fmt(force2(), 2) + ' Н';
    $('f3').textContent = 'M₂ = ' + fmt(force2(), 2) + ' · ' + fmt(state.l2, 1) + ' = ' + fmt(moment2(), 2) + ' Н·м';
    $('f4').textContent = 'M₁ = M₂ = ' + fmt(moment1(), 2) + ' Н·м — равновесие';
    state.oscT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.38, phi: 1.13, target: [0, 2.2, 0], fov: 45 });
    if (!lab) return;
    var THREE = lab.THREE;
    // Опора
    lab.addBox({ width: 2.8, height: 0.2, depth: 1.6, color: 0x475569, x: 0, y: 0.1, z: 0, metalness: 0.25 });
    lab.addBox({ width: 0.32, height: 2.5, depth: 0.42, color: 0x64748b, x: 0, y: 1.35, z: 0, metalness: 0.25 });
    lab.addCone({ radius: 0.26, height: 0.42, color: 0xf59e0b, x: 0, y: 2.72, z: 0 });
    // Коромысло из двух плеч (в группе, вращается вокруг опоры)
    parts.beamGroup = new THREE.Group();
    parts.beamGroup.position.set(0, PIVOT_Y, 0);
    lab.scene.add(parts.beamGroup);
    parts.armL = lab.addBox({ width: 1, height: 0.17, depth: 0.34, color: 0x3b82f6, x: -0.5, y: 0, z: 0, parent: parts.beamGroup, metalness: 0.25, roughness: 0.4 });
    parts.armR = lab.addBox({ width: 1, height: 0.17, depth: 0.34, color: 0x10b981, x: 0.5, y: 0, z: 0, parent: parts.beamGroup, metalness: 0.25, roughness: 0.4 });
    lab.addCylinder({ radius: 0.22, height: 0.5, color: 0xf59e0b, x: 0, y: 0, z: 0, rx: Math.PI / 2, parent: parts.beamGroup, metalness: 0.3 });
    // Грузы, нити и стрелки сил
    parts.weightL = lab.addBox({ width: 1, height: 1, depth: 1, color: 0x3b82f6, x: -1, y: 1, z: 0, metalness: 0.15, roughness: 0.45 });
    parts.weightR = lab.addBox({ width: 1, height: 1, depth: 1, color: 0x10b981, x: 1, y: 1, z: 0, metalness: 0.15, roughness: 0.45 });
    parts.stringL = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x475569 });
    parts.stringR = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x475569 });
    parts.arrowL = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444 });
    parts.arrowR = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444 });
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.oscT += dt;
      P.animTime(state.oscT);
      animate();
    });
  }

  function setLine(line, pts) {
    if (!line) return;
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
  }

  function setArrowDown(line, x0, y0, len) {
    if (!line) return;
    var hx = Math.min(0.24, len);
    setLine(line, [[x0, y0, 0], [x0, y0 - len, 0], [x0, y0 - len, 0], [x0 - 0.13, y0 - len + hx, 0], [x0, y0 - len, 0], [x0 + 0.13, y0 - len + hx, 0]]);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var tilt = currentTilt();
    var L1 = state.l1 * ARM_SCALE, L2 = state.l2 * ARM_SCALE;
    parts.armL.scale.x = L1; parts.armL.position.x = -L1 / 2;
    parts.armR.scale.x = L2; parts.armR.position.x = L2 / 2;
    parts.beamGroup.rotation.z = tilt;
    var endLX = -L1 * Math.cos(tilt), endLY = PIVOT_Y + L1 * Math.sin(tilt);
    var endRX = L2 * Math.cos(tilt), endRY = PIVOT_Y - L2 * Math.sin(tilt);
    var sL = 0.38 + Math.min(state.F1, 40) * 0.011;
    var sR = 0.38 + Math.min(force2(), 40) * 0.011;
    var wLY = endLY - 0.75 - sL / 2, wRY = endRY - 0.75 - sR / 2;
    parts.weightL.scale.set(sL, sL, sL); parts.weightL.position.set(endLX, wLY, 0);
    parts.weightR.scale.set(sR, sR, sR); parts.weightR.position.set(endRX, wRY, 0);
    setLine(parts.stringL, [[endLX, endLY, 0], [endLX, wLY + sL / 2, 0]]);
    setLine(parts.stringR, [[endRX, endRY, 0], [endRX, wRY + sR / 2, 0]]);
    var lenL = P.clamp(0.3 + state.F1 * 0.02, 0.3, 1.1);
    var lenR = P.clamp(0.3 + force2() * 0.02, 0.3, 1.1);
    setArrowDown(parts.arrowL, endLX, wLY - sL / 2, lenL);
    setArrowDown(parts.arrowR, endRX, wRY - sR / 2, lenR);
    // Подписи
    P.setLabel(lab, parts.labelF1, 'F₁ = ' + fmt(state.F1, 0) + ' Н', endLX, wLY + sL / 2 + 0.38, 0, 0.24);
    P.setLabel(lab, parts.labelF2, 'F₂ = ' + fmt(force2(), 2) + ' Н', endRX, wRY + sR / 2 + 0.38, 0, 0.24);
    P.setLabel(lab, parts.labelArmL, 'l₁ = ' + fmt(state.l1, 1) + ' м', endLX / 2, PIVOT_Y + 0.38, 0, 0.23);
    P.setLabel(lab, parts.labelArmR, 'l₂ = ' + fmt(state.l2, 1) + ' м', endRX / 2, PIVOT_Y + 0.38, 0, 0.23);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'M₁ = F₁l₁ = ' + fmt(moment1(), 2) + ' Н·м;  M₂ = F₂l₂ = ' + fmt(moment2(), 2) + ' Н·м;  ΣM = 0 — равновесие', 0, 4.0, 0, 0.31);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(5, Math.ceil((20 * state.l1) * 1.12 / 5) * 5);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 20, xStep: 5, yMin: 0, yMax: yMax,
      xLabel: 'сила F₁, Н', yLabel: 'M, Н·м'
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 20, 20 * state.l1, c.accent, 2.5);
    // Горизонтальная линия момента правой силы
    ctx.strokeStyle = '#10b981'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(g.padL, g.yOf(moment2())); ctx.lineTo(g.padL + g.plotW, g.yOf(moment2())); ctx.stroke(); ctx.setLineDash([]);
    P.point(ctx, g, g.xOf(state.F1), g.yOf(moment1()), 'F₁ = ' + fmt(state.F1, 0) + ' Н; M = ' + fmt(moment1(), 2) + ' Н·м', c.accent);
    P.formula(ctx, g, 'M = F₁·l₁  (l₁ = ' + fmt(state.l1, 1) + ' м)', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('f1Range', function (v) { state.F1 = v; update(); });
    P.range('l1Range', function (v) { state.l1 = v; update(); });
    P.range('l2Range', function (v) { state.l2 = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
