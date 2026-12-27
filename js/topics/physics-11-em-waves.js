/* Физика 11 — Электромагнитные волны. Шкала. c = λν */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;

  // Реальные диапазоны шкалы ЭМ-волн. k — перевод в метры (СИ).
  var MODES = {
    'радио': {
      min: 0.1, max: 10, step: 0.1, val: 1, unit: 'м', ref: 1, digits: 2, k: 1,
      colors: { e: 0xef4444, b: 0x22c55e },
      short: 'радиоволны',
      desc: 'радиоволны (λ = 10⁻³ … 10⁵ м)'
    },
    'видимый': {
      min: 380, max: 780, step: 1, val: 550, unit: 'нм', ref: 550, digits: 0, k: 1e-9,
      colors: { e: 0xfacc15, b: 0x38bdf8 },
      short: 'видимый свет',
      desc: 'видимый свет (λ = 380 … 780 нм)'
    },
    'рентген': {
      min: 0.01, max: 10, step: 0.01, val: 0.1, unit: 'нм', ref: 0.1, digits: 2, k: 1e-9,
      colors: { e: 0xa78bfa, b: 0xf472b6 },
      short: 'рентген',
      desc: 'рентгеновское излучение (λ = 0,01 … 10 нм)'
    }
  };

  var state = { a: 1.0, b: 1.0, c: 300000000.0, mode: 'радио', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, E: [], B: [], xs: [] };
  var graph = null;

  function mode() { return MODES[state.mode] || MODES['радио']; }
  function lambdaM() { return state.a * mode().k; }              // λ в СИ, м
  function nu() { return state.c / Math.max(1e-30, lambdaM()); } // ν = c/λ, Гц

  function lenStr(v) { return fmt(v, mode().digits) + ' ' + mode().unit; }

  function freqStr(v) {
    var units = [[1e18, 'ЭГц'], [1e15, 'ПГц'], [1e12, 'ТГц'], [1e9, 'ГГц'], [1e6, 'МГц'], [1e3, 'кГц']];
    for (var i = 0; i < units.length; i++) {
      if (Math.abs(v) >= units[i][0]) return fmt(v / units[i][0], 2) + ' ' + units[i][1];
    }
    return fmt(v, 2) + ' Гц';
  }

  // λ в «сценических» единицах: одинаково наглядная волна во всех диапазонах,
  // но всё же реагирующая на ползунок λ (в пределах режима).
  function sceneLambda() { return P.clamp(2.5 * (state.a / mode().ref), 0.6, 6); }

  function drawGraph(ctx, w, h, c) {
    var m = mode();
    var lam = Math.max(1e-6, state.a), xMax = lam * 3;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: xMax, yMin: -1.5, yMax: 1.5, yStep: 0.5,
      xStep: P.niceStep(xMax / 4),
      xLabel: 'x, ' + m.unit, yLabel: 'E, B (отн.)',
      xFmt: function (v) { return fmt(v, m.digits); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    var kk = 2 * Math.PI / lam, amp = Math.max(0.05, state.b);
    P.seg(ctx, g, 0, 0, xMax, 0, c.line, 1);
    P.curve(ctx, g, 0, xMax, function (x) { return amp * Math.sin(kk * x); }, '#ef4444', 2.5, 220);
    P.curve(ctx, g, 0, xMax, function (x) { return 0.6 * amp * Math.sin(kk * x); }, '#22c55e', 2.0, 220);
    P.formula(ctx, g, m.desc + ' | λ = ' + lenStr(state.a) + ' | ν = ' + freqStr(nu()), c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = lenStr(state.a);
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 2);
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 0) + ' м/с';
    if ($('result')) $('result').textContent =
      'ν = c/λ = ' + fmt(state.c, 0) + ' / ' + lenStr(state.a) + ' = ' + freqStr(nu()) +
      '; диапазон: ' + mode().desc;
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 13, theta: 0.5, phi: 1.05, target: [0, 0, 0] });
    if (!lab) return;
    var N = 61, i;
    for (i = 0; i < N; i++) {
      var x = -5 + 10 * i / (N - 1);
      parts.xs.push(x);
      parts.E.push(lab.addSphere({ radius: 0.12, color: 0xef4444, x: x, y: 0, z: 0 }));
      parts.B.push(lab.addSphere({ radius: 0.12, color: 0x22c55e, x: x, y: 0, z: 0 }));
    }
    parts.axis = lab.addLine([[-5, 0, 0], [5, 0, 0]], { color: 0x64748b, opacity: 0.6 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      P.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var kk = 2 * Math.PI / sceneLambda();
    var wS = (state.c / 3e8) * 2.0;
    var amp = Math.max(0.05, state.b), ph = wS * state.animT, i;
    for (i = 0; i < parts.E.length; i++) {
      var s = amp * Math.sin(kk * parts.xs[i] - ph);
      parts.E[i].position.y = s;
      parts.B[i].position.z = 0.7 * s;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var col = mode().colors, i;
    for (i = 0; i < parts.E.length; i++) {
      parts.E[i].material.color.setHex(col.e);
      parts.B[i].material.color.setHex(col.b);
    }
    P.setLabel(lab, parts.label,
      state.mode + ': λ=' + lenStr(state.a) + ', ν=' + freqStr(nu()), 0, 3.0, 0, 0.3);
    animate();
  }

  // При смене диапазона меняем шкалу, единицы и диапазон ползунка λ.
  function applyMode() {
    var m = mode();
    var el = $('aRange');
    if (el) {
      el.min = String(m.min); el.max = String(m.max); el.step = String(m.step);
      el.value = String(m.val);
    }
    state.a = m.val;
    var lbl = $('aLabel');
    if (lbl) lbl.textContent = 'Длина волны λ, ' + m.unit;
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; applyMode(); update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
