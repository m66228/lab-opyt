/* Биология — общие помощники для тем: форматирование, canvas-график, 3D-подписи, пауза, решение. */
(function () {
  'use strict';
  var Bio = {};

  Bio.$ = function (id) { return document.getElementById(id); };

  Bio.fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };

  Bio.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  Bio.cssVar = function (name, fallback) {
    var v = getComputedStyle(document.body).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  };

  Bio.setLabel = function (lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj && holder.text === text) { holder.obj.position.set(x, y, z); return; }
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  };

  Bio.makeGraph = function (id, draw) {
    var canvas = Bio.$(id);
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
        text: Bio.cssVar('--text-muted', '#475569'),
        strong: Bio.cssVar('--text-main', '#0f172a'),
        line: Bio.cssVar('--border-color', '#e2e8f0'),
        surface: Bio.cssVar('--bg-surface', '#ffffff'),
        accent: Bio.cssVar('--accent', '#4f46e5')
      };
      try { draw(ctx, g.w, g.h, c); } catch (err) { /* не ломаем страницу */ }
    };
    size(); g.redraw();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) new MutationObserver(function () { g.redraw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return g;
  };

  Bio.niceStep = function (x) {
    if (!(x > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / p;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  };

  Bio.frame = function (ctx, w, h, o) {
    var c = o.c, padL = 64, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || Bio.niceStep((xMax - xMin) / 4);
    var yStep = o.yStep || Bio.niceStep((yMax - yMin) / 4);
    var xTicks = Math.max(1, Math.floor((xMax - xMin) / xStep + 1e-9));
    var yTicks = Math.max(1, Math.floor((yMax - yMin) / yStep + 1e-9));
    var xOf = function (v) { return padL + ((v - xMin) / (xMax - xMin)) * plotW; };
    var yOf = function (v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; };
    var xFmt = o.xFmt || function (v) { return Bio.fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return Bio.fmt(v, 0); };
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

  Bio.curve = function (ctx, g, x0, x1, fn, color, lw, n) {
    ctx.strokeStyle = color; ctx.lineWidth = lw || 2.5; ctx.beginPath();
    var count = n || 120;
    for (var i = 0; i <= count; i++) {
      var xv = x0 + (x1 - x0) * i / count;
      var px = g.xOf(xv), py = g.yOf(fn(xv));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  Bio.bar = function (ctx, g, x, y, w, color) {
    ctx.fillStyle = color;
    ctx.fillRect(g.xOf(x) - w / 2, g.yOf(y), w, g.yOf(0) - g.yOf(y));
  };

  Bio.seg = function (ctx, g, x0, y0, x1, y1, color, lw) {
    ctx.strokeStyle = color; ctx.lineWidth = lw || 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(x0), g.yOf(y0)); ctx.lineTo(g.xOf(x1), g.yOf(y1)); ctx.stroke();
  };

  Bio.point = function (ctx, g, sx, sy, label, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    if (!label) return;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = color; ctx.textBaseline = 'middle';
    ctx.textAlign = sx > g.padL + g.plotW - 130 ? 'right' : 'left';
    ctx.fillText(label, sx + (sx > g.padL + g.plotW - 130 ? -10 : 10), sy - 16);
  };

  Bio.formula = function (ctx, g, text, color) {
    ctx.fillStyle = color;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(text, g.padL + 8, g.padT + 4);
  };

  Bio.range = function (id, fn) {
    var el = Bio.$(id);
    if (el) el.addEventListener('input', function () { fn(Number(el.value)); });
  };

  Bio.chosen = function (id, fn) {
    var el = Bio.$(id);
    if (el) el.addEventListener('change', function () { fn(el.value); });
  };

  Bio.pause = function (state) {
    var btn = Bio.$('animToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.running = !state.running;
      btn.textContent = state.running ? 'Пауза' : 'Старт';
      btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
    });
  };

  Bio.solution = function () {
    var btn = Bio.$('solutionToggle'), body = Bio.$('solutionBody');
    if (!btn || !body) return;
    btn.addEventListener('click', function () {
      var open = body.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Скрыть решение' : 'Показать решение';
    });
  };

  Bio.animTime = function (t, id) {
    var el = Bio.$(id || 'animTime');
    if (el) el.textContent = 't = ' + Bio.fmt(t, 1) + ' с';
  };

  // Колоколообразная зависимость (используется для температурных оптимумов)
  Bio.bell = function (x, mu, sigma) {
    var d = (x - mu) / sigma;
    return Math.exp(-0.5 * d * d);
  };

  Bio.init = function (fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  };

  window.Bio = Bio;
})();
