/* Химия 9 — Водород (§14). Реальная интерактивная тема: получение, горение, восстановление CuO. */
(function () {
  'use strict';
  var fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };

  // Справочные данные
  var Vm = 22.4;                       // молярный объём газа, л/моль (н.у.)
  var M = { Zn: 65, HCl: 36.5, CuO: 80, Cu: 64, H2: 2, H2O: 18, O2: 32 };
  var Q_H2 = 286;                      // теплота сгорания H2 (с образованием H2O(ж)), кДж/моль

  var state = { mode: 0, ra: 6.5, rb: 14.6, running: true, animT: 0 };
  var lab = null;
  var parts = { ready: false, bubbles: [], zn: [], cuo: [], cu: [], flame: null, tube: null, label: {}, label2: {} };
  var graph = null;

  var MODES = ['Получение H₂', 'Горение H₂', 'Восстановление CuO'];
  var EQ = [
    'Zn + 2HCl → ZnCl₂ + H₂↑',
    '2H₂ + O₂ →(t°) 2H₂O',
    'H₂ + CuO →(t°) Cu + H₂O'
  ];

  // Ползунки, специфичные для режима: переключаются и подписываются динамически.
  var PARAMS = [
    [
      { lab: 'Масса Zn, г', key: 'ra', min: 1, max: 20, step: 0.5, val: 6.5, unit: 'г' },
      { lab: 'Масса HCl, г', key: 'rb', min: 1, max: 40, step: 0.5, val: 14.6, unit: 'г' }
    ],
    [
      { lab: 'Объём H₂, л', key: 'ra', min: 1, max: 50, step: 0.5, val: 11.2, unit: 'л' },
      { lab: 'Объём O₂, л', key: 'rb', min: 1, max: 25, step: 0.5, val: 5.6, unit: 'л' }
    ],
    [
      { lab: 'Масса CuO, г', key: 'ra', min: 2, max: 80, step: 1, val: 8, unit: 'г' },
      { lab: 'Масса H₂, г', key: 'rb', min: 0.1, max: 5, step: 0.1, val: 0.2, unit: 'г' }
    ]
  ];

  function makeGraph(id, draw) {
    return C9.makeGraph(id, draw);
  }

  function frame(ctx, w, h, o) {
    var c = o.c, padL = 56, padR = 16, padT = 20, padB = 36;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || 2, yStep = o.yStep || 2;
    var xTicks = Math.max(1, Math.floor((xMax - xMin) / xStep + 1e-9));
    var yTicks = Math.max(1, Math.floor((yMax - yMin) / yStep + 1e-9));
    var xOf = function (v) { return padL + ((v - xMin) / (xMax - xMin)) * plotW; };
    var yOf = function (v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; };
    var xFmt = o.xFmt || function (v) { return C9.fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return C9.fmt(v, 0); };
    var i, val, x, y;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;
    for (i = 0; i <= yTicks; i++) {
      val = yMin + i * yStep; y = yOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(yFmt(val), padL - 8, y);
    }
    for (i = 0; i <= xTicks; i++) {
      val = xMin + i * xStep; x = xOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(xFmt(val), x, padT + plotH + 8);
    }
    ctx.strokeStyle = c.text; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH); ctx.lineTo(padL + plotW, padT + plotH); ctx.stroke();
    ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(o.xLabel || '', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillText(o.yLabel || '', padL + plotW, 2);
    return { xOf: xOf, yOf: yOf, xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax, padL: padL, padR: padR, padT: padT, padB: padB, plotW: plotW, plotH: plotH };
  }

  function niceMax(v) {
    if (!isFinite(v) || v <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var n = v / p;
    var m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return m * p;
  }

  // --- Реальная стехиометрия по режимам (учёт недостатка реагента) ---
  function stoich() {
    var mode = state.mode;
    if (mode === 0) {                                   // Zn + 2HCl -> ZnCl2 + H2
      var nZn = state.ra / M.Zn, nHCl = state.rb / M.HCl;
      var nH2 = Math.min(nZn, nHCl / 2);
      return {
        n: nH2,
        lim: (nZn <= nHCl / 2) ? 'цинк в недостатке' : 'HCl в недостатке',
        out: 'V(H₂) = ' + C9.fmt(nH2 * Vm, 2) + ' л',
        detail: 'n(Zn) = ' + C9.fmt(nZn, 3) + ' моль; n(HCl) = ' + C9.fmt(nHCl, 3) + ' моль'
      };
    }
    if (mode === 1) {                                   // 2H2 + O2 -> 2H2O
      var vH2 = state.ra / Vm, vO2 = state.rb / Vm;
      var nW = Math.min(vH2, vO2 * 2);
      return {
        n: nW,
        lim: (vH2 <= 2 * vO2) ? 'водород в недостатке' : 'кислород в недостатке',
        out: 'm(H₂O) = ' + C9.fmt(nW * M.H2O, 2) + ' г; Q = ' + C9.fmt(nW * Q_H2, 0) + ' кДж',
        detail: 'n(H₂) = ' + C9.fmt(vH2, 3) + ' моль; n(O₂) = ' + C9.fmt(vO2, 3) + ' моль'
      };
    }
    var nCuO = state.ra / M.CuO, nH2 = state.rb / M.H2;  // H2 + CuO -> Cu + H2O
    var nCu = Math.min(nCuO, nH2);
    return {
      n: nCu,
      lim: (nCuO <= nH2) ? 'CuO в недостатке' : 'водород в недостатке',
      out: 'm(Cu) = ' + C9.fmt(nCu * M.Cu, 2) + ' г',
      detail: 'n(CuO) = ' + C9.fmt(nCuO, 3) + ' моль; n(H₂) = ' + C9.fmt(nH2, 3) + ' моль'
    };
  }

  // Выходная величина как функция входной (для графика)
  function graphY(x) {
    var mode = state.mode;
    if (mode === 0) return Math.min(x / M.Zn, (state.rb / M.HCl) / 2) * Vm;     // V(H2), л
    if (mode === 1) return Math.min(x / Vm, (state.rb / Vm) * 2) * M.H2O;       // m(H2O), г
    return Math.min(x / M.CuO, state.rb / M.H2) * M.Cu;                          // m(Cu), г
  }

  function drawGraph(ctx, w, h, c) {
    var mode = state.mode;
    var xMax, xLabel, yLabel, step;
    if (mode === 0) { xMax = 20; xLabel = 'm(Zn), г'; yLabel = 'V(H₂), л'; step = 4; }
    else if (mode === 1) { xMax = 50; xLabel = 'V(H₂), л'; yLabel = 'm(H₂O), г'; step = 10; }
    else { xMax = 80; xLabel = 'm(CuO), г'; yLabel = 'm(Cu), г'; step = 20; }
    var yMax = niceMax(graphY(xMax));
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: xMax, xStep: step, yMin: 0, yMax: yMax, yStep: yMax / 5, xLabel: xLabel, yLabel: yLabel });
    if (g.plotW <= 10) return;
    // Ломаная: до точки насыщения — рост, далее — плато (один реагент исчерпан)
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var i = 0; i <= 120; i++) {
      var x = xMax * i / 120;
      var y = Math.min(yMax, graphY(x));
      var px = g.xOf(x), py = g.yOf(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var xc = Math.min(xMax, state.ra), yc = Math.min(yMax, graphY(xc));
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(xc), g.yOf(yc), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    var p = PARAMS[state.mode];
    if (C9.$('rAOut')) C9.$('rAOut').textContent = C9.fmt(state[p[0].key], 2) + ' ' + p[0].unit;
    if (C9.$('rBOut')) C9.$('rBOut').textContent = C9.fmt(state[p[1].key], 2) + ' ' + p[1].unit;
    if (C9.$('lvMode')) C9.$('lvMode').textContent = MODES[state.mode];
    if (C9.$('lvA')) C9.$('lvA').textContent = p[0].lab + ': ' + C9.fmt(state[p[0].key], 2) + ' ' + p[0].unit;
    if (C9.$('lvB')) C9.$('lvB').textContent = p[1].lab + ': ' + C9.fmt(state[p[1].key], 2) + ' ' + p[1].unit;
    var s = stoich();
    if (C9.$('lvResult')) C9.$('lvResult').textContent = s.out + '  (' + s.lim + ')';
    if (C9.$('lvEq')) C9.$('lvEq').textContent = EQ[state.mode] + '   [' + s.detail + ']';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function applyParams() {
    var p = PARAMS[state.mode];
    for (var i = 0; i < 2; i++) {
      var cfg = p[i];
      var labId = i === 0 ? 'labA' : 'labB';
      var inId = i === 0 ? 'rA' : 'rB';
      var outId = i === 0 ? 'rAOut' : 'rBOut';
      var la = C9.$(labId), inp = C9.$(inId), out = C9.$(outId);
      if (la) la.textContent = cfg.lab;
      if (inp) { inp.min = cfg.min; inp.max = cfg.max; inp.step = cfg.step; inp.value = cfg.val; inp.setAttribute('aria-label', cfg.lab); }
      state[cfg.key] = cfg.val;
      if (out) out.textContent = C9.fmt(cfg.val, 2) + ' ' + cfg.unit;
    }
  }

  function buildScene() {
    var stage = C9.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.1, 0] });
    if (!lab) return;
    var i, ang, r;
    // Пробирка (стекло) и подставка
    parts.tube = lab.addCylinder({ radius: 0.85, height: 2.6, color: 0x94a3b8, opacity: 0.18, x: 0, y: 1.3, z: 0, openEnded: true });
    lab.addCylinder({ radius: 0.9, height: 0.12, color: 0x64748b, x: 0, y: 0.06, z: 0 });
    // Гранулы цинка (серые кубики) — режим «получение»
    for (i = 0; i < 8; i++) {
      ang = i / 8 * Math.PI * 2; r = 0.15 + (i % 3) * 0.16;
      var zn = lab.addBox({ width: 0.2, height: 0.16, depth: 0.2, color: 0x9ca3af, x: Math.cos(ang) * r, y: 0.16 + (i % 2) * 0.05, z: Math.sin(ang) * r });
      parts.zn.push(zn);
    }
    // Пузырьки водорода — поднимаются вверх
    for (i = 0; i < 14; i++) {
      ang = i / 14 * Math.PI * 2; r = 0.1 + (i % 4) * 0.14;
      var b = lab.addSphere({ radius: 0.06 + (i % 3) * 0.02, color: 0xe0f2fe, opacity: 0.85, x: Math.cos(ang) * r, y: 0.4 + (i % 5) * 0.35, z: Math.sin(ang) * r });
      parts.bubbles.push({ mesh: b, x: Math.cos(ang) * r, z: Math.sin(ang) * r, phase: i * 0.5, speed: 0.5 + (i % 4) * 0.15 });
    }
    // Чёрный порошок CuO — режим «восстановление»
    for (i = 0; i < 18; i++) {
      ang = i / 18 * Math.PI * 2; r = 0.1 + (i % 5) * 0.13;
      var cuo = lab.addSphere({ radius: 0.08, color: 0x1f2937, x: Math.cos(ang) * r, y: 0.2 + (i % 3) * 0.05, z: Math.sin(ang) * r });
      parts.cuo.push({ mesh: cuo, x: Math.cos(ang) * r, z: Math.sin(ang) * r });
    }
    // Красная медь — появляется по мере восстановления
    for (i = 0; i < 18; i++) {
      ang = i / 18 * Math.PI * 2; r = 0.1 + (i % 5) * 0.13;
      var cu = lab.addSphere({ radius: 0.08, color: 0xb45309, x: Math.cos(ang) * r, y: 0.2 + (i % 3) * 0.05, z: Math.sin(ang) * r });
      parts.cu.push({ mesh: cu, x: Math.cos(ang) * r, z: Math.sin(ang) * r });
    }
    // Пламя — режим «горение»
    parts.flame = lab.addCone({ radius: 0.35, height: 1.1, color: 0xf97316, opacity: 0.85, x: 0, y: 3.0, z: 0 });

    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      var tEl = C9.$('animTime');
      if (tEl) tEl.textContent = 't = ' + C9.fmt(state.animT, 1) + ' с';
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var t = state.animT, i, p;
    // Пузырьки поднимаются пропорционально количеству выделившегося H2
    var active = state.mode === 0;
    var nBub = active ? Math.max(1, Math.min(parts.bubbles.length, Math.round(stoich().n / 0.15 * 3))) : 0;
    for (i = 0; i < parts.bubbles.length; i++) {
      p = parts.bubbles[i];
      var on = i < nBub;
      p.mesh.visible = on;
      if (!on) continue;
      var y = 0.4 + ((t * p.speed + p.phase) % 2.2);
      p.mesh.position.y = y;
      p.mesh.position.x = p.x * (1 - y / 8);
      p.mesh.position.z = p.z * (1 - y / 8);
    }
    if (parts.flame) {
      parts.flame.visible = state.mode === 1;
      if (state.mode === 1) {
        parts.flame.scale.y = 1 + 0.12 * Math.sin(t * 9);
        parts.flame.position.y = 3.0 + 0.05 * Math.sin(t * 7);
      }
    }
    // CuO -> Cu: доля прореагировавшего CuO
    if (state.mode === 2) {
      var nCuO = state.ra / M.CuO, nH2 = state.rb / M.H2;
      var frac = nCuO > 0 ? Math.min(1, nH2 / nCuO) : 0;
      var shown = Math.round(frac * parts.cu.length);
      for (i = 0; i < parts.cuo.length; i++) parts.cuo[i].mesh.visible = i >= shown;
      for (i = 0; i < parts.cu.length; i++) parts.cu[i].mesh.visible = i < shown;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var mode = state.mode, i;
    for (i = 0; i < parts.zn.length; i++) parts.zn[i].visible = mode === 0;
    for (i = 0; i < parts.cuo.length; i++) parts.cuo[i].mesh.visible = mode === 2;
    for (i = 0; i < parts.cu.length; i++) parts.cu[i].mesh.visible = mode === 2;
    if (parts.flame) parts.flame.visible = mode === 1;
    if (parts.tube) parts.tube.visible = mode !== 1;
    animate();
    C9.setLabel(lab, parts.label, MODES[mode], 0, 3.4, 0, 0.3);
    C9.setLabel(lab, parts.label2, stoich().out, 0, 3.05, 0, 0.24);
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = C9.$('selMode');
    if (sel) sel.addEventListener('change', function () { state.mode = Number(sel.selectedIndex); applyParams(); update(); });
    var ra = C9.$('rA');
    if (ra) ra.addEventListener('input', function () { state[PARAMS[state.mode][0].key] = Number(ra.value); update(); });
    var rb = C9.$('rB');
    if (rb) rb.addEventListener('input', function () { state[PARAMS[state.mode][1].key] = Number(rb.value); update(); });
    applyParams();
    buildScene();
    var btn = C9.$('animToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        state.running = !state.running;
        btn.textContent = state.running ? 'Пауза' : 'Старт';
        btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
      });
    }
    var sb = C9.$('solutionToggle'), body = C9.$('solutionBody');
    if (sb && body) {
      sb.addEventListener('click', function () {
        var open = body.classList.toggle('is-open');
        sb.setAttribute('aria-expanded', open ? 'true' : 'false');
        sb.textContent = open ? 'Скрыть решение' : 'Показать решение';
      });
    }
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
