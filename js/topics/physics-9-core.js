/* Физика 9 — общие помощники для тем: форматирование, canvas-график, подписи 3D, пауза, решение. */
(function () {
  'use strict';
  var P9 = {};

  P9.$ = function (id) { return document.getElementById(id); };

  P9.fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };

  P9.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  P9.cssVar = function (name, fallback) {
    var v = getComputedStyle(document.body).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  };

  // Подпись в 3D: спрайт пересоздаётся только при изменении текста
  P9.setLabel = function (lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj && holder.text === text) { holder.obj.position.set(x, y, z); return; }
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  };

  // Canvas-график с адаптацией к размеру и теме
  P9.makeGraph = function (id, draw) {
    var canvas = P9.$(id);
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
        text: P9.cssVar('--text-muted', '#475569'),
        strong: P9.cssVar('--text-main', '#0f172a'),
        line: P9.cssVar('--border-color', '#e2e8f0'),
        surface: P9.cssVar('--bg-surface', '#ffffff'),
        accent: P9.cssVar('--accent', '#4f46e5')
      };
      try { draw(ctx, g.w, g.h, c); } catch (err) { /* не ломаем страницу */ }
    };
    size(); g.redraw();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) new MutationObserver(function () { g.redraw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return g;
  };

  P9.niceStep = function (x) {
    if (!(x > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / p;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  };

  // Оси и сетка. Возвращает геометрию и перевод координат
  P9.frame = function (ctx, w, h, o) {
    var c = o.c, padL = 64, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || P9.niceStep((xMax - xMin) / 4);
    var yStep = o.yStep || P9.niceStep((yMax - yMin) / 4);
    var xTicks = Math.max(1, Math.floor((xMax - xMin) / xStep + 1e-9));
    var yTicks = Math.max(1, Math.floor((yMax - yMin) / yStep + 1e-9));
    var xOf = function (v) { return padL + ((v - xMin) / (xMax - xMin)) * plotW; };
    var yOf = function (v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; };
    var xFmt = o.xFmt || function (v) { return P9.fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return P9.fmt(v, 0); };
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
  };

  P9.curve = function (ctx, g, x0, x1, fn, color, lw, n) {
    ctx.strokeStyle = color; ctx.lineWidth = lw || 2.5; ctx.beginPath();
    var count = n || 100;
    for (var i = 0; i <= count; i++) {
      var xv = x0 + (x1 - x0) * i / count;
      var px = g.xOf(xv), py = g.yOf(fn(xv));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  P9.seg = function (ctx, g, x0, y0, x1, y1, color, lw) {
    ctx.strokeStyle = color; ctx.lineWidth = lw || 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(x0), g.yOf(y0)); ctx.lineTo(g.xOf(x1), g.yOf(y1)); ctx.stroke();
  };

  P9.point = function (ctx, g, sx, sy, label, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    if (!label) return;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = color; ctx.textBaseline = 'middle';
    ctx.textAlign = sx > g.padL + g.plotW - 130 ? 'right' : 'left';
    ctx.fillText(label, sx + (sx > g.padL + g.plotW - 130 ? -10 : 10), sy - 16);
  };

  P9.formula = function (ctx, g, text, color) {
    ctx.fillStyle = color;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(text, g.padL + 8, g.padT + 4);
  };

  P9.range = function (id, fn) {
    var el = P9.$(id);
    if (el) el.addEventListener('input', function () { fn(Number(el.value)); });
  };

  P9.chosen = function (id, fn) {
    var el = P9.$(id);
    if (el) el.addEventListener('change', function () { fn(el.value); });
  };

  P9.pause = function (state) {
    var btn = P9.$('animToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.running = !state.running;
      btn.textContent = state.running ? 'Пауза' : 'Старт';
      btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
    });
  };

  P9.solution = function () {
    var btn = P9.$('solutionToggle'), body = P9.$('solutionBody');
    if (!btn || !body) return;
    btn.addEventListener('click', function () {
      var open = body.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Скрыть решение' : 'Показать решение';
    });
  };

  P9.animTime = function (t, id) {
    var el = P9.$(id || 'animTime');
    if (el) el.textContent = 't = ' + P9.fmt(t, 1) + ' с';
  };

  P9.init = function (fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  };

  window.Phys9 = P9;
})();
