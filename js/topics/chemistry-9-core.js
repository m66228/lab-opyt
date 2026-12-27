/* Химия 7 — общие помощники для тем: форматирование, canvas-график, 3D-подписи, пауза, решение. */
(function () {
  'use strict';
  var C9 = {};

  C9.$ = function (id) { return document.getElementById(id); };

  C9.fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };

  C9.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  C9.cssVar = function (name, fallback) {
    var v = getComputedStyle(document.body).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  };

  C9.setLabel = function (lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj && holder.text === text) { holder.obj.position.set(x, y, z); return; }
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  };

  C9.makeGraph = function (id, draw) {
    var canvas = C9.$(id);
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
        text: C9.cssVar('--text-muted', '#475569'),
        strong: C9.cssVar('--text-main', '#0f172a'),
        line: C9.cssVar('--border-color', '#e2e8f0'),
        surface: C9.cssVar('--bg-surface', '#ffffff'),
        accent: C9.cssVar('--accent', '#4f46e5')
      };
      try { draw(ctx, g.w, g.h, c); } catch (err) { /* не ломаем страницу */ }
    };
    size(); g.redraw();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) new MutationObserver(function () { g.redraw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return g;
  };

  C9.niceStep = function (x) {
    if (!(x > 0)) return 1;
    var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10)), f = x / p;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  };

  C9.frame = function (ctx, w, h, o) {
    var c = o.c, padL = 64, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || C9.niceStep((xMax - xMin) / 4);
    var yStep = o.yStep || C9.niceStep((yMax - yMin) / 4);
    var xTicks = Math.max(1, Math.floor((xMax - xMin) / xStep + 1e-9));
    var yTicks = Math.max(1, Math.floor((yMax - yMin) / yStep + 1e-9));
    var xOf = function (v) { return padL + ((v - xMin) / (xMax - xMin)) * plotW; };
    var yOf = function (v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; };
    var xFmt = o.xFmt || function (v) { return C9.fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return C9.fmt(v, 0); };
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

  C9.curve = function (ctx, g, x0, x1, fn, color, lw, n) {
    ctx.strokeStyle = color; ctx.lineWidth = lw || 2.5; ctx.beginPath();
    var count = n || 100;
    for (var i = 0; i <= count; i++) {
      var xv = x0 + (x1 - x0) * i / count;
      var px = g.xOf(xv), py = g.yOf(fn(xv));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  C9.bar = function (ctx, g, x, y, w, color) {
    ctx.fillStyle = color;
    ctx.fillRect(g.xOf(x) - w/2, g.yOf(y), w, g.yOf(0) - g.yOf(y));
  };

  C9.seg = function (ctx, g, x0, y0, x1, y1, color, lw) {
    ctx.strokeStyle = color; ctx.lineWidth = lw || 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(x0), g.yOf(y0)); ctx.lineTo(g.xOf(x1), g.yOf(y1)); ctx.stroke();
  };

  C9.point = function (ctx, g, sx, sy, label, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    if (!label) return;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = color; ctx.textBaseline = 'middle';
    ctx.textAlign = sx > g.padL + g.plotW - 130 ? 'right' : 'left';
    ctx.fillText(label, sx + (sx > g.padL + g.plotW - 130 ? -10 : 10), sy - 16);
  };

  C9.formula = function (ctx, g, text, color) {
    ctx.fillStyle = color;
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(text, g.padL + 8, g.padT + 4);
  };

  C9.range = function (id, fn) {
    var el = C9.$(id);
    if (el) el.addEventListener('input', function () { fn(Number(el.value)); });
  };

  C9.chosen = function (id, fn) {
    var el = C9.$(id);
    if (el) el.addEventListener('change', function () { fn(el.value); });
  };

  C9.pause = function (state) {
    var btn = C9.$('animToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      state.running = !state.running;
      btn.textContent = state.running ? 'Пауза' : 'Старт';
      btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
    });
  };

  C9.solution = function () {
    var btn = C9.$('solutionToggle'), body = C9.$('solutionBody');
    if (!btn || !body) return;
    btn.addEventListener('click', function () {
      var open = body.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Скрыть решение' : 'Показать решение';
    });
  };

  C9.animTime = function (t, id) {
    var el = C9.$(id || 'animTime');
    if (el) el.textContent = 't = ' + C9.fmt(t, 1) + ' с';
  };

  C9.init = function (fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  };

  C9.line = function (id, label, value) {
    var el = C9.$(id);
    if (!el) return;
    el.textContent = value;
    if (label && el.previousElementSibling) el.previousElementSibling.textContent = label;
  };

  C9.hex = function (n) {
    return '#' + ('000000' + Number(n || 0).toString(16)).slice(-6);
  };

  C9.Vm = 22.4;
  C9.F = 96500;

  function heatFactor(mode, T) {
    if (mode.needHeat == null) return 1;
    var t0 = mode.needHeat;
    if (!(T > t0 - 30)) return 0;
    return C9.clamp((T - (t0 - 30)) / 40, 0, 1);
  }

  function nOf(mass, M) {
    return (M > 0) ? mass / M : 0;
  }

  C9.compute = function (mode, s) {
    var info = mode.info || {};
    var M = mode.inM || info.M || 1;
    var n = nOf(s.ra, M);
    var hf = heatFactor(mode, s.rb);
    var type = mode.type || 'mass';
    var xMax = mode.xMax || 50;
    var xLabel = mode.xLabel || 'm, г';
    var yLabel = mode.yLabel || 'продукт';
    var yOf = function () { return 0; };
    var y = 0, result = '—', intensity = 0.3;
    var extra = '', graphX = 'ra';

    if (type === 'gas') {
      var nGas = n * (mode.outCoeff || 1) / (mode.inCoeff || 1);
      if (mode.limB) {
        var nB = mode.bIsVol ? (s.rb / C9.Vm) : nOf(s.rb, mode.bM || 1);
        nGas = Math.min(n / (mode.inCoeff || 1), nB / (mode.bCoeff || 1)) * (mode.outCoeff || 1);
      }
      y = nGas * C9.Vm * hf;
      yOf = function (x) {
        var nx = nOf(x, M);
        var g = nx * (mode.outCoeff || 1) / (mode.inCoeff || 1);
        if (mode.limB) {
          var nB2 = mode.bIsVol ? (s.rb / C9.Vm) : nOf(s.rb, mode.bM || 1);
          g = Math.min(nx / (mode.inCoeff || 1), nB2 / (mode.bCoeff || 1)) * (mode.outCoeff || 1);
        }
        return g * C9.Vm * hf;
      };
      yLabel = 'V, л';
      result = 'V = ' + C9.fmt(y, 2) + ' л (н.у.)';
      extra = 'n = ' + C9.fmt(n, 3) + ' моль';
      intensity = C9.clamp(y / 8, 0.05, 1) * (hf || 0.15);
    } else if (type === 'mass') {
      var nP = n * (mode.outCoeff || 1) / (mode.inCoeff || 1);
      y = nP * (mode.outM || M) * hf;
      yOf = function (x) {
        return nOf(x, M) * (mode.outCoeff || 1) / (mode.inCoeff || 1) * (mode.outM || M) * hf;
      };
      yLabel = 'm(продукт), г';
      result = 'm = ' + C9.fmt(y, 2) + ' г';
      extra = 'n = ' + C9.fmt(n, 3) + ' моль';
      intensity = C9.clamp(y / 40, 0.08, 1);
    } else if (type === 'lim2') {
      var nA = nOf(s.ra, mode.aM || M);
      var nB = mode.bIsVol ? (s.rb / C9.Vm) : nOf(s.rb, mode.bM || 1);
      var nR = Math.min(nA / (mode.aCoeff || 1), nB / (mode.bCoeff || 1));
      var outN = nR * (mode.outCoeff || 1);
      y = mode.outIsVol ? outN * C9.Vm : outN * (mode.outM || 1);
      yOf = function (x) {
        var na = nOf(x, mode.aM || M);
        var nr = Math.min(na / (mode.aCoeff || 1), nB / (mode.bCoeff || 1));
        return mode.outIsVol ? nr * (mode.outCoeff || 1) * C9.Vm : nr * (mode.outCoeff || 1) * (mode.outM || 1);
      };
      yLabel = mode.outIsVol ? 'V, л' : 'm, г';
      var lim = (nA / (mode.aCoeff || 1) <= nB / (mode.bCoeff || 1)) ? (mode.aName || 'A') : (mode.bName || 'B');
      result = (mode.outIsVol ? 'V = ' + C9.fmt(y, 2) + ' л' : 'm = ' + C9.fmt(y, 2) + ' г') + '; недостаток: ' + lim;
      extra = 'n(A)=' + C9.fmt(nA, 3) + ' моль; n(B)=' + C9.fmt(nB, 3) + ' моль';
      intensity = C9.clamp(outN / 0.4, 0.08, 1);
    } else if (type === 'w') {
      var mv = s.ra, ms = Math.max(s.rb, mv);
      y = mv / ms * 100;
      yOf = function (x) { return x / Math.max(s.rb, x) * 100; };
      xLabel = 'm(в-ва), г'; yLabel = 'w, %'; xMax = Math.max(100, s.rb);
      result = 'w = ' + C9.fmt(y, 1) + ' %';
      extra = 'm(р-ра) = ' + C9.fmt(ms, 1) + ' г';
      intensity = C9.clamp(y / 100, 0.1, 1);
    } else if (type === 'sol') {
      var S = (mode.S0 || 10) + (mode.kT || 0.3) * s.rb;
      y = S;
      yOf = function (x) { return (mode.S0 || 10) + (mode.kT || 0.3) * x; };
      xLabel = 't, °C'; yLabel = 'S, г/100 г'; xMax = 100;
      var sat = s.ra >= S;
      result = (sat ? 'насыщенный' : 'ненасыщенный') + '; S = ' + C9.fmt(S, 1) + ' г/100 г H₂O';
      extra = 'm(в-ва) = ' + C9.fmt(s.ra, 1) + ' г';
      intensity = C9.clamp(s.ra / Math.max(S, 1), 0.1, 1);
      graphX = 'rb';
    } else if (type === 'diss') {
      var alpha = C9.clamp(s.rb / 100, 0, 1);
      var nIon = n * alpha * (mode.nIons || 2);
      y = nIon;
      yOf = function (x) { return nOf(x, M) * alpha * (mode.nIons || 2); };
      yLabel = 'n(ионов), моль';
      result = 'n(ионов) = ' + C9.fmt(nIon, 3) + ' моль; α = ' + C9.fmt(alpha * 100, 0) + ' %';
      extra = info.ions || '';
      intensity = C9.clamp(alpha, 0.1, 1);
    } else if (type === 'pH') {
      var C = Math.max(1e-7, s.ra / 1000);
      var pH = mode.base ? (14 + Math.log(C) / Math.LN10) : (-Math.log(C) / Math.LN10);
      pH = C9.clamp(pH, 0, 14);
      y = pH;
      yOf = function (x) {
        var cc = Math.max(1e-7, x / 1000);
        return C9.clamp(mode.base ? (14 + Math.log(cc) / Math.LN10) : (-Math.log(cc) / Math.LN10), 0, 14);
      };
      xLabel = 'C, ммоль/л'; yLabel = 'pH'; xMax = 100;
      result = 'pH ≈ ' + C9.fmt(pH, 2) + (mode.base ? ' (щёлочь)' : ' (кислота)');
      extra = 'C = ' + C9.fmt(C, 4) + ' моль/л';
      intensity = C9.clamp(Math.abs(pH - 7) / 7, 0.1, 1);
      graphX = 'ra';
    } else if (type === 'el') {
      var I = s.ra, t = s.rb * 60, z = mode.z || 1;
      var nEl = (I * t) / (z * C9.F);
      y = nEl * (mode.outM || M);
      yOf = function (x) { return (x * t) / (z * C9.F) * (mode.outM || M); };
      xLabel = 'I, А'; yLabel = 'm, г'; xMax = 10;
      result = 'm = ' + C9.fmt(y, 3) + ' г; n = ' + C9.fmt(nEl, 4) + ' моль';
      extra = 'Q = ' + C9.fmt(I * t, 0) + ' Кл';
      intensity = C9.clamp(I / 8, 0.15, 1);
    } else if (type === 'Z') {
      var Z = Math.round(s.ra), N = Math.round(s.rb), A = Z + N;
      var period = Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : Z <= 36 ? 4 : 5;
      y = Z;
      yOf = function (x) { return x; };
      xLabel = 'Z'; yLabel = 'Z'; xMax = 36;
      result = 'Z = ' + Z + ', N = ' + N + ', A = ' + A + '; период ≈ ' + period;
      extra = 'e⁻ = ' + Z;
      intensity = C9.clamp(Z / 36, 0.15, 1);
    } else if (type === 'Q') {
      var nQ = nOf(s.ra, M);
      y = nQ * (mode.dH || 0) * hf;
      yOf = function (x) { return nOf(x, M) * (mode.dH || 0) * hf; };
      yLabel = 'Q, кДж';
      result = 'Q = ' + C9.fmt(y, 1) + ' кДж';
      extra = 'ΔH = ' + C9.fmt(mode.dH, 0) + ' кДж/моль';
      intensity = C9.clamp(Math.abs(y) / 80, 0.1, 1);
    } else if (type === 'table') {
      y = mode.yVal != null ? mode.yVal : s.ra;
      yOf = function () { return y; };
      xLabel = mode.xLabel || 'параметр'; yLabel = mode.yLabel || 'значение';
      result = mode.result || C9.fmt(y, 2);
      extra = mode.extra || '';
      intensity = C9.clamp((mode.intensity != null ? mode.intensity : y / 10), 0.1, 1);
    } else {
      y = n * hf;
      yOf = function (x) { return nOf(x, M) * hf; };
      result = extra = 'n = ' + C9.fmt(n, 3) + ' моль';
      intensity = C9.clamp(n, 0.1, 1);
    }

    if (mode.needHeat != null && hf < 1) extra += (extra ? '; ' : '') + (hf <= 0 ? 'нужен нагрев (t°)' : 'нагрев частично');

    return {
      info: info, y: y, yOf: yOf, xMax: xMax, xLabel: xLabel, yLabel: yLabel,
      result: result, extra: extra, intensity: intensity, hf: hf, graphX: graphX,
      eq: mode.eq || '', name: mode.name || ''
    };
  };

  C9.run = function (cfg) {
    var modes = cfg.modes || [];
    var state = { mode: 0, ra: 5, rb: 5, running: true, animT: 0 };
    var lab = null;
    var parts = { ready: false, bubbles: [], ppt: [], ions: [], e: [], label: {}, label2: {} };
    var graph = null;
    var lastKind = '';

    function mode() { return modes[state.mode] || modes[0] || {}; }
    function sliders() { return mode().sliders || cfg.sliders || []; }

    function applySliders() {
      var sl = sliders();
      var ids = ['rA', 'rB', 'rC'];
      var labs = ['labA', 'labB', 'labC'];
      var outs = ['rAOut', 'rBOut', 'rCOut'];
      var keys = ['ra', 'rb', 'rc'];
      for (var i = 0; i < 3; i++) {
        var row = C9.$(ids[i]);
        if (!row) continue;
        var wrap = row.closest ? row.closest('.control-row') : row.parentElement;
        if (i >= sl.length) {
          if (wrap) wrap.style.display = 'none';
          continue;
        }
        if (wrap) wrap.style.display = '';
        var p = sl[i];
        var labEl = C9.$(labs[i]) || (wrap && wrap.querySelector('label'));
        if (labEl) { labEl.id = labs[i]; labEl.textContent = p.lab; }
        row.min = p.min; row.max = p.max; row.step = p.step != null ? p.step : 1;
        var val = p.val != null ? p.val : Number(row.value);
        row.value = val;
        state[keys[i]] = val;
        if (C9.$(outs[i])) C9.$(outs[i]).textContent = C9.fmt(val, p.step < 1 ? 2 : 0) + (p.unit ? ' ' + p.unit : '');
      }
    }

    function calc() {
      var m = mode();
      if (typeof m.calc === 'function') {
        var r = m.calc(state, m);
        r.eq = r.eq || m.eq;
        r.name = r.name || m.name;
        r.info = r.info || m.info || {};
        r.graphX = r.graphX || 'ra';
        r.yOf = r.yOf || function () { return r.y || 0; };
        r.intensity = r.intensity != null ? r.intensity : 0.4;
        return r;
      }
      return C9.compute(m, state);
    }

    function drawGraph(ctx, w, h, c) {
      var r = calc(), m = mode();
      var xMax = r.xMax || 50;
      var yMax = 1, i, xv;
      for (i = 0; i <= 40; i++) {
        xv = xMax * i / 40;
        yMax = Math.max(yMax, r.yOf(xv) || 0);
      }
      yMax = yMax * 1.15 || 1;
      var g = C9.frame(ctx, w, h, {
        c: c, xMin: 0, xMax: xMax, yMin: 0, yMax: yMax,
        xLabel: r.xLabel, yLabel: r.yLabel
      });
      if (g.plotW <= 10) return;
      C9.curve(ctx, g, 0, xMax, function (x) { return Math.min(yMax, Math.max(0, r.yOf(x))); }, c.accent, 2.5, 80);
      var xc = r.graphX === 'rb' ? state.rb : state.ra;
      C9.point(ctx, g, g.xOf(C9.clamp(xc, 0, xMax)), g.yOf(C9.clamp(r.y, 0, yMax)), C9.fmt(r.y, 2), c.accent);
      C9.formula(ctx, g, r.eq || '', c.strong);
    }

    function update() {
      var sl = sliders(), r = calc(), inf = r.info || {};
      if (sl[0] && C9.$('rAOut')) C9.$('rAOut').textContent = C9.fmt(state.ra, sl[0].step < 1 ? 2 : 0) + (sl[0].unit ? ' ' + sl[0].unit : '');
      if (sl[1] && C9.$('rBOut')) C9.$('rBOut').textContent = C9.fmt(state.rb, sl[1].step < 1 ? 2 : 0) + (sl[1].unit ? ' ' + sl[1].unit : '');
      C9.line('lvMode', 'Режим', r.name || '—');
      C9.line('lvA', sl[0] ? sl[0].lab : 'Параметр A', sl[0] ? (C9.fmt(state.ra, 2) + (sl[0].unit ? ' ' + sl[0].unit : '')) : '—');
      var bTxt = sl[1] ? (C9.fmt(state.rb, 2) + (sl[1].unit ? ' ' + sl[1].unit : '')) : (r.extra || '—');
      C9.line('lvB', sl[1] ? sl[1].lab : 'Свойства', sl[1] ? bTxt + (r.extra ? '; ' + r.extra : '') : (r.extra || '—'));
      var pack = r.result;
      if (inf.formula) pack += '; ' + inf.formula + ' M=' + C9.fmt(inf.M, 1);
      if (inf.density != null) pack += '; ρ=' + C9.fmt(inf.density, 2) + ' г/см³';
      if (inf.valence) pack += '; вал. ' + inf.valence;
      if (inf.sol) pack += '; ' + inf.sol;
      if (inf.activity) pack += '; ' + inf.activity;
      if (inf.ions) pack += '; ' + inf.ions;
      if (inf.solCol) pack += '; раствор: ' + inf.solCol;
      if (inf.ppt) pack += '; осадок: ' + inf.ppt;
      C9.line('lvResult', 'Результат', pack);
      C9.line('lvEq', 'Уравнение', r.eq || '—');
      updateScene();
      if (graph) graph.redraw();
    }

    function buildScene() {
      var stage = C9.$('scene3d');
      if (!stage || !window.Physics3D) return;
      lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.1, 0] });
      if (!lab) return;
      var i, ang, rr;
      lab.addCylinder({ radius: 0.95, height: 2.4, color: 0x94a3b8, opacity: 0.16, x: 0, y: 1.25, z: 0, openEnded: true, side: 'double' });
      lab.addCylinder({ radius: 1.0, height: 0.1, color: 0x64748b, x: 0, y: 0.06, z: 0 });
      parts.liquid = lab.addCylinder({ radius: 0.88, height: 1.1, color: 0x38bdf8, opacity: 0.45, x: 0, y: 0.7, z: 0, transparent: true });
      parts.metal = lab.addBox({ width: 0.7, height: 0.28, depth: 0.5, color: 0x94a3b8, x: 0, y: 0.35, z: 0, metalness: 0.7 });
      parts.flame = lab.addCone({ radius: 0.32, height: 1.0, color: 0xf97316, opacity: 0.85, x: 0, y: 2.7, z: 0, emissive: 0xf97316 });
      parts.elL = lab.addBox({ width: 0.12, height: 1.6, depth: 0.12, color: 0x334155, x: -0.55, y: 1.1, z: 0, metalness: 0.6 });
      parts.elR = lab.addBox({ width: 0.12, height: 1.6, depth: 0.12, color: 0x334155, x: 0.55, y: 1.1, z: 0, metalness: 0.6 });
      for (i = 0; i < 16; i++) {
        ang = i / 16 * Math.PI * 2; rr = 0.12 + (i % 4) * 0.14;
        parts.bubbles.push({
          mesh: lab.addSphere({ radius: 0.05 + (i % 3) * 0.015, color: 0xe0f2fe, opacity: 0.8, x: Math.cos(ang) * rr, y: 0.4, z: Math.sin(ang) * rr, transparent: true }),
          x: Math.cos(ang) * rr, z: Math.sin(ang) * rr, phase: i * 0.4, speed: 0.45 + (i % 5) * 0.12
        });
      }
      for (i = 0; i < 14; i++) {
        ang = i / 14 * Math.PI * 2; rr = 0.1 + (i % 5) * 0.12;
        parts.ppt.push(lab.addSphere({ radius: 0.08, color: 0xf8fafc, x: Math.cos(ang) * rr, y: 0.22 + (i % 3) * 0.07, z: Math.sin(ang) * rr }));
      }
      for (i = 0; i < 18; i++) {
        ang = i / 18 * Math.PI * 2; rr = 0.35 + (i % 3) * 0.18;
        parts.ions.push({
          mesh: lab.addSphere({ radius: 0.08, color: 0xf59e0b, x: Math.cos(ang) * rr, y: 0.7, z: Math.sin(ang) * rr }),
          ang: ang, r: rr, phase: i, cat: i % 2 === 0
        });
      }
      for (i = 0; i < 8; i++) {
        parts.e.push(lab.addSphere({ radius: 0.06, color: 0xfacc15, emissive: 0xfde047, x: 0, y: 1.1, z: 0 }));
      }
      parts.ready = true;
      lab.onFrame(function (dt) {
        if (!state.running) return;
        state.animT += dt;
        animate();
        C9.animTime(state.animT, 'animTime');
      });
      updateScene();
    }

    function animate() {
      if (!lab || !parts.ready) return;
      var m = mode(), r = calc(), t = state.animT, kind = m.kind || 'solution';
      var nBub = (kind === 'gas' || kind === 'metal') ? Math.round(r.intensity * parts.bubbles.length) : 0;
      var i, p;
      for (i = 0; i < parts.bubbles.length; i++) {
        p = parts.bubbles[i];
        p.mesh.visible = i < nBub;
        if (i >= nBub) continue;
        var y = 0.35 + ((t * p.speed + p.phase) % 1.9);
        p.mesh.position.y = y;
        p.mesh.position.x = p.x * (1 - y / 10);
        p.mesh.position.z = p.z * (1 - y / 10);
        if (m.gasColor && p.mesh.material) p.mesh.material.color.setHex(m.gasColor);
      }
      var nPpt = (kind === 'ppt') ? Math.round(r.intensity * parts.ppt.length) : 0;
      for (i = 0; i < parts.ppt.length; i++) {
        parts.ppt[i].visible = i < nPpt;
        if (m.pptColor && parts.ppt[i].material) parts.ppt[i].material.color.setHex(m.pptColor);
      }
      if (parts.flame) {
        parts.flame.visible = kind === 'flame';
        if (kind === 'flame') {
          parts.flame.scale.y = 0.6 + r.intensity * (0.7 + 0.15 * Math.sin(t * 9));
          parts.flame.position.y = 2.5 + 0.06 * Math.sin(t * 7);
        }
      }
      if (parts.metal) parts.metal.visible = kind === 'metal' || kind === 'allotrope';
      if (parts.elL) parts.elL.visible = kind === 'electrons';
      if (parts.elR) parts.elR.visible = kind === 'electrons';
      var showIons = kind === 'ions' || kind === 'solution' || kind === 'ppt';
      for (i = 0; i < parts.ions.length; i++) {
        p = parts.ions[i];
        var on = showIons && i < Math.max(4, Math.round(r.intensity * parts.ions.length));
        p.mesh.visible = on;
        if (!on) continue;
        var a = p.ang + t * (p.cat ? 0.7 : -0.55);
        p.mesh.position.x = Math.cos(a) * p.r;
        p.mesh.position.z = Math.sin(a) * p.r;
        p.mesh.position.y = 0.45 + 0.55 * r.intensity + 0.12 * Math.sin(t * 2 + p.phase);
        if (p.mesh.material) p.mesh.material.color.setHex(p.cat ? (m.color || 0xf59e0b) : (m.solColor || 0x38bdf8));
      }
      for (i = 0; i < parts.e.length; i++) {
        var em = parts.e[i];
        em.visible = kind === 'electrons';
        if (kind !== 'electrons') continue;
        var u = ((t * r.intensity * 0.6 + i / parts.e.length) % 1);
        em.position.x = -0.55 + 1.1 * u;
        em.position.y = 1.1 + 0.25 * Math.sin(u * Math.PI);
        em.position.z = 0.15 * Math.sin(i + t);
      }
      if (parts.liquid) {
        var showL = kind !== 'flame' && kind !== 'allotrope';
        parts.liquid.visible = showL;
        if (showL && parts.liquid.material) {
          parts.liquid.material.color.setHex(m.solColor || m.color || 0x38bdf8);
          parts.liquid.scale.y = 0.45 + 0.7 * r.intensity;
          parts.liquid.position.y = 0.28 + (0.45 + 0.7 * r.intensity) * 1.1 / 2 * 0.55;
        }
      }
    }

    function updateScene() {
      if (!lab || !parts.ready) return;
      var m = mode(), r = calc();
      if (parts.metal && parts.metal.material && m.color) parts.metal.material.color.setHex(m.color);
      animate();
      C9.setLabel(lab, parts.label, r.name || m.name || '', 0, 3.15, 0, 0.28);
      C9.setLabel(lab, parts.label2, r.result || '', 0, 2.82, 0, 0.22);
    }

    C9.init(function () {
      applySliders();
      graph = C9.makeGraph('graph1', drawGraph);
      var sel = C9.$('selMode');
      if (sel) sel.addEventListener('change', function () {
        state.mode = Number(sel.selectedIndex);
        applySliders();
        state.animT = 0;
        update();
      });
      var ra = C9.$('rA');
      if (ra) ra.addEventListener('input', function () { state.ra = Number(ra.value); update(); });
      var rb = C9.$('rB');
      if (rb) rb.addEventListener('input', function () { state.rb = Number(rb.value); update(); });
      var rc = C9.$('rC');
      if (rc) rc.addEventListener('input', function () { state.rc = Number(rc.value); update(); });
      buildScene();
      C9.pause(state);
      C9.solution();
      update();
    });
  };

  window.Chem9 = C9;
})();

