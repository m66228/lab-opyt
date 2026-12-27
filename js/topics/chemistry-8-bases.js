/* Химия 8 — Основания. Состав, классификация. §26. */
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
  var SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  function sup(k) { var s = '', t = String(k); for (var i = 0; i < t.length; i++) s += SUP[+t[i]]; return s; }
  var state = { mode: 0, a: 5, b: 3, running: true, animT: 0 };
  var lab = null, parts = {
    label: {}, label2: {}, ready: false, items: [],
    liquid: null, ions: [], precip: []
  };
  var graph = null;

  // Данные оснований: nOH — число OH-групп, M — молярная масса, soluble — растворимость.
  var BASES = [
    { name: 'NaOH', nOH: 1, M: 40, soluble: true, cat: 0x818cf8, precip: 0xf1f5f9, liq: 0xdbeafe, eq: 'NaOH → Na⁺ + OH⁻', note: 'растворимое основание (щёлочь)' },
    { name: 'KOH', nOH: 1, M: 56, soluble: true, cat: 0xf472b6, precip: 0xf1f5f9, liq: 0xdbeafe, eq: 'KOH → K⁺ + OH⁻', note: 'растворимое основание (щёлочь)' },
    { name: 'LiOH', nOH: 1, M: 24, soluble: true, cat: 0xa78bfa, precip: 0xf1f5f9, liq: 0xdbeafe, eq: 'LiOH → Li⁺ + OH⁻', note: 'растворимое основание (щёлочь)' },
    { name: 'Ca(OH)₂', nOH: 2, M: 74, soluble: true, cat: 0xf8fafc, precip: 0xf1f5f9, liq: 0xe0f2fe, eq: 'Ca(OH)₂ ⇄ Ca²⁺ + 2OH⁻', note: 'щёлочь, малорастворима' },
    { name: 'Ba(OH)₂', nOH: 2, M: 171, soluble: true, cat: 0xfbbf24, precip: 0xf1f5f9, liq: 0xdbeafe, eq: 'Ba(OH)₂ → Ba²⁺ + 2OH⁻', note: 'сильная щёлочь' },
    { name: 'Mg(OH)₂', nOH: 2, M: 58, soluble: false, cat: 0x94a3b8, precip: 0xf1f5f9, liq: 0xeef2f6, eq: 'Mg(OH)₂↓ — нерастворимое основание', note: 'нерастворимое основание, белый осадок' },
    { name: 'Cu(OH)₂', nOH: 2, M: 98, soluble: false, cat: 0x38bdf8, precip: 0x38bdf8, liq: 0xbae6fd, eq: 'Cu(OH)₂↓ — нерастворимое основание', note: 'нерастворимое основание, голубой осадок' },
    { name: 'Fe(OH)₂', nOH: 2, M: 90, soluble: false, cat: 0x86efac, precip: 0x86efac, liq: 0xd1fae5, eq: 'Fe(OH)₂↓ — нерастворимое основание', note: 'нерастворимое основание, серо-зелёный осадок' },
    { name: 'Fe(OH)₃', nOH: 3, M: 107, soluble: false, cat: 0xb45309, precip: 0x92400e, liq: 0xfed7aa, eq: 'Fe(OH)₃↓ — нерастворимое основание', note: 'нерастворимое основание, бурый осадок' },
    { name: 'Zn(OH)₂', nOH: 2, M: 99, soluble: false, cat: 0xcbd5e1, precip: 0xf8fafc, liq: 0xeef2f6, eq: 'Zn(OH)₂↓ — нерастворимое (амфотерное)', note: 'нерастворимое амфотерное основание' },
    { name: 'Al(OH)₃', nOH: 3, M: 78, soluble: false, cat: 0x94a3b8, precip: 0xe2e8f0, liq: 0xeef2f6, eq: 'Al(OH)₃↓ — нерастворимое (амфотерное)', note: 'нерастворимое амфотерное основание' }
  ];
  var MODES = BASES.map(function (b) { return b.name; });
  function base() { return BASES[state.mode] || BASES[0]; }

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

  function niceMax(v) {
    if (!isFinite(v) || v <= 10) return 10;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var n = v / p;
    var m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return m * p;
  }

  function ohPer() { return base().nOH; }
  function soluble() { return !!base().soluble; }
  function molarMass() { return base().M; }
  function cOH() { return soluble() ? ohPer() * state.a / state.b : 0; }
  function cAt(V) { return soluble() ? ohPer() * state.a / V : 0; }
  function equation() { return base().eq; }

  function drawGraph(ctx, w, h, c) {
    var yMax = niceMax(cAt(1));
    var g = frame(ctx, w, h, {
      c: c, xMin: 1, xMax: 10, xStep: 1, yMin: 0, yMax: yMax, yStep: yMax / 5,
      xLabel: 'V раствора, л', yLabel: 'c(OH⁻), моль/л'
    });
    if (g.plotW <= 10) return;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var i = 0; i <= 100; i++) {
      var V = 1 + i * 0.09;
      var y = Math.min(yMax, cAt(V));
      var px = g.xOf(V), py = g.yOf(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var Vb = Math.max(1, Math.min(10, state.b));
    var yb = Math.min(yMax, cOH());
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(Vb), g.yOf(yb), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' л';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = fmt(state.a, 0) + ' моль (M = ' + fmt(molarMass(), 0) + ' г/моль)';
    if ($('lvB')) $('lvB').textContent = fmt(state.b, 0) + ' л раствора';
    if ($('lvResult')) {
      if (soluble()) $('lvResult').textContent = 'm = ' + fmt(state.a * molarMass(), 1) + ' г; c(OH⁻) = ' + fmt(cOH(), 2) + ' моль/л';
      else $('lvResult').textContent = 'нерастворимо, c(OH⁻) ≈ 0';
    }
    if ($('lvEq')) {
      var extra = soluble() ? '  (c(OH⁻) = ' + fmt(cOH(), 2) + ' моль/л)' : '';
      $('lvEq').textContent = equation() + extra;
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.9, 0] });
    if (!lab) return;
    lab.addCylinder({ radius: 1.15, height: 2.0, color: 0x94a3b8, opacity: 0.22, x: 0, y: 1.0, z: 0, openEnded: true });
    parts.liquid = lab.addCylinder({ radius: 1.05, height: 1.05, color: 0xdbeafe, opacity: 0.45, x: 0, y: 0.6, z: 0 });
    var i, ang, r, m;
    // Диссоциированные ионы: чередуем катион металла и OH⁻
    for (i = 0; i < 18; i++) {
      ang = i / 18 * Math.PI * 2; r = 0.2 + (i % 5) * 0.16;
      m = lab.addSphere({ radius: (i % 3 === 0 ? 0.13 : 0.09), color: (i % 2 ? 0x3b82f6 : 0x22c55e), opacity: 0.92, transparent: true, x: Math.cos(ang) * r, y: 0.35 + (i % 6) * 0.18, z: Math.sin(ang) * r });
      parts.ions.push({ mesh: m, base: ang, r: r, y0: 0.35 + (i % 6) * 0.18, phase: i, speed: 0.4 + (i % 4) * 0.2 });
    }
    // Голубой осадок Cu(OH)₂
    for (i = 0; i < 26; i++) {
      ang = i / 26 * Math.PI * 2; r = 0.15 + (i % 6) * 0.14;
      m = lab.addSphere({ radius: 0.08, color: 0x38bdf8, x: Math.cos(ang) * r, y: 0.3, z: Math.sin(ang) * r });
      parts.precip.push({ mesh: m, base: Math.cos(ang) * r, z0: Math.sin(ang) * r, phase: i * 0.4, speed: 0.3 + (i % 4) * 0.1 });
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
    var t = state.animT, i, p;
    var ion = soluble();
    for (i = 0; i < parts.ions.length; i++) {
      p = parts.ions[i]; p.mesh.visible = ion;
      if (!ion) continue;
      var a = p.base + t * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      p.mesh.position.y = p.y0 + 0.12 * Math.sin(t * 2 + p.phase);
    }
    var pr = !soluble();
    for (i = 0; i < parts.precip.length; i++) {
      p = parts.precip[i]; p.mesh.visible = pr;
      if (!pr) continue;
      var fall = Math.min(1, t * p.speed);
      p.mesh.position.y = 0.95 - fall * 0.72 + 0.02 * Math.sin(t * 3 + p.phase);
      p.mesh.position.x = p.base * (0.85 + 0.15 * fall);
      p.mesh.position.z = p.z0 * (0.85 + 0.15 * fall);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var b = base();
    if (parts.liquid) {
      parts.liquid.material.color.setHex(b.liq);
    }
    for (var k = 0; k < parts.ions.length; k++) {
      parts.ions[k].mesh.material.color.setHex(k % 2 ? 0x22c55e : b.cat);
    }
    for (k = 0; k < parts.precip.length; k++) {
      parts.precip[k].mesh.material.color.setHex(b.precip);
    }
    animate();
    setLabel(lab, parts.label, b.name + ' — ' + b.note, 0, 2.45, 0, 0.24);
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
