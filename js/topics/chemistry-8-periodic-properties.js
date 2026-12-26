/* Химия 8 — Периодичность изменения свойств атомов. */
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

  var MODES = ["радиус", "электроотрицательность", "сравнение"];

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
    // Столбцы: радиус (пм) или ЭО; выбранный столбец выделен
    var EL = [
      { s: 'Li', r: 152, en: 0.98 }, { s: 'Be', r: 112, en: 1.57 }, { s: 'B', r: 85, en: 2.04 },
      { s: 'C', r: 77, en: 2.55 }, { s: 'N', r: 75, en: 3.04 }, { s: 'O', r: 73, en: 3.44 },
      { s: 'F', r: 71, en: 3.98 }, { s: 'Na', r: 186, en: 0.93 }, { s: 'Mg', r: 160, en: 1.31 },
      { s: 'Cl', r: 99, en: 3.16 }
    ];
    var idx = ((Math.round(state.a) - 1) % 10 + 10) % 10;
    var mode = state.mode;
    var byEn = mode === 1;
    var yMax = byEn ? 4.5 : 200;
    var yStep = byEn ? 1 : 50;
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 1, yMin: 0, yMax: yMax, yStep: yStep, xFmt: function () { return ''; }, xLabel: 'элементы', yLabel: byEn ? 'ЭО' : 'радиус, пм' });
    if (g.plotW <= 10) return;
    var bw = g.plotW / 10 * 0.6;
    var y0 = g.yOf(0);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (var i = 0; i < EL.length; i++) {
      var e = EL[i];
      var val = byEn ? e.en : e.r;
      var cx = g.xOf(i + 1);
      var top = g.yOf(Math.min(yMax, val));
      var hot = i === idx;
      // в режиме сравнения высота по радиусу, цвет по ЭО
      if (mode === 2) {
        var t = (e.en - 0.9) / 3.1;
        var rr = Math.round(239 + (59 - 239) * t);
        var gg = Math.round(68 + (130 - 68) * t);
        var bb = Math.round(68 + (246 - 68) * t);
        ctx.fillStyle = 'rgb(' + rr + ',' + gg + ',' + bb + ')';
      } else {
        ctx.fillStyle = hot ? c.accent : '#60a5fa';
      }
      ctx.globalAlpha = hot ? 1 : 0.8;
      var height = mode === 2 ? g.yOf(Math.min(200, e.r)) : top;
      ctx.fillRect(cx - bw / 2, height, bw, y0 - height);
      ctx.globalAlpha = 1;
      if (hot) {
        ctx.strokeStyle = c.strong; ctx.lineWidth = 2;
        ctx.strokeRect(cx - bw / 2, height, bw, y0 - height);
      }
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(e.s, cx, y0 + 6);
    }
  }

  function update() {
    var EL = [
      { s: 'Li', r: 152, en: 0.98 }, { s: 'Be', r: 112, en: 1.57 }, { s: 'B', r: 85, en: 2.04 },
      { s: 'C', r: 77, en: 2.55 }, { s: 'N', r: 75, en: 3.04 }, { s: 'O', r: 73, en: 3.44 },
      { s: 'F', r: 71, en: 3.98 }, { s: 'Na', r: 186, en: 0.93 }, { s: 'Mg', r: 160, en: 1.31 },
      { s: 'Cl', r: 99, en: 3.16 }
    ];
    var idx = ((Math.round(state.a) - 1) % 10 + 10) % 10;
    var e = EL[idx];
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = e.s;
    if ($('lvB')) $('lvB').textContent = 'r = ' + e.r + ' пм';
    if ($('lvResult')) $('lvResult').textContent = 'ЭО = ' + fmt(e.en, 2);
    if ($('lvEq')) $('lvEq').textContent = e.s + ': радиус ' + e.r + ' пм, ЭО = ' + fmt(e.en, 2);
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 7, theta: 0.6, phi: 1.0, target: [0, 0.8, 0] });
    if (!lab) return;

    // Оболочка атома (показывает радиус), ядро и электроны
    parts.shell = lab.addSphere({ radius: 1, color: 0x60a5fa, opacity: 0.18, transparent: true, x: 0, y: 0.8, z: 0 });
    parts.nucleus = lab.addSphere({ radius: 0.16, color: 0xef4444, x: 0, y: 0.8, z: 0 });
    parts.electrons = [];
    for (var i = 0; i < 8; i++) {
      var mesh = lab.addSphere({ radius: 0.09, color: 0x3b82f6, x: 1, y: 0.8, z: 0 });
      parts.electrons.push({ mesh: mesh, base: i / 8 * Math.PI * 2, speed: 1.3 + (i % 3) * 0.4 });
    }
    parts.atomR = 1;
    parts.shellColHex = 0x60a5fa;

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
    var r = parts.atomR * 0.95;
    for (var i = 0; i < parts.electrons.length; i++) {
      var el = parts.electrons[i];
      var a = el.base + state.animT * el.speed;
      el.mesh.position.x = Math.cos(a) * r;
      el.mesh.position.z = Math.sin(a) * r;
      el.mesh.position.y = 0.8;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var EL = [
      { s: 'Li', r: 152, en: 0.98 }, { s: 'Be', r: 112, en: 1.57 }, { s: 'B', r: 85, en: 2.04 },
      { s: 'C', r: 77, en: 2.55 }, { s: 'N', r: 75, en: 3.04 }, { s: 'O', r: 73, en: 3.44 },
      { s: 'F', r: 71, en: 3.98 }, { s: 'Na', r: 186, en: 0.93 }, { s: 'Mg', r: 160, en: 1.31 },
      { s: 'Cl', r: 99, en: 3.16 }
    ];
    var idx = ((Math.round(state.a) - 1) % 10 + 10) % 10;
    var e = EL[idx];
    var fs = 0.8 + state.b * 0.06;
    parts.atomR = (e.r / 200) * 2.2 * fs;
    // Цвет по электроотрицательности: низкая — красный, высокая — синий
    var t = (e.en - 0.9) / 3.1;
    var rr = Math.round(239 + (59 - 239) * t);
    var gg = Math.round(68 + (130 - 68) * t);
    var bb = Math.round(68 + (246 - 68) * t);
    var hex = (rr << 16) | (gg << 8) | bb;
    if (parts.shell) {
      parts.shell.scale.setScalar(parts.atomR);
      if (parts.shell.material) parts.shell.material.color.setHex(hex);
    }
    // в режиме радиуса оболочка заметнее, в режиме ЭО — приглушена
    if (parts.shell && parts.shell.material) parts.shell.material.opacity = state.mode === 0 ? 0.22 : 0.15;
    animate();
    setLabel(lab, parts.label, e.s + ' r=' + e.r + ' пм', 0, 3.0, 0, 0.3);
    setLabel(lab, parts.label2, 'ЭО = ' + fmt(e.en, 2) + ' , ' + (MODES[state.mode] || ''), 0, 2.6, 0, 0.24);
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
