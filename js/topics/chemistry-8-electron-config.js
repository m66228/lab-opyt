/* Химия 8 — Электронные конфигурации атомов (1–3 периоды). */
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
  var state = { mode: 0, a: 1, b: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;

  var MODES = ["H–He", "Li–Ne", "Na–Ar"];

  // Число элементов в выбранной группе (H–He — 2, Li–Ne и Na–Ar — по 8)
  function modeLen() { return state.mode === 0 ? 2 : 8; }
  function applyMode() {
    var len = modeLen();
    var el = $('rA');
    if (el) { el.min = '1'; el.max = String(len); el.step = '1'; }
    state.a = Math.max(1, Math.min(len, Math.round(state.a)));
    if (el) el.value = String(state.a);
  }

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
    // Число электронов на 1, 2 и 3 слое
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 3, xStep: 3, yMin: 0, yMax: 8, yStep: 2, xFmt: function () { return ''; }, xLabel: 'слои', yLabel: 'число e⁻' });
    if (g.plotW <= 10) return;
    var m = state.mode;
    var start = m === 0 ? 1 : (m === 1 ? 3 : 11);
    var len = m === 0 ? 2 : 8;
    var a = Math.max(1, Math.min(len, Math.round(state.a)));
    var Z = start + (a - 1);
    var s1 = Math.min(Z, 2);
    var s2 = Math.min(Math.max(Z - 2, 0), 8);
    var s3 = Math.min(Math.max(Z - 10, 0), 8);
    var vals = [s1, s2, s3];
    var cols = ['#22c55e', '#3b82f6', '#f59e0b'];
    var bw = g.plotW / 3 * 0.44;
    var y0 = g.yOf(0);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (var i = 0; i < vals.length; i++) {
      var cx = g.xOf(i + 0.5);
      var top = g.yOf(Math.min(8, vals[i]));
      ctx.fillStyle = cols[i];
      ctx.fillRect(cx - bw / 2, top, bw, y0 - top);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('слой ' + (i + 1), cx, y0 + 6);
      ctx.fillStyle = c.text; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(vals[i], 0), cx, top - 3);
    }
  }

  function update() {
    applyMode();
    var SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'];
    var m = state.mode;
    var start = m === 0 ? 1 : (m === 1 ? 3 : 11);
    var len = m === 0 ? 2 : 8;
    var a = Math.max(1, Math.min(len, Math.round(state.a)));
    var Z = start + (a - 1);
    var s1 = Math.min(Z, 2);
    var s2 = Math.min(Math.max(Z - 2, 0), 8);
    var s3 = Math.min(Math.max(Z - 10, 0), 8);
    var sym = SYM[Math.max(0, Math.min(17, Z - 1))];
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[m] || '—';
    if ($('lvA')) $('lvA').textContent = sym + ' (Z=' + Z + ')';
    if ($('lvB')) $('lvB').textContent = 'слои: ' + s1 + ', ' + s2 + ', ' + s3;
    if ($('lvResult')) $('lvResult').textContent = 'электронов = ' + Z;
    if ($('lvEq')) $('lvEq').textContent = 'распределение по слоям: ' + s1 + ' | ' + s2 + ' | ' + s3 + ' ; валентных = ' + (s3 > 0 ? s3 : (s2 > 0 ? s2 : s1));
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

    // Три концентрических кольца-слоя
    for (var o = 0; o < parts.baseR.length; o++) {
      parts.rings.push(lab.addTorus({ radius: parts.baseR[o], tube: 0.02, color: 0x93c5fd, opacity: 0.55, x: 0, y: 0.8, z: 0, rx: Math.PI / 2 }));
    }

    // Электроны: до 8 на каждом кольце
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
    var fs = 0.8 + state.b * 0.06;
    for (var i = 0; i < parts.electrons.length; i++) {
      var el = parts.electrons[i];
      var r = parts.baseR[el.ring] * fs;
      var a = el.base + state.animT * el.speed;
      el.mesh.position.x = Math.cos(a) * r;
      el.mesh.position.z = Math.sin(a) * r;
      el.mesh.position.y = 0.8;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'];
    var m = state.mode;
    var start = m === 0 ? 1 : (m === 1 ? 3 : 11);
    var len = m === 0 ? 2 : 8;
    var a = Math.max(1, Math.min(len, Math.round(state.a)));
    var Z = start + (a - 1);
    var s1 = Math.min(Z, 2);
    var s2 = Math.min(Math.max(Z - 2, 0), 8);
    var s3 = Math.min(Math.max(Z - 10, 0), 8);
    var cnt = [s1, s2, s3];
    var sym = SYM[Math.max(0, Math.min(17, Z - 1))];
    var fs = 0.8 + state.b * 0.06;
    var accent = m === 0 ? 0x22c55e : (m === 1 ? 0x3b82f6 : 0xf59e0b);
    var i;
    for (i = 0; i < parts.rings.length; i++) {
      parts.rings[i].scale.setScalar(fs);
      if (parts.rings[i].material) parts.rings[i].material.color.setHex(i === cnt.length - 1 ? accent : 0x93c5fd);
    }
    for (i = 0; i < parts.electrons.length; i++) {
      var pos = i % 8;
      parts.electrons[i].mesh.visible = pos < cnt[parts.electrons[i].ring];
    }
    // Ядро чуть крупнее для тяжёлых элементов
    if (parts.nucleus) parts.nucleus.scale.setScalar(1 + Z * 0.03);
    animate();
    setLabel(lab, parts.label, sym + ' : ' + s1 + '|' + s2 + '|' + s3, 0, 3.1, 0, 0.3);
    setLabel(lab, parts.label2, 'Z = ' + Z + ' , ' + (MODES[m] || '') + ' , масштаб ×' + fmt(fs, 2), 0, 2.7, 0, 0.24);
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
