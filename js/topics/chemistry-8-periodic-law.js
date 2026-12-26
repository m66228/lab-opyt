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
  var state = { mode: 0, a: 5, b: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;

  var MODES = ["период", "группа", "сравнение"];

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
    // Порядковый номер Z по группам 1..8 для выбранного периода
    var TABLE = {
      1: { 1: ['H', 1], 8: ['He', 2] },
      2: { 1: ['Li', 3], 2: ['Be', 4], 3: ['B', 5], 4: ['C', 6], 5: ['N', 7], 6: ['O', 8], 7: ['F', 9], 8: ['Ne', 10] },
      3: { 1: ['Na', 11], 2: ['Mg', 12], 3: ['Al', 13], 4: ['Si', 14], 5: ['P', 15], 6: ['S', 16], 7: ['Cl', 17], 8: ['Ar', 18] }
    };
    var P = Math.max(1, Math.min(3, Math.round(state.a)));
    var G = Math.max(1, Math.min(8, Math.round(state.b)));
    var row = TABLE[P] || {};
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 8, xStep: 1, yMin: 0, yMax: 18, yStep: 3, xLabel: 'группа', yLabel: 'Z' });
    if (g.plotW <= 10) return;
    var bw = g.plotW / 8 * 0.6;
    var y0 = g.yOf(0);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (var grp = 1; grp <= 8; grp++) {
      var entry = row[grp];
      var z = entry ? entry[1] : 0;
      var cx = g.xOf(grp);
      var top = g.yOf(Math.min(18, z));
      var hot = grp === G;
      ctx.globalAlpha = hot ? 1 : 0.7;
      ctx.fillStyle = entry ? (hot ? c.accent : '#60a5fa') : '#cbd5e1';
      ctx.fillRect(cx - bw / 2, top, bw, y0 - top);
      ctx.globalAlpha = 1;
      if (hot) {
        ctx.strokeStyle = c.strong; ctx.lineWidth = 2;
        ctx.strokeRect(cx - bw / 2, top, bw, y0 - top);
      }
      if (entry) {
        ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(entry[0], cx, y0 + 6);
        ctx.fillStyle = c.text; ctx.textBaseline = 'bottom';
        ctx.fillText(fmt(z, 0), cx, top - 3);
      } else {
        ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText('—', cx, y0 + 6);
      }
    }
  }

  function update() {
    var TABLE = {
      1: { 1: ['H', 1], 8: ['He', 2] },
      2: { 1: ['Li', 3], 2: ['Be', 4], 3: ['B', 5], 4: ['C', 6], 5: ['N', 7], 6: ['O', 8], 7: ['F', 9], 8: ['Ne', 10] },
      3: { 1: ['Na', 11], 2: ['Mg', 12], 3: ['Al', 13], 4: ['Si', 14], 5: ['P', 15], 6: ['S', 16], 7: ['Cl', 17], 8: ['Ar', 18] }
    };
    var P = Math.max(1, Math.min(3, Math.round(state.a)));
    var G = Math.max(1, Math.min(8, Math.round(state.b)));
    var row = TABLE[P] || {};
    var entry = row[G];
    var sym = entry ? entry[0] : '—';
    var Z = entry ? entry[1] : 0;
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'период ' + P;
    if ($('lvB')) $('lvB').textContent = 'группа ' + G;
    if ($('lvResult')) $('lvResult').textContent = 'Элемент: ' + sym + (entry ? ' (Z=' + Z + ')' : ' (нет элемента)');
    if ($('lvEq')) $('lvEq').textContent = 'период ' + P + ', группа ' + G + ' → ' + sym;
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
    var TABLE = {
      1: { 1: ['H', 1], 8: ['He', 2] },
      2: { 1: ['Li', 3], 2: ['Be', 4], 3: ['B', 5], 4: ['C', 6], 5: ['N', 7], 6: ['O', 8], 7: ['F', 9], 8: ['Ne', 10] },
      3: { 1: ['Na', 11], 2: ['Mg', 12], 3: ['Al', 13], 4: ['Si', 14], 5: ['P', 15], 6: ['S', 16], 7: ['Cl', 17], 8: ['Ar', 18] }
    };
    var P = Math.max(1, Math.min(3, Math.round(state.a)));
    var G = Math.max(1, Math.min(8, Math.round(state.b)));
    var entry = (TABLE[P] || {})[G];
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
