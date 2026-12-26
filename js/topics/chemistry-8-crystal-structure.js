/* Химия 8 — Кристаллическое строение вещества. */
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
  var lab = null, parts = { label: {}, label2: {}, ready: false, objs: [], nodes: [], free: [], builtKey: '' };
  var graph = null;

  var MODES = ["ионная", "молекулярная", "металлическая"];

  // Качественные свойства решёток (условные 0..10): прочность, тепло-/электропроводность, растворимость.
  var PROPS = [
    { strength: 9, conduct: 3, soluble: 9 },   // ионная (NaCl)
    { strength: 2, conduct: 1, soluble: 4 },   // молекулярная (I₂)
    { strength: 5, conduct: 10, soluble: 1 }   // металлическая (Fe)
  ];

  // Размер стороны решётки n×n×n, ограничен 2..5.
  function gridN() { return Math.max(2, Math.min(5, Math.round(state.a))); }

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

  // Удаление всех построенных объектов сцены.
  function clearObjs() {
    if (!lab) return;
    for (var i = 0; i < parts.objs.length; i++) lab.remove(parts.objs[i]);
    parts.objs = []; parts.nodes = []; parts.free = [];
  }

  // Построение решётки n×n×n из сфер в зависимости от типа решётки (mode).
  function buildSystem(n, s) {
    var half = (n - 1) / 2, sp = 0.95 * s;
    var i, j, k;
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        for (k = 0; k < n; k++) {
          var cx = (i - half) * sp, cy = 0.7 + j * sp, cz = (k - half) * sp;
          if (state.mode === 1) {
            // Молекулярная: в узле — двухатомная «молекула» из двух маленьких сфер (лёгкое дрожание).
            var m1 = lab.addSphere({ radius: 0.13, color: 0x8b5cf6, x: cx - 0.15, y: cy, z: cz });
            var m2 = lab.addSphere({ radius: 0.13, color: 0x8b5cf6, x: cx + 0.15, y: cy, z: cz });
            parts.objs.push(m1, m2);
            parts.nodes.push({ mesh: m1, baseX: cx - 0.15, baseY: cy, phase: (i * 3 + j * 5 + k * 7) * 0.6, amp: 0.05 });
            parts.nodes.push({ mesh: m2, baseX: cx + 0.15, baseY: cy, phase: (i * 3 + j * 5 + k * 7) * 0.6 + 1.5, amp: 0.05 });
          } else if (state.mode === 2) {
            // Металлическая: в узле — катион металла.
            var ion = lab.addSphere({ radius: 0.19, color: 0xf59e0b, x: cx, y: cy, z: cz });
            parts.objs.push(ion);
          } else {
            // Ионная: чередование катиона (синий) и аниона (зелёный).
            var col = ((i + j + k) % 2 === 0) ? 0x3b82f6 : 0x22c55e;
            var node = lab.addSphere({ radius: 0.2, color: col, x: cx, y: cy, z: cz });
            parts.objs.push(node);
          }
        }
      }
    }
    // Металлическая: свободные электроны, хаотично движущиеся между узлами (электропроводность).
    if (state.mode === 2) {
      var count = Math.min(70, Math.max(10, n * n * 3));
      var span = n * sp;
      for (i = 0; i < count; i++) {
        var ex = (Math.random() - 0.5) * span;
        var ey = 0.7 + Math.random() * (n - 1) * sp;
        var ez = (Math.random() - 0.5) * span;
        var em = lab.addSphere({ radius: 0.07, color: 0xfacc15, x: ex, y: ey, z: ez, emissive: 0xfacc15 });
        parts.objs.push(em);
        parts.free.push({
          mesh: em, x0: ex, y0: ey, z0: ez,
          s1: 0.8 + Math.random() * 1.5, s2: 0.8 + Math.random() * 1.5, s3: 0.8 + Math.random() * 1.5,
          p1: Math.random() * 6.28, p2: Math.random() * 6.28, p3: Math.random() * 6.28
        });
      }
    }
  }

  function drawGraph(ctx, w, h, c) {
    // Столбцы качественных свойств для выбранного типа решётки.
    var p = PROPS[state.mode] || PROPS[0];
    var items = [
      { v: p.strength, color: 0x3b82f6, cat: 'прочность' },
      { v: p.conduct, color: 0x22c55e, cat: 'проводимость' },
      { v: p.soluble, color: 0xf59e0b, cat: 'растворимость' }
    ];
    var yMax = 10;
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 3, xStep: 1, yMin: 0, yMax: yMax, yStep: 2,
      xLabel: 'свойство', yLabel: 'качество (усл.)', xFmt: function () { return ''; }
    });
    if (g.plotW <= 10) return;
    var slot = g.plotW / items.length, bw = slot * 0.45, i, cx, top, base;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (i = 0; i < items.length; i++) {
      cx = g.padL + slot * (i + 0.5);
      top = g.yOf(Math.min(yMax, items[i].v)); base = g.yOf(0);
      ctx.fillStyle = '#' + ('000000' + items[i].color.toString(16)).slice(-6);
      ctx.fillRect(cx - bw / 2, top, bw, base - top);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(items[i].v, 0), cx, top - 4);
      ctx.textBaseline = 'top';
      ctx.fillText(items[i].cat, cx, base + 8);
    }
  }

  function update() {
    var n = gridN();
    var type = MODES[state.mode] || '—';
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = type;
    if ($('lvA')) $('lvA').textContent = 'решётка ' + n + '×' + n + '×' + n;
    if ($('lvB')) $('lvB').textContent = 'тип: ' + type;
    if ($('lvResult')) $('lvResult').textContent = 'узлов: ' + (n * n * n);
    if ($('lvEq')) $('lvEq').textContent = state.mode === 0 ? 'ионная (NaCl)' : (state.mode === 1 ? 'молекулярная (I₂)' : 'металлическая (Fe)');
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.7, 0] });
    if (!lab) return;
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
    var i;
    // Молекулярная решётка: лёгкое дрожание узлов.
    for (i = 0; i < parts.nodes.length; i++) {
      var nd = parts.nodes[i];
      nd.mesh.position.y = nd.baseY + nd.amp * Math.sin(state.animT * 6 + nd.phase);
      nd.mesh.position.x = nd.baseX + nd.amp * Math.cos(state.animT * 6 + nd.phase);
    }
    // Металлическая решётка: хаотичное движение свободных электронов.
    for (i = 0; i < parts.free.length; i++) {
      var e = parts.free[i];
      e.mesh.position.x = e.x0 + 0.5 * Math.sin(state.animT * e.s1 + e.p1);
      e.mesh.position.y = e.y0 + 0.4 * Math.sin(state.animT * e.s2 + e.p2);
      e.mesh.position.z = e.z0 + 0.5 * Math.sin(state.animT * e.s3 + e.p3);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var n = gridN();
    var s = 0.7 + state.b * 0.05;
    var key = state.mode + ':' + n + ':' + state.b;
    if (key !== parts.builtKey) {
      clearObjs();
      buildSystem(n, s);
      parts.builtKey = key;
    }
    animate();
    var topY = 0.7 + (n - 1) * 0.95 * s + 0.9;
    setLabel(lab, parts.label, (MODES[state.mode] || 'решётка') + ' решётка, узлов ' + (n * n * n), 0, topY, 0, 0.3);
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
