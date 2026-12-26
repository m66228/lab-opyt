/* Химия 8 — Понятие об амфотерности (Al, Zn). §37 */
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
  var state = { mode: 0, a: 4, b: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false, objs: [], items: [] };
  var graph = null;

  var MODES = ["с кислотой", "со щёлочью", "сравнение"];
  var EQ = [
    "Al(OH)₃ + 3HCl → AlCl₃ + 3H₂O",
    "Al(OH)₃ + NaOH → Na[Al(OH)₄]",
    "Al(OH)₃ + 3HCl → AlCl₃ + 3H₂O; Al(OH)₃ + NaOH → Na[Al(OH)₄]"
  ];

  // Растворилось Al(OH)₃: с кислотой нужно втрое больше реагента
  function dissolved() {
    if (state.mode === 1) return Math.min(state.a, state.b);
    return Math.min(state.a, state.b / 3);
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

  function curveSeries(ctx, g, nA, mode1, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var i = 0; i <= 50; i++) {
      var x = i * 9 / 50;
      var y = mode1 ? Math.min(nA, x) : Math.min(nA, x / 3);
      var px = g.xOf(x), py = g.yOf(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  function drawGraph(ctx, w, h, c) {
    var nA = state.a;
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 9, xStep: 3, yMin: 0, yMax: 6, yStep: 2, xLabel: 'n(реагента), моль', yLabel: 'n(Al(OH)₃) растворилось, моль' });
    if (g.plotW <= 10) return;
    if (state.mode !== 1) curveSeries(ctx, g, nA, false, c.accent);
    if (state.mode !== 0) curveSeries(ctx, g, nA, true, '#22c55e');
    // точка текущего состояния
    var dv = dissolved();
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(Math.min(9, state.b)), g.yOf(Math.min(6, dv)), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function sphere(o) { var m = lab.addSphere(o); parts.objs.push(m); return m; }
  function cyl(o) { var m = lab.addCylinder(o); parts.objs.push(m); return m; }

  function ringOrb(count, color, r, y0, spd, rad) {
    count = Math.max(1, Math.round(count));
    for (var i = 0; i < count; i++) {
      var ang = i / count * Math.PI * 2;
      var m = sphere({ radius: rad || 0.13, color: color, x: Math.cos(ang) * r, y: y0, z: Math.sin(ang) * r });
      parts.items.push({ mesh: m, orbit: true, base: ang, r: r, y: y0, bob: 0.1, wob: 2, speed: spd + i * 0.04, phase: i });
    }
  }

  // Белый аморфный осадок Al(OH)₃
  function precipitate(count, xOff) {
    count = Math.max(0, Math.round(count));
    for (var i = 0; i < count; i++) {
      var ang = i / Math.max(1, count) * Math.PI * 2;
      var rr = 0.72 * Math.sqrt(((i % 9) + 1) / 9);
      var x = (xOff || 0) + Math.cos(ang) * rr, z = Math.sin(ang) * rr;
      var s = sphere({ radius: 0.15, color: 0xf8fafc, x: x, y: 0.22, z: z });
      parts.items.push({ mesh: s, orbit: false, x0: x, z0: z, y: 0.22, bob: 0.03, wob: 3, phase: i });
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
    var dv = dissolved();
    var rest = Math.max(0, state.a - dv);
    if (mode === 0) {
      // кислота: осадок растворяется, образуется AlCl₃ (голубые ионы Al³⁺)
      ringOrb(state.b, 0xef4444, 1.0, 1.3, 0.8);      // H⁺ (HCl)
      precipitate(rest, 0);
      ringOrb(dv, 0x60a5fa, 0.4, 0.5, 1.4);           // ионы Al³⁺ в растворе
    } else if (mode === 1) {
      // щёлочь: образуется Na[Al(OH)₄] (зелёные ионы)
      ringOrb(state.b, 0xa78bfa, 1.0, 1.3, 0.8);      // OH⁻ (NaOH)
      precipitate(rest, 0);
      ringOrb(dv, 0x22c55e, 0.4, 0.5, 1.4);           // комплексные ионы
    } else {
      // сравнение: осадок по центру, слева кислота, справа щёлочь
      precipitate(Math.max(1, Math.round(state.a)), 0);
      ringOrb(Math.max(2, Math.round(state.b)), 0xef4444, 0.7, 1.3, 0.8, 0.12);
      ringOrb(Math.max(2, Math.round(state.b)), 0xa78bfa, 1.6, 1.0, 0.6, 0.12);
    }
  }

  function update() {
    var dv = dissolved();
    var la = document.querySelector('label[for="rA"]');
    if (la) la.textContent = 'n(Al(OH)₃), моль';
    var lb = document.querySelector('label[for="rB"]');
    if (lb) lb.textContent = 'n(' + (state.mode === 1 ? 'NaOH' : 'HCl') + '), моль';
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' моль';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'Al(OH)₃: ' + fmt(state.a, 0) + ' моль';
    if ($('lvB')) $('lvB').textContent = (state.mode === 1 ? 'NaOH' : 'HCl') + ': ' + fmt(state.b, 0) + ' моль';
    if ($('lvResult')) {
      if (state.mode === 0) $('lvResult').textContent = 'растворилось Al(OH)₃: ' + fmt(dv, 2) + ' моль (нужно 3·n HCl)';
      else if (state.mode === 1) $('lvResult').textContent = 'растворилось Al(OH)₃: ' + fmt(dv, 2) + ' моль (1:1 с NaOH)';
      else $('lvResult').textContent = 'амфотерность: Al(OH)₃ реагирует и с HCl, и с NaOH';
    }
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
    setLabel(lab, parts.label, MODES[state.mode] + ': Al(OH)₃ амфотерен', 0, 2.7, 0, 0.3);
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
