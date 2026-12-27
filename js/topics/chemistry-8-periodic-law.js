/* Химия 8 — Периодический закон. Периодическая система. */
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
  var state = { mode: 0, a: 3, b: 1, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;

  var MODES = ["период", "группа", "сравнение"];

  // Порядковый номер Z по периодам 1..3 и группам 1..8
  var TABLE = {
    1: { 1: ['H', 1], 8: ['He', 2] },
    2: { 1: ['Li', 3], 2: ['Be', 4], 3: ['B', 5], 4: ['C', 6], 5: ['N', 7], 6: ['O', 8], 7: ['F', 9], 8: ['Ne', 10] },
    3: { 1: ['Na', 11], 2: ['Mg', 12], 3: ['Al', 13], 4: ['Si', 14], 5: ['P', 15], 6: ['S', 16], 7: ['Cl', 17], 8: ['Ar', 18] }
  };
  function curP() { return Math.max(1, Math.min(3, Math.round(state.a))); }
  function curG() { return Math.max(1, Math.min(8, Math.round(state.b))); }
  function entryAt(P, G) { return (TABLE[P] || {})[G]; }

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

  function bar(g, ctx, c, cx, value, label, color, hot) {
    var y0 = g.yOf(0);
    var top = g.yOf(Math.min(18, value));
    var w = g.plotW / (g.xMax - g.xMin) * 0.6;
    ctx.globalAlpha = hot ? 1 : 0.85;
    ctx.fillStyle = color;
    ctx.fillRect(cx - w / 2, top, w, y0 - top);
    ctx.globalAlpha = 1;
    if (hot) { ctx.strokeStyle = c.strong; ctx.lineWidth = 2; ctx.strokeRect(cx - w / 2, top, w, y0 - top); }
    if (label) {
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(label, cx, y0 + 6);
    }
  }

  function drawGraph(ctx, w, h, c) {
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    var xFmt = function (v) { return v >= 1 ? String(v) : ''; };
    var g, grp, P, G, entry, grp2, p2;
    if (state.mode === 0) {
      // ПЕРИОД: как меняется Z по группам внутри выбранного периода
      P = curP(); G = curG();
      g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 8, xStep: 1, yMin: 0, yMax: 18, yStep: 3, xFmt: xFmt, xLabel: 'группа', yLabel: 'Z' });
      if (g.plotW <= 10) return;
      for (grp = 1; grp <= 8; grp++) {
        entry = entryAt(P, grp);
        var z = entry ? entry[1] : 0;
        bar(g, ctx, c, g.xOf(grp), z, entry ? entry[0] : '—', entry ? (grp === G ? c.accent : '#60a5fa') : '#cbd5e1', grp === G);
      }
    } else if (state.mode === 1) {
      // ГРУППА: как меняется Z по периодам внутри выбранной группы
      P = curP(); G = curG();
      g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 3, xStep: 1, yMin: 0, yMax: 18, yStep: 3, xFmt: xFmt, xLabel: 'период', yLabel: 'Z' });
      if (g.plotW <= 10) return;
      for (var pp = 1; pp <= 3; pp++) {
        entry = entryAt(pp, G);
        var zp = entry ? entry[1] : 0;
        bar(g, ctx, c, g.xOf(pp), zp, entry ? entry[0] : '—', entry ? (pp === P ? c.accent : '#60a5fa') : '#cbd5e1', pp === P);
      }
    } else {
      // СРАВНЕНИЕ: Z по группам для всех трёх периодов (видна периодичность)
      g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 8, xStep: 1, yMin: 0, yMax: 18, yStep: 3, xFmt: xFmt, xLabel: 'группа', yLabel: 'Z' });
      if (g.plotW <= 10) return;
      var slot = g.plotW / 8, barW = slot * 0.78 / 3;
      var PC = [c.accent, '#22c55e', '#f59e0b'];
      for (grp2 = 1; grp2 <= 8; grp2++) {
        var cx0 = g.xOf(grp2) - slot * 0.39;
        for (p2 = 1; p2 <= 3; p2++) {
          entry = entryAt(p2, grp2);
          if (!entry) continue;
          var zc = Math.min(18, entry[1]);
          var topc = g.yOf(zc), y0c = g.yOf(0);
          var bcx = cx0 + barW * (p2 - 0.5);
          ctx.globalAlpha = 0.9; ctx.fillStyle = PC[p2 - 1];
          ctx.fillRect(bcx - barW / 2, topc, barW, y0c - topc);
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText('гр.' + grp2, g.xOf(grp2), g.yOf(0) + 6);
      }
      ctx.fillStyle = c.text; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText('I период', g.xOf(0.4), 4);
      ctx.fillStyle = '#22c55e'; ctx.fillText('II период', g.xOf(0.4), 18);
      ctx.fillStyle = '#f59e0b'; ctx.fillText('III период', g.xOf(0.4), 32);
    }
  }

  function update() {
    var P = curP(), G = curG();
    var entry = entryAt(P, G);
    var sym = entry ? entry[0] : '—';
    var Z = entry ? entry[1] : 0;
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'период ' + P;
    if ($('lvB')) $('lvB').textContent = 'группа ' + G;
    if (state.mode === 0) {
      // диапазон Z по группам выбранного периода
      var lo = null, hi = null, names = [];
      for (var i = 1; i <= 8; i++) { var e = entryAt(P, i); if (e) { if (lo == null) lo = e[1]; hi = e[1]; names.push(e[0]); } }
      if ($('lvResult')) $('lvResult').textContent = 'период ' + P + ': Z = ' + fmt(lo, 0) + '…' + fmt(hi, 0) + ' (' + names.join('·') + ')';
      if ($('lvEq')) $('lvEq').textContent = 'в периоде Z растёт на 1 при переходе к соседней группе → элемент ' + sym;
    } else if (state.mode === 1) {
      var lo2 = null, hi2 = null, names2 = [];
      for (var p = 1; p <= 3; p++) { var e2 = entryAt(p, G); if (e2) { if (lo2 == null) lo2 = e2[1]; hi2 = e2[1]; names2.push(e2[0]); } }
      if ($('lvResult')) $('lvResult').textContent = 'группа ' + G + ': Z = ' + fmt(lo2, 0) + '…' + fmt(hi2, 0) + ' (' + names2.join('·') + ')';
      if ($('lvEq')) $('lvEq').textContent = 'в группе Z растёт скачками при переходе к следующему периоду → элемент ' + sym;
    } else {
      if ($('lvResult')) $('lvResult').textContent = 'элемент ' + sym + ' (Z=' + Z + ') в периоде ' + P + ', группе ' + G;
      if ($('lvEq')) $('lvEq').textContent = 'свойства периодически повторяются: Z = период ' + P + ' · группа ' + G;
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.6, phi: 1.05, target: [0, 0.8, 0] });
    if (!lab) return;

    parts.nucleus = lab.addSphere({ radius: 0.3, color: 0xef4444, x: 0, y: 0.8, z: 0 });
    parts.rings = [];
    parts.electrons = [];
    parts.baseR = [0.9, 1.4, 1.9];

    for (var o = 0; o < parts.baseR.length; o++) {
      parts.rings.push(lab.addTorus({ radius: parts.baseR[o], tube: 0.02, color: 0x93c5fd, opacity: 0.55, x: 0, y: 0.8, z: 0, rx: Math.PI / 2 }));
    }
    for (var ring = 0; ring < 3; ring++) {
      for (var k = 0; k < 8; k++) {
        var mesh = lab.addSphere({ radius: 0.1, color: 0x3b82f6, x: parts.baseR[ring], y: 0.8, z: 0 });
        parts.electrons.push({ mesh: mesh, ring: ring, base: k / 8 * Math.PI * 2, speed: 1.1 + ring * 0.35 });
      }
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
    for (var i = 0; i < parts.electrons.length; i++) {
      var el = parts.electrons[i];
      var a = el.base + state.animT * el.speed;
      el.mesh.position.x = Math.cos(a) * parts.baseR[el.ring];
      el.mesh.position.z = Math.sin(a) * parts.baseR[el.ring];
      el.mesh.position.y = 0.8;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var P = curP(), G = curG();
    var entry = entryAt(P, G);
    var sym = entry ? entry[0] : '—';
    var Z = entry ? entry[1] : 0;
    var s1 = Math.min(Z, 2);
    var s2 = Math.min(Math.max(Z - 2, 0), 8);
    var s3 = Math.min(Math.max(Z - 10, 0), 8);
    var cnt = [s1, s2, s3];
    var accent = state.mode === 0 ? 0x22c55e : (state.mode === 1 ? 0x3b82f6 : 0xf59e0b);
    var i;
    for (i = 0; i < parts.rings.length; i++) {
      parts.rings[i].visible = Z > 0;
      if (parts.rings[i].material) parts.rings[i].material.color.setHex(i === 2 ? accent : 0x93c5fd);
    }
    for (i = 0; i < parts.electrons.length; i++) {
      var pos = i % 8;
      parts.electrons[i].mesh.visible = Z > 0 && pos < cnt[parts.electrons[i].ring];
    }
    if (parts.nucleus) {
      parts.nucleus.visible = Z > 0;
      parts.nucleus.scale.setScalar(Z > 0 ? 1 + Z * 0.03 : 1);
    }
    animate();
    setLabel(lab, parts.label, sym + ' (Z=' + Z + ')', 0, 3.1, 0, 0.3);
    setLabel(lab, parts.label2, 'период ' + P + ', группа ' + G + ' , ' + (MODES[state.mode] || ''), 0, 2.7, 0, 0.24);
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
