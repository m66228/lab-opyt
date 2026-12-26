/* Физика 10 — Количество теплоты. Q = cmΔT, λm, Lm, qm. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;

  // удельные теплоёмкости и цвет материала для 3D
  var MAT = {
    'вода': { c: 4200, color: 0x3b82f6 },
    'масло': { c: 2000, color: 0xfbbf24 },
    'алюминий': { c: 900, color: 0xcbd5e1 },
    'железо': { c: 460, color: 0x78716c },
    'медь': { c: 380, color: 0xb45309 },
    'стекло': { c: 840, color: 0x94a3b8 },
    'песок': { c: 800, color: 0xd6d3d1 },
    'лёд': { c: 2100, color: 0x93c5fd }
  };
  var LAMBDA = 334000;    // удельная теплота плавления льда, Дж/кг
  var LHEAT = 2260000;    // удельная теплота парообразования воды, Дж/кг
  var QFUEL = 46000000;   // удельная теплота сгорания топлива, Дж/кг

  var state = { m: 2.0, dt: 30, mat: 'вода', proc: 'нагревание', running: true, animT: 0 };
  var lab = null, parts = { label: {}, ps: [], ready: false };
  var graphQ = null;

  function mat() { return MAT[state.mat] || MAT['вода']; }

  function heat() {
    if (state.proc === 'плавление') return LAMBDA * state.m;
    if (state.proc === 'парообразование') return LHEAT * state.m;
    if (state.proc === 'сгорание') return QFUEL * state.m;
    return mat().c * state.m * state.dt;
  }

  // опорное значение Q для нормировки свечения (0…1)
  function refHeat() {
    if (state.proc === 'плавление') return LAMBDA * state.m;
    if (state.proc === 'парообразование') return LHEAT * state.m;
    if (state.proc === 'сгорание') return QFUEL * state.m;
    return mat().c * state.m * 100;
  }

  function update() {
    var o = $('mOut'); if (o) o.textContent = fmt(state.m, 2) + ' кг';
    o = $('dtOut'); if (o) o.textContent = fmt(state.dt, 2) + ' °C';
    var Q = heat();
    var txt;
    if (state.proc === 'плавление') txt = 'Q = λ·m = ' + fmt(LAMBDA, 0) + ' · ' + fmt(state.m, 2) + ' = ' + fmt(Q, 0) + ' Дж';
    else if (state.proc === 'парообразование') txt = 'Q = L·m = ' + fmt(LHEAT, 0) + ' · ' + fmt(state.m, 2) + ' = ' + fmt(Q, 0) + ' Дж';
    else if (state.proc === 'сгорание') txt = 'Q = q·m = ' + fmt(QFUEL, 0) + ' · ' + fmt(state.m, 2) + ' = ' + fmt(Q, 0) + ' Дж';
    else txt = 'Q = c·m·ΔT = ' + fmt(mat().c, 0) + ' · ' + fmt(state.m, 2) + ' · ' + fmt(state.dt, 0) + ' = ' + fmt(Q, 0) + ' Дж';
    var f1 = $('f1'); if (f1) f1.textContent = txt;
    updateScene();
    if (graphQ) graphQ.redraw();
  }

  function drawQ(ctx, w, h, c) {
    var yMax, fn, formula;
    if (state.proc === 'нагревание') {
      yMax = Math.max(1, mat().c * state.m * 100) * 1.1;
      fn = function (T) { return mat().c * state.m * T; };
      formula = 'Q = c · m · ΔT';
    } else {
      var Qc = heat();
      yMax = Math.max(1, Qc) * 1.1;
      fn = function () { return Qc; };
      formula = state.proc === 'плавление' ? 'Q = λ · m' : (state.proc === 'парообразование' ? 'Q = L · m' : 'Q = q · m');
    }
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 100, xStep: 20, yMin: 0, yMax: yMax,
      xLabel: 'ΔT, °C', yLabel: 'Q, Дж', yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 100, fn, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.dt), g.yOf(fn(state.dt)), 'ΔT = ' + fmt(state.dt, 0) + ' °C', c.accent);
    P.formula(ctx, g, formula, c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.55, phi: 1.05, target: [0, 1.2, 0], fov: 45 });
    if (!lab) return;

    lab.addBox({ width: 2.6, height: 0.12, depth: 2.6, color: 0x475569, x: 0, y: 0.06, z: 0, metalness: 0.3 });
    // нагреватель / источник теплоты
    parts.heater = lab.addBox({ width: 1.8, height: 0.14, depth: 1.8, color: 0xf97316, emissive: 0x7c2d12, x: 0, y: 0.3, z: 0, roughness: 0.5 });
    // тело (блок) вещества
    parts.block = lab.addBox({ width: 1.4, height: 1.4, depth: 1.4, color: 0x38bdf8, x: 0, y: 1.06, z: 0, opacity: 0.4, transparent: true, depthWrite: false, roughness: 0.4 });

    var i;
    for (i = 0; i < 20; i++) {
      var p = lab.addSphere({
        radius: 0.06, color: 0x3b82f6,
        x: (Math.random() - 0.5) * 0.9,
        y: 1.06 + (Math.random() - 0.5) * 0.9,
        z: (Math.random() - 0.5) * 0.9
      });
      parts.ps.push({ mesh: p, bx: p.position.x, by: p.position.y, bz: p.position.z, ph: Math.random() * 6.28, sp: 0.7 + Math.random() * 0.6 });
    }

    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate();
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var k = P.clamp(heat() / (refHeat() || 1), 0, 1);
    var omega = 2 + 8 * k, amp = 0.03 + 0.06 * k;
    for (var i = 0; i < parts.ps.length; i++) {
      var p = parts.ps[i];
      var ph = state.animT * omega * p.sp + p.ph;
      p.mesh.position.x = p.bx + Math.sin(ph) * amp;
      p.mesh.position.y = p.by + Math.sin(ph * 1.13 + 1) * amp;
      p.mesh.position.z = p.bz + Math.sin(ph * 0.91 + 2) * amp;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var m = mat();
    var qk = P.clamp(heat() / (refHeat() || 1), 0, 1);
    var size = 0.9 + 0.3 * Math.min(1, state.m / 5);   // размер ∝ m
    parts.block.scale.set(size, size, size);
    parts.block.position.y = 0.36 + 0.7 * size;
    var col = new lab.THREE.Color(m.color);
    parts.block.material.color.copy(col);
    parts.block.material.emissive.setRGB(0.9 * qk, 0.35 * qk, 0.05 * qk);
    parts.block.material.emissiveIntensity = 0.2 + 0.8 * qk;
    for (var i = 0; i < parts.ps.length; i++) {
      parts.ps[i].mesh.material.color.copy(col);
      parts.ps[i].mesh.material.emissive.setRGB(0.8 * qk, 0.3 * qk, 0.0);
      parts.ps[i].mesh.material.emissiveIntensity = qk;
    }
    parts.heater.material.emissiveIntensity = 0.4 + 0.6 * qk;
    P.setLabel(lab, parts.label, m.name + ': Q = ' + fmt(heat() / 1000, 1) + ' кДж (' + state.proc + ')', 0, 2.75, 0, 0.26);
    animate();
  }

  P.init(function () {
    graphQ = P.makeGraph('graphQ', drawQ);
    P.chosen('matSelect', function (v) { state.mat = v; update(); });
    P.chosen('procSelect', function (v) { state.proc = v; update(); });
    P.range('mRange', function (v) { state.m = v; update(); });
    P.range('dtRange', function (v) { state.dt = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
