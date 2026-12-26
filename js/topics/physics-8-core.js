/* ==========================================================================
   Физика 8 класс — общий помощник для тем (окно физики 8).
   Форматирование чисел, canvas-график с адаптацией, оси, маркер, пауза,
   раскрытие решения, движение точки по ломаной траектории.
   ========================================================================== */
(function () {
  'use strict';

  var P8 = {};

  P8.$ = function (id) { return document.getElementById(id); };

  P8.fmt = function (value, digits) {
    if (!isFinite(value)) return '—';
    var d = digits == null ? 2 : digits;
    var s = value.toFixed(d);
    if (s.indexOf('.') !== -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };

  // Число в виде a·10^n (для зарядов и больших величин)
  P8.sci = function (value, digits) {
    if (!isFinite(value) || value === 0) return '0';
    var d = digits == null ? 2 : digits;
    var exp = Math.floor(Math.log(Math.abs(value)) / Math.LN10);
    var mant = value / Math.pow(10, exp);
    var ms = P8.fmt(mant, d);
    if (ms === '10') { ms = '1'; exp += 1; }
    var sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    var sign = exp < 0 ? '⁻' : '';
    var es = String(Math.abs(exp)).split('').map(function (ch) { return sup[Number(ch)]; }).join('');
    return ms + '·10' + sign + es;
  };

  P8.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  P8.cssVar = function (name, fallback) {
    var v = getComputedStyle(document.body).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  };

  P8.niceStep = function (x) {
    if (!(x > 0)) return 1;
    var pow = Math.pow(10, Math.floor(Math.log(x) / Math.LN10));
    var f = x / pow;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * pow;
  };

  // Подпись в 3D: обновляется только при изменении текста
  P8.setLabel = function (lab, holder, text, x, y, z, height) {
    if (!lab) return;
    if (holder.obj && holder.text === text) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: height || 0.3 });
  };

  // Ползунок: событие input
  P8.range = function (id, fn) {
    var el = P8.$(id);
    if (el) el.addEventListener('input', function () { fn(Number(el.value)); });
  };

  // Список: событие change
  P8.select = function (id, fn) {
    var el = P8.$(id);
    if (el) el.addEventListener('change', function () { fn(el.value); });
  };

  // Кнопка Старт/Пауза
  P8.pause = function (state, id) {
    var btn = P8.$(id || 'animToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.running = !state.running;
      btn.textContent = state.running ? 'Пауза' : 'Старт';
      btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
    });
  };

  // Кнопка раскрытия решения
  P8.solution = function () {
    var btn = P8.$('solutionToggle');
    var body = P8.$('solutionBody');
    if (!btn || !body) return;
    btn.addEventListener('click', function () {
      var open = body.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Скрыть решение' : 'Показать решение';
    });
  };

  // Текст времени анимации
  P8.animTime = function (id, t) {
    var el = P8.$(id || 'animTime');
    if (el) el.textContent = 't = ' + P8.fmt(t, 1) + ' с';
  };

  // Canvas-график: адаптация размера, тема, перерисовка
  // draw(ctx, w, h, colors) вызывается при старте, resize и смене темы
  P8.graph = function (canvasId, draw) {
    var canvas = P8.$(canvasId);
    if (!canvas) return null;
    var wrap = canvas.parentElement;
    var g = { canvas: canvas, wrap: wrap, w: 0, h: 0 };

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = wrap.clientWidth || 480;
      var hh = wrap.clientHeight || 260;
      g.w = w;
      g.h = hh;
      g.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(hh * dpr);
      return dpr;
    }

    g.redraw = function () {
      if (!g.w) return;
      var ctx = canvas.getContext('2d');
      ctx.setTransform(g.dpr || 1, 0, 0, g.dpr || 1, 0, 0);
      ctx.clearRect(0, 0, g.w, g.h);
      var colors = {
        text: P8.cssVar('--text-muted', '#475569'),
        strong: P8.cssVar('--text-main', '#0f172a'),
        line: P8.cssVar('--border-color', '#e2e8f0'),
        surface: P8.cssVar('--bg-surface', '#ffffff'),
        accent: P8.cssVar('--accent', '#4f46e5')
      };
      try { draw(ctx, g.w, g.h, colors); } catch (err) { /* не ломаем страницу */ }
    };

    size();
    g.redraw();
    if (window.ResizeObserver) {
      new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    }
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) {
      new MutationObserver(function () { g.redraw(); })
        .observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    return g;
  };

  // Оси и сетка графика. Возвращает геометрию и функции перевода координат
  P8.frame = function (ctx, w, h, o) {
    var c = o.colors;
    var padL = o.padL != null ? o.padL : 62;
    var padR = o.padR != null ? o.padR : 20;
    var padT = o.padT != null ? o.padT : 22;
    var padB = o.padB != null ? o.padB : 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || P8.niceStep((xMax - xMin) / 4);
    var yStep = o.yStep || P8.niceStep((yMax - yMin) / 4);
    var xTicks = Math.max(1, Math.floor((xMax - xMin) / xStep + 1e-9));
    var yTicks = Math.max(1, Math.floor((yMax - yMin) / yStep + 1e-9));
    var xOf = function (v) { return padL + ((v - xMin) / (xMax - xMin)) * plotW; };
    var yOf = function (v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; };
    var xFmt = o.xFmt || function (v) { return P8.fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return P8.fmt(v, 0); };
    var i, val, x, y;

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    for (i = 0; i <= yTicks; i++) {
      val = yMin + i * yStep;
      y = yOf(val);
      ctx.strokeStyle = c.line;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(yFmt(val), padL - 8, y);
    }
    for (i = 0; i <= xTicks; i++) {
      val = xMin + i * xStep;
      x = xOf(val);
      ctx.strokeStyle = c.line;
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(xFmt(val), x, padT + plotH + 8);
    }

    ctx.strokeStyle = c.text; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH); ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(o.xLabel || '', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillText(o.yLabel || '', padL + plotW, 2);

    return {
      xOf: xOf, yOf: yOf, xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax,
      padL: padL, padR: padR, padT: padT, padB: padB, plotW: plotW, plotH: plotH
    };
  };

  // Кривая по функции y = fn(x)
  P8.curve = function (ctx, g, x0, x1, fn, c, n) {
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    var count = n || 80;
    for (var i = 0; i <= count; i++) {
      var px = g.xOf(x0 + (x1 - x0) * i / count);
      var py = g.yOf(fn(x0 + (x1 - x0) * i / count));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  // Отрезок прямой в координатах данных
  P8.seg = function (ctx, g, x0, y0, x1, y1, c) {
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(x0), g.yOf(y0));
    ctx.lineTo(g.xOf(x1), g.yOf(y1));
    ctx.stroke();
  };

  // Точка-маркер с пунктирными линиями и подписью
  P8.point = function (ctx, g, sx, sy, label, c, forceLeft) {
    ctx.strokeStyle = c.accent; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx, g.padT + g.plotH);
    ctx.moveTo(sx, sy); ctx.lineTo(g.padL, sy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.surface; ctx.lineWidth = 2; ctx.stroke();
    if (!label) return;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = c.strong;
    var tw = ctx.measureText(label).width;
    var left = forceLeft != null ? forceLeft : (sx > g.padL + g.plotW - tw - 24);
    ctx.textAlign = left ? 'right' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, sx + (left ? -10 : 10), sy < g.padT + 40 ? sy + 20 : sy - 18);
  };

  // Текст формулы вверху графика
  P8.formula = function (ctx, g, text, c) {
    ctx.fillStyle = c.accent;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(text, g.padL + 8, g.padT + 4);
  };

  // Точка на ломаной траектории (pts: массив [x,y,z]) при параметре s (0..1)
  P8.pathPoint = function (pts, s) {
    if (!pts || pts.length < 2) return null;
    var total = 0, i, lens = [];
    for (i = 1; i < pts.length; i++) {
      var dx = pts[i][0] - pts[i - 1][0];
      var dy = pts[i][1] - pts[i - 1][1];
      var dz = pts[i][2] - pts[i - 1][2];
      var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      lens.push(d);
      total += d;
    }
    if (total <= 0) return pts[0];
    var target = (((s % 1) + 1) % 1) * total;
    for (i = 0; i < lens.length; i++) {
      if (target <= lens[i] || i === lens.length - 1) {
        var k = lens[i] > 0 ? Math.min(1, target / lens[i]) : 0;
        return [
          pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
          pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
          pts[i][2] + (pts[i + 1][2] - pts[i][2]) * k
        ];
      }
      target -= lens[i];
    }
    return pts[pts.length - 1];
  };

  // Прямоугольная петля в плоскости XY (для электрических цепей)
  P8.loopPath = function (x0, y0, x1, y1, z, n) {
    n = n || 3;
    var pts = [];
    var i;
    for (i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n, y0, z || 0]);
    for (i = 0; i < n; i++) pts.push([x1, y0 + (y1 - y0) * i / n, z || 0]);
    for (i = 0; i < n; i++) pts.push([x1 + (x0 - x1) * i / n, y1, z || 0]);
    for (i = 0; i <= n; i++) pts.push([x0, y1 + (y0 - y1) * i / n, z || 0]);
    return pts;
  };

  window.Phys8 = P8;
})();
