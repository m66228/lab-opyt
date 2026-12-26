/* Химия 8 — Ряд активности металлов. */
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
  var lab = null, parts = { label: {}, label2: {}, ready: false, piece: null, bubbles: [] };
  var graph = null;

  var MODES = ["активный металл", "средний металл", "малоактивный"];
  // списки металлов по группам активности: [символ, условная активность]
  var GROUPS = [
    [["K", 4.0], ["Ca", 3.6], ["Na", 3.3], ["Mg", 3.0]],
    [["Al", 2.6], ["Zn", 2.2], ["Fe", 1.8]],
    [["Cu", 1.2], ["Ag", 0.7], ["Au", 0.3]]
  ];
  // цвет металла для 3D-модели
  var METAL_COLORS = {
    K: 0x94a3b8, Ca: 0xd1d5db, Na: 0xcbd5e1, Mg: 0xe5e7eb,
    Al: 0xd4d4d8, Zn: 0x9ca3af, Fe: 0x71717a,
    Cu: 0xc2703a, Ag: 0xc0c6cc, Au: 0xd4af37
  };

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

  // список металлов текущего режима
  function currentGroup() { return GROUPS[state.mode] || GROUPS[0]; }
  // индекс выбранного металла
  function currentIndex() {
    var list = currentGroup();
    var i = (state.a - 1) % list.length;
    if (i < 0) i += list.length;
    return i;
  }

  function drawGraph(ctx, w, h, c) {
    var list = currentGroup();
    var n = list.length;
    var idx = currentIndex();
    var g = frame(ctx, w, h, {
      c: c, xMin: -0.5, xMax: n - 0.5, xStep: 1, yMin: 0, yMax: 5, yStep: 1,
      xLabel: 'металл', yLabel: 'активность',
      xFmt: function (v) { var i = Math.round(v); return (i >= 0 && i < n) ? list[i][0] : ''; }
    });
    if (g.plotW <= 10) return;
    var bw = (g.plotW / n) * 0.5;
    for (var i = 0; i < n; i++) {
      var val = list[i][1];
      var cx = g.xOf(i), top = g.yOf(val), bot = g.yOf(0);
      var sel = (i === idx);
      ctx.globalAlpha = sel ? 1 : 0.5;
      ctx.fillStyle = sel ? c.accent : '#f59e0b';
      ctx.fillRect(cx - bw / 2, top, bw, bot - top);
      ctx.globalAlpha = 1;
      if (sel) {
        ctx.strokeStyle = c.strong; ctx.lineWidth = 2;
        ctx.strokeRect(cx - bw / 2, top, bw, bot - top);
        ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText(fmt(val, 1), cx, top - 4);
      }
    }
  }

  function update() {
    var list = currentGroup();
    var met = list[currentIndex()][0];
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = met;
    if ($('lvB')) $('lvB').textContent = 'тип: ' + (MODES[state.mode] || '—');
    if ($('lvResult')) $('lvResult').textContent = state.mode === 2
      ? 'с кислотами не реагирует (кроме NO₃⁻)'
      : 'вытесняет водород из кислот';
    if ($('lvEq')) $('lvEq').textContent = state.mode === 2
      ? (met + ' + HCl → нет реакции')
      : 'Me + 2HCl → MeCl₂ + H₂↑';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.05, target: [0, 1.2, 0] });
    if (!lab) return;

    // стеклянный стакан (прозрачный цилиндр без дна и крышки)
    lab.addCylinder({ radius: 1.1, radiusTop: 1.1, radiusBottom: 1.1, height: 2.4, color: 0xbfdbfe, opacity: 0.16, x: 0, y: 1.2, z: 0, openEnded: true });
    // кислота (голубая жидкость)
    lab.addCylinder({ radius: 1.0, radiusTop: 1.0, radiusBottom: 1.0, height: 1.5, color: 0x38bdf8, opacity: 0.35, x: 0, y: 0.95, z: 0 });

    // кусочек металла на дне
    parts.piece = lab.addBox({ width: 0.7, height: 0.35, depth: 0.7, color: 0x94a3b8, x: 0, y: 0.45, z: 0 });

    // пузырьки водорода
    for (var i = 0; i < 14; i++) {
      var ang = i * 2.399;
      var rr = 0.15 + (i % 5) * 0.16;
      var bx = Math.cos(ang) * rr;
      var bz = Math.sin(ang) * rr;
      var m = lab.addSphere({ radius: 0.06 + (i % 3) * 0.02, color: 0xe0f2fe, opacity: 0.85, x: bx, y: 0.5, z: bz });
      parts.bubbles.push({ mesh: m, x: bx, z: bz, phase: (i * 0.37) % 1, speed: 0.5 + (i % 4) * 0.15 });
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
    var top = 1.7; // поверхность кислоты
    for (var i = 0; i < parts.bubbles.length; i++) {
      var b = parts.bubbles[i];
      if (!b.mesh.visible) continue;
      var t = (state.animT * b.speed + b.phase) % 1;
      b.mesh.position.y = 0.45 + t * (top - 0.45);
      b.mesh.position.z = b.z + 0.06 * Math.sin(state.animT * 3 + b.phase * 6);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var list = currentGroup();
    var met = list[currentIndex()][0];

    // цвет и размер кусочка металла
    if (parts.piece) {
      parts.piece.material.color.setHex(METAL_COLORS[met] || 0x94a3b8);
      parts.piece.scale.setScalar(0.7 + state.b * 0.06);
    }

    // пузырьки: много для активного, мало для среднего, нет для малоактивного
    var showBubbles = state.mode !== 2;
    var count = state.mode === 0 ? parts.bubbles.length : Math.min(parts.bubbles.length, 6);
    for (var i = 0; i < parts.bubbles.length; i++) {
      parts.bubbles[i].mesh.visible = showBubbles && i < count;
    }

    setLabel(lab, parts.label, met, 0, 2.95, 0, 0.3);
    setLabel(lab, parts.label2, state.mode === 2 ? 'реакции нет' : 'H₂↑', -1.7, 2.2, 0, 0.28);
    if (parts.label2.obj) parts.label2.obj.visible = showBubbles;

    animate();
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
