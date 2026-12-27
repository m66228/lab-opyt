/* Химия 8 — Оксиды. Состав, названия, классификация. §13–14 */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };
  var SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  function sup(k) { var s = '', t = String(k); for (var i = 0; i < t.length; i++) s += SUP[+t[i]]; return s; }
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }

  // Оксиды: название, Mr (г/моль), тип, агрегатное состояние, цвет модели
  var OXI = [
    { name: 'CO₂', M: 44, type: 'кислотный', kind: 'газ', color: 0x60a5fa },
    { name: 'SO₂', M: 64, type: 'кислотный', kind: 'газ', color: 0xfbbf24 },
    { name: 'CuO', M: 80, type: 'основной', kind: 'твёрдый', color: 0x1f2937 },
    { name: 'CaO', M: 56, type: 'основной', kind: 'твёрдый', color: 0xf8fafc },
    { name: 'Fe₂O₃', M: 160, type: 'основной', kind: 'твёрдый', color: 0x92400e },
    { name: 'Na₂O', M: 62, type: 'основной', kind: 'твёрдый', color: 0xe2e8f0 },
    { name: 'P₂O₅', M: 142, type: 'кислотный', kind: 'твёрдый', color: 0xf1f5f9 },
    { name: 'SO₃', M: 80, type: 'кислотный', kind: 'газ', color: 0xfde68a },
    { name: 'ZnO', M: 81, type: 'амфотерный', kind: 'твёрдый', color: 0xcbd5e1 }
  ];

  var state = { mode: 0, a: 3, b: 44, running: true, animT: 0, lastMode: -1 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;
  var MAX = 18;

  function makeGraph(id, draw) {
    var canvas = $(id);
    if (!canvas) return null;
    var wrap = canvas.parentElement;
    var g = { w: 0, h: 0, dpr: 1 };
    function size() {
      g.dpr = Math.min(window.devicePixelRatio || 1, 2);
      g.w = wrap.clientWidth || 480;
      g.h = wrap.clientHeight || 260;
      canvas.width = Math.round(g.w * g.dpr);
      canvas.height = Math.round(g.h * g.dpr);
    }
    g.redraw = function () {
      if (!g.w) return;
      var ctx = canvas.getContext('2d');
      ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
      ctx.clearRect(0, 0, g.w, g.h);
      var c = {
        text: getComputedStyle(document.body).getPropertyValue('--text-muted').trim() || '#475569',
        strong: getComputedStyle(document.body).getPropertyValue('--text-main').trim() || '#0f172a',
        line: getComputedStyle(document.body).getPropertyValue('--border-color').trim() || '#e2e8f0',
        surface: getComputedStyle(document.body).getPropertyValue('--bg-surface').trim() || '#ffffff',
        accent: getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#4f46e5'
      };
      try { draw(ctx, g.w, g.h, c); } catch (err) { /* не ломаем страницу */ }
    };
    size(); g.redraw();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) new MutationObserver(function () { g.redraw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return g;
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
    var xFmt = o.xFmt || function (v) { return fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return fmt(v, 0); };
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

  function setLabel(lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  }

  function drawGraph(ctx, w, h, c) {
    var M = state.b;
    var yMax = Math.max(100, Math.ceil(10 * M / 100) * 100);
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, yStep: yMax / 5, xLabel: 'n, моль', yLabel: 'm, г' });
    if (g.plotW <= 10) return;
    // m = n · M — масса растёт линейно с количеством вещества
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(0), g.yOf(0));
    ctx.lineTo(g.xOf(10), g.yOf(10 * M));
    ctx.stroke();
    var nn = clamp(state.a, 0, 10), mm = nn * M;
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(nn), g.yOf(mm), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = c.strong; ctx.font = '13px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText('m = n · M(' + OXI[state.mode].name + ')', g.xOf(10) - 4, g.yOf(10 * M) - 8);
  }

  function update() {
    // при смене оксида подставляем его молярную массу
    if (state.mode !== state.lastMode) {
      state.lastMode = state.mode;
      state.b = OXI[state.mode].M;
      var rb0 = $('rB');
      if (rb0) rb0.value = state.b;
    }
    var massa = state.a * state.b;
    var ox = OXI[state.mode] || OXI[0];
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' г/моль';
    if ($('lvMode')) $('lvMode').textContent = ox.name;
    if ($('lvA')) $('lvA').textContent = fmt(state.a, 0) + ' моль';
    if ($('lvB')) $('lvB').textContent = fmt(state.b, 0) + ' г/моль';
    if ($('lvResult')) $('lvResult').textContent = 'm = n·M = ' + fmt(massa, 0) + ' г';
    if ($('lvEq')) $('lvEq').textContent = ox.name + ' — ' + ox.type + ' оксид';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.beaker = lab.addCylinder({ radius: 1.15, height: 2.0, color: 0x94a3b8, opacity: 0.22, x: 0, y: 1.0, z: 0, openEnded: true });
    // Твёрдые оксиды — порошок на дне
    for (var s = 0; s < MAX; s++) {
      var sa = s / MAX * Math.PI * 2, sr = 0.72 * Math.sqrt(((s % 6) + 1) / 6);
      var gm = lab.addSphere({ radius: 0.16, color: 0x1f2937, x: Math.cos(sa) * sr, y: 0.16 + (s % 3) * 0.14, z: Math.sin(sa) * sr });
      parts.items.push({ kind: 'solid', mesh: gm, base: sa, r: sr, y: 0.16 + (s % 3) * 0.14, speed: 0.5 + (s % 4) * 0.1, phase: s });
    }
    // Газообразные оксиды — молекулы ЭО₂ (центральный атом + два атома кислорода)
    for (var g = 0; g < MAX; g++) {
      var ga = g / MAX * Math.PI * 2, gr = 0.62 * Math.sqrt(((g % 5) + 1) / 5);
      var mol = lab.addSphere({ radius: 0.13, color: 0x60a5fa, x: Math.cos(ga) * gr, y: 0.5 + (g % 7) * 0.18, z: Math.sin(ga) * gr, opacity: 0.95, transparent: true });
      lab.addSphere({ radius: 0.085, color: 0xef4444, x: 0.17, parent: mol });
      lab.addSphere({ radius: 0.085, color: 0xef4444, x: -0.17, parent: mol });
      parts.items.push({ kind: 'gas', mesh: mol, base: ga, r: gr, y: 0.5 + (g % 7) * 0.18, speed: 0.4 + (g % 5) * 0.08, phase: g });
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      var tEl = $('animTime');
      if (tEl) tEl.textContent = 't = ' + fmt(state.animT, 1) + ' с';
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var ox = OXI[state.mode] || OXI[0];
    var isGas = ox.kind === 'газ';
    var show = Math.max(1, Math.round(state.a / 10 * MAX));
    var vi = 0;
    for (var i = 0; i < parts.items.length; i++) {
      var p = parts.items[i];
      var on = (p.kind === 'gas') === isGas && vi < show;
      p.mesh.visible = on;
      if (p.kind === (isGas ? 'gas' : 'solid')) vi++;
      if (!on) continue;
      var a = p.base + state.animT * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      if (p.kind === 'gas') {
        var yy = p.y + state.animT * 0.35;
        p.mesh.position.y = 0.4 + ((yy - 0.4) % 1.5);
      } else {
        p.mesh.position.y = p.y + 0.05 * Math.sin(state.animT * 3 + p.phase);
      }
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var ox = OXI[state.mode] || OXI[0];
    for (var i = 0; i < parts.items.length; i++) {
      var p = parts.items[i];
      if (!p.mesh.material) continue;
      if (p.kind === 'gas') p.mesh.material.color.setHex(ox.color);
      else p.mesh.material.color.setHex(ox.color);
    }
    animate();
    setLabel(lab, parts.label, ox.name + ' — ' + ox.type + ' оксид', 0, 2.55, 0, 0.3);
    setLabel(lab, parts.label2, 'm = ' + fmt(state.a * state.b, 0) + ' г', 0, 2.15, 0, 0.26);
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode');
    if (sel) sel.addEventListener('change', function () { state.mode = Number(sel.selectedIndex); update(); });
    var ra = $('rA');
    if (ra) ra.addEventListener('input', function () { state.a = Number(ra.value); update(); });
    var rb = $('rB');
    if (rb) rb.addEventListener('input', function () { state.b = Number(rb.value); update(); });
    buildScene();
    var btn = $('animToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        state.running = !state.running;
        btn.textContent = state.running ? 'Пауза' : 'Старт';
        btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
      });
    }
    var sb = $('solutionToggle'), body = $('solutionBody');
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
