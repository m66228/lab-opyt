/* Химия 8 — Получение солей. §34 */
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
  var lab = null, parts = { label: {}, ready: false, objs: [], items: [] };
  var graph = null;

  var MODES = ["металл+неметалл", "соль+соль", "нейтрализация"];
  var REAG = [
    { a: "Na", b: "Cl₂" },
    { a: "AgNO₃", b: "NaCl" },
    { a: "NaOH", b: "HCl" }
  ];
  var SALT = [
    { form: "NaCl", M: 58.5 },
    { form: "AgCl", M: 143.5 },
    { form: "NaCl", M: 58.5 }
  ];
  var EQ = [
    "2Na + Cl₂ → 2NaCl",
    "AgNO₃ + NaCl → AgCl↓ + NaNO₃",
    "NaOH + HCl → NaCl + H₂O"
  ];

  // Количество соли (моль) из текущих реагентов
  function product() {
    if (state.mode === 0) return 2 * Math.min(state.a / 2, state.b);
    return Math.min(state.a, state.b);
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
    var mode = state.mode;
    var yMax = mode === 0 ? 20 : 10;
    var yStep = mode === 0 ? 4 : 2;
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, yStep: yStep,
      xLabel: 'n(' + REAG[mode].a + '), моль', yLabel: 'n(' + SALT[mode].form + '), моль'
    });
    if (g.plotW <= 10) return;
    // Теоретический выход соли (лимитирующий реагент)
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var i = 0; i <= 50; i++) {
      var x = i * 10 / 50;
      var y = mode === 0 ? 2 * Math.min(x / 2, state.b) : Math.min(x, state.b);
      var px = g.xOf(x), py = g.yOf(Math.min(yMax, y));
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var yv = mode === 0 ? 2 * Math.min(state.a / 2, state.b) : Math.min(state.a, state.b);
    var px2 = g.xOf(Math.min(10, state.a)), py2 = g.yOf(Math.min(yMax, yv));
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(px2, py2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function sphere(o) { var m = lab.addSphere(o); parts.objs.push(m); return m; }
  function cyl(o) { var m = lab.addCylinder(o); parts.objs.push(m); return m; }

  function ring(count, color, r, y0, spd, rad) {
    count = Math.max(1, Math.round(count));
    for (var i = 0; i < count; i++) {
      var ang = i / count * Math.PI * 2;
      var m = sphere({ radius: rad || 0.13, color: color, x: Math.cos(ang) * r, y: y0, z: Math.sin(ang) * r });
      parts.items.push({ mesh: m, orbit: true, base: ang, r: r, y: y0, bob: 0.1, wob: 2, speed: spd + i * 0.04, phase: i });
    }
  }

  function clearScene() {
    if (!lab) return;
    for (var i = 0; i < parts.objs.length; i++) lab.remove(parts.objs[i]);
    parts.objs = [];
    parts.items = [];
  }

  function buildTopic() {
    clearScene();
    var mode = state.mode;
    cyl({ radius: 1.3, height: 2.2, color: 0x94a3b8, opacity: 0.16, x: 0, y: 1.1, z: 0, openEnded: true });
    var prod = Math.round(product());
    var i, ang;
    if (mode === 0) {
      // Na (металл) + Cl₂ (неметалл) → NaCl
      ring(state.a, 0xcbd5e1, 1.0, 1.1, 0.6);
      ring(state.b, 0x22c55e, 0.62, 0.75, 0.9);
      for (i = 0; i < prod; i++) {
        ang = i / Math.max(1, prod) * Math.PI * 2;
        var s = sphere({ radius: 0.15, color: 0x6366f1, x: Math.cos(ang) * 0.28, y: 0.35, z: Math.sin(ang) * 0.28 });
        parts.items.push({ mesh: s, orbit: true, base: ang, r: 0.28, y: 0.35, bob: 0.05, wob: 3, speed: 1.3, phase: i });
      }
    } else if (mode === 1) {
      // AgNO₃ + NaCl → AgCl↓ — выпадает белый осадок
      ring(state.a, 0x60a5fa, 1.0, 1.2, 0.7);
      ring(state.b, 0xfbbf24, 0.64, 1.0, 0.95);
      for (i = 0; i < prod; i++) {
        ang = i / Math.max(1, prod) * Math.PI * 2;
        var rr = 0.75 * Math.sqrt(((i % 9) + 1) / 9);
        var s2 = sphere({ radius: 0.14, color: 0xf8fafc, x: Math.cos(ang) * rr, y: 0.22, z: Math.sin(ang) * rr });
        parts.items.push({ mesh: s2, orbit: false, x0: Math.cos(ang) * rr, z0: Math.sin(ang) * rr, y: 0.22, bob: 0.03, wob: 3, phase: i });
      }
    } else {
      // NaOH + HCl → NaCl + H₂O — нейтрализация
      ring(state.a, 0x60a5fa, 1.0, 1.2, 0.8);
      ring(state.b, 0xef4444, 0.64, 1.0, 1.0);
      for (i = 0; i < prod; i++) {
        ang = i / Math.max(1, prod) * Math.PI * 2;
        var s3 = sphere({ radius: 0.13, color: 0x38bdf8, x: Math.cos(ang) * 0.3, y: 0.4, z: Math.sin(ang) * 0.3 });
        parts.items.push({ mesh: s3, orbit: true, base: ang, r: 0.3, y: 0.4, bob: 0.06, wob: 3, speed: 1.4, phase: i });
      }
    }
  }

  function update() {
    var prod = product();
    var la = document.querySelector('label[for="rA"]');
    if (la) la.textContent = 'n(' + REAG[state.mode].a + '), моль';
    var lb = document.querySelector('label[for="rB"]');
    if (lb) lb.textContent = 'n(' + REAG[state.mode].b + '), моль';
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' моль';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = REAG[state.mode].a + ': ' + fmt(state.a, 0) + ' моль';
    if ($('lvB')) $('lvB').textContent = REAG[state.mode].b + ': ' + fmt(state.b, 0) + ' моль';
    if ($('lvResult')) $('lvResult').textContent = 'n(' + SALT[state.mode].form + ') = ' + fmt(prod, 2) + ' моль; m = ' + fmt(prod * SALT[state.mode].M, 1) + ' г';
    if ($('lvEq')) $('lvEq').textContent = EQ[state.mode];
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.6, phi: 1.05, target: [0, 1.0, 0] });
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
    for (var i = 0; i < parts.items.length; i++) {
      var p = parts.items[i], x, z;
      if (p.orbit) {
        var a = p.base + state.animT * p.speed;
        x = Math.cos(a) * p.r;
        z = Math.sin(a) * p.r;
      } else {
        x = p.x0 || 0;
        z = p.z0 || 0;
      }
      p.mesh.position.x = x;
      p.mesh.position.z = z;
      p.mesh.position.y = p.y + (p.bob || 0) * Math.sin(state.animT * (p.wob || 2) + p.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    buildTopic();
    animate();
    setLabel(lab, parts.label, EQ[state.mode], 0, 2.7, 0, 0.3);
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
