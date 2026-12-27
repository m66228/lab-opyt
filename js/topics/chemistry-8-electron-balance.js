/* Химия 8 — Метод электронного баланса. */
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
  var lab = null, parts = { label: {}, label2: {}, red: [], ox: [], electrons: [], ready: false, items: [] };
  var graph = null;

  var MODES = ["подсчёт", "уравнивание", "проверка"];

  // Наибольший общий делитель.
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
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
    // Диаграмма баланса: всего отдано = всего принято = НОК.
    var a = state.a, b = state.b;
    var lcm = a * b / gcd(a, b);
    var coefRed = lcm / a, coefOx = lcm / b;
    var maxV = Math.max(1, lcm);
    var step = Math.max(1, Math.ceil(maxV / 5));
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 2, xStep: 1, yMin: 0, yMax: maxV, yStep: step,
      xLabel: 'общее число электронов', yLabel: 'e⁻',
      xFmt: function () { return ''; }
    });
    if (g.plotW <= 10) return;
    var names = ['всего отдано', 'всего принято'];
    var cols = ['#60a5fa', '#b45309'];
    var cx = [0.5, 1.5];
    var i;
    for (i = 0; i < 2; i++) {
      var x0 = g.xOf(cx[i] - 0.32), x1 = g.xOf(cx[i] + 0.32);
      var y0 = g.yOf(0), y1 = g.yOf(lcm);
      ctx.fillStyle = cols[i];
      ctx.fillRect(x0, y1, x1 - x0, y0 - y1);
      ctx.fillStyle = c.strong;
      ctx.font = '13px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(lcm, 0), (x0 + x1) / 2, y1 - 4);
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(names[i], (x0 + x1) / 2, g.padT + g.plotH + 8);
    }
    var yy = g.yOf(lcm);
    ctx.strokeStyle = c.text; ctx.lineWidth = 1;
    if (ctx.setLineDash) ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(g.xOf(0.12), yy); ctx.lineTo(g.xOf(1.88), yy); ctx.stroke();
    if (ctx.setLineDash) ctx.setLineDash([]);
    ctx.fillStyle = c.text; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillText('НОК=' + fmt(lcm, 0) + '; коэфф.: Восст.×' + fmt(coefRed, 0) + ', Окисл.×' + fmt(coefOx, 0), g.padL, g.padT + 2);
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    var lcm = state.a * state.b / gcd(state.a, state.b);
    var coefRed = lcm / state.a, coefOx = lcm / state.b;
    if ($('lvA')) $('lvA').textContent = 'отдаёт: ' + fmt(state.a, 0) + ' e⁻';
    if ($('lvB')) $('lvB').textContent = 'принимает: ' + fmt(state.b, 0) + ' e⁻';
    if ($('lvResult')) {
      if (state.mode === 0) $('lvResult').textContent = 'НОК = ' + fmt(lcm, 0) + ' (общих e⁻)';
      else if (state.mode === 1) $('lvResult').textContent = 'коэффициенты: Восст.×' + fmt(coefRed, 0) + ', Окисл.×' + fmt(coefOx, 0);
      else $('lvResult').textContent = 'проверка: ' + fmt(coefRed, 0) + '·' + fmt(state.a, 0) + ' = ' + fmt(coefOx, 0) + '·' + fmt(state.b, 0) + ' = ' + fmt(lcm, 0) + ' e⁻ ✓';
    }
    var eq;
    if (state.mode === 0) {
      eq = 'отдано ' + fmt(state.a, 0) + ' e⁻, принято ' + fmt(state.b, 0) + ' e⁻';
    } else if (state.mode === 1) {
      eq = fmt(coefRed, 0) + ' Восст. − ' + fmt(state.a, 0) + 'e⁻ ; ' + fmt(coefOx, 0) + ' Окисл. + ' + fmt(state.b, 0) + 'e⁻';
    } else {
      eq = 'Баланс: ' + fmt(coefRed, 0) + '·' + fmt(state.a, 0) + ' = ' + fmt(coefOx, 0) + '·' + fmt(state.b, 0) + ' = ' + fmt(lcm, 0) + ' e⁻ (сходится)';
    }
    if ($('lvEq')) $('lvEq').textContent = eq;
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.5, 0] });
    if (!lab) return;
    // Группа восстановителей (слева) и окислителей (справа), до 10 частиц.
    parts.red = [];
    parts.ox = [];
    for (var i = 0; i < 10; i++) {
      parts.red.push(lab.addSphere({ radius: 0.17, color: 0x60a5fa, x: -3, y: 1.5, z: 0 }));
      parts.ox.push(lab.addSphere({ radius: 0.17, color: 0xb45309, x: 3, y: 1.5, z: 0 }));
    }
    // Пул жёлтых электронов (до 90 = максимальный НОК для 1..10).
    parts.electrons = [];
    for (var k = 0; k < 90; k++) {
      var lane = k % 5;
      var y = 1.5 + (lane - 2) * 0.34;
      var mesh = lab.addSphere({ radius: 0.1, color: 0xfacc15, emissive: 0x7a4a00, x: -2.4, y: y, z: 0 });
      parts.electrons.push({ mesh: mesh, y: y });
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
    var lcm = state.a * state.b / gcd(state.a, state.b);
    var T = 1.8;
    var startX = -2.4, endX = 2.4;
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      var vis = i < lcm;
      e.mesh.visible = vis;
      if (!vis) continue;
      var u = ((state.animT / T) + i / Math.max(1, lcm)) % 1;
      e.mesh.position.x = startX + (endX - startX) * u;
      e.mesh.position.y = e.y + 0.06 * Math.sin(u * Math.PI);
      e.mesh.position.z = 0.3 * Math.sin(u * Math.PI * 2);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var lcm = state.a * state.b / gcd(state.a, state.b);
    var coefRed = lcm / state.a, coefOx = lcm / state.b;
    var i;
    for (i = 0; i < parts.red.length; i++) {
      var vr = i < coefRed;
      parts.red[i].visible = vr;
      if (vr) parts.red[i].position.y = 1.5 - (coefRed - 1) * 0.16 + i * 0.32;
    }
    for (i = 0; i < parts.ox.length; i++) {
      var vo = i < coefOx;
      parts.ox[i].visible = vo;
      if (vo) parts.ox[i].position.y = 1.5 - (coefOx - 1) * 0.16 + i * 0.32;
    }
    setLabel(lab, parts.label, 'НОК e⁻ = ' + fmt(lcm, 0) + '  (Восст. ×' + fmt(coefRed, 0) + ', Окисл. ×' + fmt(coefOx, 0) + ')', 0, 4.2, 0, 0.30);
    setLabel(lab, parts.label2, 'отдаёт ' + fmt(state.a, 0) + ' e⁻  /  принимает ' + fmt(state.b, 0) + ' e⁻', 0, 3.5, 0, 0.25);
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
