/* Физика 9 — §16 Масса тела. Рычажные весы, сравнение масс. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var REF = 5, state = { m: 7, running: true, oscT: 0 };
  var lab = null, parts = { beam: null, panL: null, panR: null, body: null, weight: null, stringL: null, stringR: null, label: {}, labelL: {}, labelR: {} };
  var graph = null, PIVOT_Y = 3.3, ARM = 2.7, HANG = 1.15;

  function targetTilt() { return P.clamp((state.m - REF) * 0.028, -0.26, 0.26); }
  function currentTilt() {
    if (!state.running) return targetTilt();
    return targetTilt() + 0.11 * Math.exp(-1.6 * state.oscT) * Math.cos(7 * state.oscT);
  }

  function update() {
    var o = $('massOut'); if (o) o.textContent = fmt(state.m, 1) + ' кг';
    $('f1').textContent = 'm = ' + fmt(state.m, 1) + ' кг';
    $('f2').textContent = 'mэт = ' + fmt(REF, 1) + ' кг';
    var cmp = Math.abs(state.m - REF) < 1e-9 ? 'm = mэт — равновесие' : (state.m > REF ? 'm > mэт — тело тяжелее' : 'm < mэт — тело легче');
    $('f3').textContent = cmp;
    $('f4').textContent = fmt(state.m, 1) + ' / ' + fmt(REF, 1) + ' = ' + fmt(state.m / REF, 2);
    state.oscT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.38, phi: 1.14, target: [0, 2.3, 0], fov: 45 });
    if (!lab) return;
    // Основание и стойка
    lab.addBox({ width: 3.2, height: 0.22, depth: 1.7, color: 0x475569, x: 0, y: 0.11, z: 0, metalness: 0.25 });
    lab.addBox({ width: 0.3, height: 3.25, depth: 0.38, color: 0x64748b, x: 0, y: 1.72, z: 0, metalness: 0.25 });
    lab.addCone({ radius: 0.26, height: 0.42, color: 0xf59e0b, x: 0, y: 3.52, z: 0 });
    // Коромысло
    parts.beam = lab.addBox({ width: 2 * ARM, height: 0.17, depth: 0.26, color: 0xf59e0b, x: 0, y: PIVOT_Y, z: 0, metalness: 0.3, roughness: 0.4 });
    // Чаши
    parts.panL = lab.addCylinder({ radiusTop: 0.78, radiusBottom: 0.62, height: 0.16, color: 0x94a3b8, x: -ARM, y: PIVOT_Y - HANG, z: 0, metalness: 0.35, roughness: 0.4 });
    parts.panR = lab.addCylinder({ radiusTop: 0.78, radiusBottom: 0.62, height: 0.16, color: 0x94a3b8, x: ARM, y: PIVOT_Y - HANG, z: 0, metalness: 0.35, roughness: 0.4 });
    // Нитки подвеса
    parts.stringL = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x475569 });
    parts.stringR = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x475569 });
    // Тело на левой чаше и эталон на правой
    parts.body = lab.addBox({ width: 1, height: 1, depth: 1, color: 0x4f46e5, x: -ARM, y: PIVOT_Y - HANG + 0.5, z: 0, metalness: 0.15, roughness: 0.5 });
    parts.weight = lab.addBox({ width: 0.8, height: 0.72, depth: 0.8, color: 0x10b981, x: ARM, y: PIVOT_Y - HANG + 0.45, z: 0, metalness: 0.3, roughness: 0.4 });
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

  function setLinePts(line, pts) {
    if (!line) return;
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var tilt = currentTilt();
    parts.beam.rotation.z = tilt;
    var endLX = -ARM * Math.cos(tilt), endLY = PIVOT_Y + ARM * Math.sin(tilt);
    var endRX = ARM * Math.cos(tilt), endRY = PIVOT_Y - ARM * Math.sin(tilt);
    var panLY = endLY - HANG, panRY = endRY - HANG;
    parts.panL.position.set(endLX, panLY, 0);
    parts.panR.position.set(endRX, panRY, 0);
    setLinePts(parts.stringL, [[endLX, endLY, 0], [endLX - 0.55, panLY, 0], [endLX, endLY, 0], [endLX + 0.55, panLY, 0]]);
    setLinePts(parts.stringR, [[endRX, endRY, 0], [endRX - 0.55, panRY, 0], [endRX, endRY, 0], [endRX + 0.55, panRY, 0]]);
    var size = 0.5 + state.m * 0.035;
    parts.body.scale.set(size, size, size);
    parts.body.position.set(endLX, panLY + 0.08 + size / 2, 0);
    parts.weight.position.set(endRX, panRY + 0.08 + 0.36, 0);
    parts.ready = true;
  }

  function statusText() {
    if (Math.abs(state.m - REF) < 1e-9) return 'равновесие';
    return state.m > REF ? 'левая чаша тяжелее' : 'правая чаша тяжелее';
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'Тело: m = ' + fmt(state.m, 1) + ' кг;  эталон: ' + REF + ' кг;  ' + statusText(), 0, 4.9, 0, 0.31);
    P.setLabel(lab, parts.labelL, fmt(state.m, 1) + ' кг', -ARM, PIVOT_Y - HANG - 0.48, 0.5, 0.25);
    P.setLabel(lab, parts.labelR, REF + ' кг', ARM, PIVOT_Y - HANG - 0.48, 0.5, 0.25);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var padL = 50, padR = 18, padT = 22, padB = 42;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;
    var yMax = 12, base = padT + plotH;
    var yOf = function (v) { return base - (v / yMax) * plotH; };
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;
    for (var val = 0; val <= yMax; val += 2) {
      var y = yOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(fmt(val, 0), padL - 8, y);
    }
    // Ось
    ctx.strokeStyle = c.strong; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, base); ctx.lineTo(padL + plotW, base); ctx.stroke();
    // Эталонная линия 5 кг
    ctx.strokeStyle = '#10b981'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, yOf(REF)); ctx.lineTo(padL + plotW, yOf(REF)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#10b981'; ctx.font = '600 11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText('уровень эталона 5 кг', padL + 8, yOf(REF) - 4);
    // Столбцы
    var bw = Math.min(80, plotW * 0.22);
    var cx1 = padL + plotW * 0.27, cx2 = padL + plotW * 0.73;
    drawBar(ctx, cx1, bw, yOf(state.m), base, c.accent, 'Тело', fmt(state.m, 1) + ' кг', c);
    drawBar(ctx, cx2, bw, yOf(REF), base, '#10b981', 'Эталон', fmt(REF, 1) + ' кг', c);
    // Подписи осей
    ctx.fillStyle = c.strong; ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText('сравнение масс', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillText('m, кг', padL + plotW, 2);
  }

  function drawBar(ctx, cx, bw, yTop, base, color, name, value, c) {
    ctx.fillStyle = color; ctx.globalAlpha = 0.85;
    ctx.fillRect(cx - bw / 2, yTop, bw, base - yTop);
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.strong; ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(value, cx, yTop - 5);
    ctx.fillStyle = c.text; ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(name, cx, base + 8);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('massRange', function (v) { state.m = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
