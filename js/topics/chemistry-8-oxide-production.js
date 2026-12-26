/* Химия 8 — Получение оксидов. §20 */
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
  function lerpHex(a, b, t) {
    t = clamp(t, 0, 1);
    var ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
    var br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
    var r = Math.round(ar + (br - ar) * t), g = Math.round(ag + (bg - ag) * t), bl = Math.round(ab + (bb - ab) * t);
    return (r << 16) | (g << 8) | bl;
  }

  var MODES = ["горение", "разложение", "сравнение"];
  var EQ = ['C + O₂ → CO₂', 'CaCO₃ →(t) CaO + CO₂↑', '2Cu + O₂ → 2CuO'];
  // целевой оксид-продукт и его молярная масса
  var PROD = [
    { formula: 'CO₂', M: 44, col: 0x60a5fa },
    { formula: 'CaO', M: 56, col: 0xf1f5f9 },
    { formula: 'CuO', M: 80, col: 0x111827 }
  ];

  var state = { mode: 0, a: 5, b: 100, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;
  var NHEAP = 20, NFLAME = 8, NGAS = 16;

  function mProd() { return state.a * PROD[state.mode].M * state.b / 100; }
  function vGas() { return state.a * 22.4 * state.b / 100; } // V(CO₂) при разложении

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
    // m(оксида) = n · M · (выход). Наклон прямой = M · выход/100.
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: 800, yStep: 200, xLabel: 'n(оксида), моль', yLabel: 'm, г' });
    if (g.plotW <= 10) return;
    var slope = PROD[state.mode].M * state.b / 100;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(0), g.yOf(0));
    ctx.lineTo(g.xOf(10), g.yOf(clamp(slope * 10, 0, 800)));
    ctx.stroke();
    var nn = clamp(state.a, 0, 10);
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(nn), g.yOf(clamp(mProd(), 0, 800)), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' %';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'n(оксида) = ' + fmt(state.a, 0) + ' моль';
    if ($('lvB')) $('lvB').textContent = 'выход = ' + fmt(state.b, 0) + ' %';
    if ($('lvResult')) {
      if (state.mode === 1) $('lvResult').textContent = 'm(CaO) = ' + fmt(mProd(), 0) + ' г; V(CO₂) = ' + fmt(vGas(), 1) + ' л';
      else $('lvResult').textContent = 'm(' + PROD[state.mode].formula + ') = ' + fmt(mProd(), 0) + ' г';
    }
    if ($('lvEq')) $('lvEq').textContent = EQ[state.mode] || EQ[0];
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.9, 0] });
    if (!lab) return;
    var i, ang, r;
    parts.beaker = lab.addCylinder({ radius: 1.25, height: 2.3, color: 0x94a3b8, opacity: 0.16, x: 0, y: 1.15, z: 0, openEnded: true });
    // исходное твёрдое вещество на дне
    for (i = 0; i < NHEAP; i++) {
      ang = i / NHEAP * Math.PI * 2; r = 0.8 * Math.sqrt(((i % 5) + 1) / 5);
      var p = lab.addSphere({ radius: 0.15, color: 0x1f2937, x: Math.cos(ang) * r, y: 0.16 + (i % 3) * 0.1, z: Math.sin(ang) * r });
      parts.items.push({ mesh: p, base: ang, r: r, y: 0.16 + (i % 3) * 0.1, phase: i });
    }
    // пламя (горение)
    parts.flames = [];
    for (i = 0; i < NFLAME; i++) {
      ang = i / NFLAME * Math.PI * 2; r = 0.55 * Math.sqrt(((i % 4) + 1) / 4);
      var f = lab.addCone({ radius: 0.16, height: 0.6, color: 0xf59e0b, emissive: 0xf97316, x: Math.cos(ang) * r, y: 0.6, z: Math.sin(ang) * r, opacity: 0.9 });
      parts.flames.push({ mesh: f, x: Math.cos(ang) * r, z: Math.sin(ang) * r, y: 0.6, phase: i });
    }
    // пузырьки газа (разложение)
    parts.gas = [];
    for (i = 0; i < NGAS; i++) {
      ang = (i * 2.399) % (Math.PI * 2); r = 0.35 + (i % 4) * 0.16;
      var bub = lab.addSphere({ radius: 0.09, color: 0xcbd5e1, x: Math.cos(ang) * r, y: 0.2, z: Math.sin(ang) * r, opacity: 0.85 });
      parts.gas.push({ mesh: bub, base: ang, r: r, speed: 0.5 + (i % 5) * 0.12, phase: i });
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
    var i, p;
    for (i = 0; i < parts.items.length; i++) {
      p = parts.items[i];
      p.mesh.position.y = p.y + 0.015 * Math.sin(state.animT * 2 + p.phase);
    }
    for (i = 0; i < parts.flames.length; i++) {
      var f = parts.flames[i];
      var onF = state.mode !== 1 && i < Math.max(2, Math.round(state.a / 10 * parts.flames.length));
      f.mesh.visible = onF;
      if (!onF) continue;
      f.mesh.scale.y = 0.7 + 0.4 * Math.abs(Math.sin(state.animT * 7 + f.phase));
      f.mesh.position.y = f.y + 0.06 * Math.sin(state.animT * 9 + f.phase);
    }
    for (i = 0; i < parts.gas.length; i++) {
      var b = parts.gas[i];
      var onG = state.mode === 1;
      b.mesh.visible = onG;
      if (!onG) continue;
      var t = (state.animT * b.speed + b.phase * 0.13) % 1.5;
      b.mesh.position.y = 0.2 + t;
      b.mesh.position.x = Math.cos(b.base + state.animT * 0.6) * b.r;
      b.mesh.position.z = Math.sin(b.base + state.animT * 0.6) * b.r;
      if (b.mesh.material) b.mesh.material.opacity = Math.max(0, 0.85 * (1 - t / 1.5));
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var heapCol = state.mode === 0 ? 0x1f2937 : (state.mode === 1 ? 0xf8fafc : 0xb45309);
    var i;
    for (i = 0; i < parts.items.length; i++) {
      var mat = parts.items[i].mesh.material;
      if (!mat) continue;
      if (state.mode === 2) {
        // медь окисляется в чёрный CuO по мере реакции
        var prog = clamp(state.animT / 6, 0, 1);
        mat.color.setHex(lerpHex(0xb45309, 0x111827, prog));
      } else {
        mat.color.setHex(heapCol);
      }
    }
    for (i = 0; i < parts.gas.length; i++) {
      if (parts.gas[i].mesh.material) parts.gas[i].mesh.material.color.setHex(state.mode === 0 ? 0x60a5fa : 0xe2e8f0);
    }
    animate();
    setLabel(lab, parts.label, MODES[state.mode], 0, 2.85, 0, 0.28);
    var sub = state.mode === 1 ? 'm(CaO) = ' + fmt(mProd(), 0) + ' г, V(CO₂) = ' + fmt(vGas(), 1) + ' л'
      : 'm(' + PROD[state.mode].formula + ') = ' + fmt(mProd(), 0) + ' г';
    setLabel(lab, parts.label2, sub, 0, 2.5, 0, 0.26);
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
