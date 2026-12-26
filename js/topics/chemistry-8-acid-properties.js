/* Химия 8 — Химические свойства кислот. §24–25. */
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
    liquid: null, bubbles: [], precip: [], solids: [], ions: []
  };
  var graph = null;

  var MODES = ["с металлом", "с оксидом", "с основанием", "с солью"];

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

  // Столько моль продукта (с учётом ограничивающего реагента) при количестве кислоты x
  function molesAt(x) {
    if (state.mode === 0) return Math.min(x / 2, state.b); // 2HCl + Zn
    if (state.mode === 1) return Math.min(x / 2, state.b); // CuO + 2HCl
    return Math.min(x, state.b);                            // NaOH+HCl; HCl+AgNO₃
  }
  function value(x) {
    var n = molesAt(x);
    if (state.mode === 0) return n * 22.4;  // V(H₂), л
    if (state.mode === 1) return n * 135;   // m(CuCl₂), г
    if (state.mode === 2) return n * 58.5;  // m(NaCl), г
    return n * 143.5;                       // m(AgCl), г
  }
  function yAxisLabel() { return state.mode === 0 ? 'V(H₂), л' : 'm продукта, г'; }
  function resSym() {
    return state.mode === 0 ? 'V(H₂)' : state.mode === 1 ? 'm(CuCl₂)' : state.mode === 2 ? 'm(NaCl)' : 'm(AgCl)';
  }
  function resUnit() { return state.mode === 0 ? 'л' : 'г'; }
  function equation() {
    if (state.mode === 0) return '2HCl + Zn → ZnCl₂ + H₂↑';
    if (state.mode === 1) return 'CuO + 2HCl → CuCl₂ + H₂O';
    if (state.mode === 2) return 'NaOH + HCl → NaCl + H₂O';
    return 'HCl + AgNO₃ → AgCl↓ + HNO₃';
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = niceMax(value(10));
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, yStep: yMax / 5,
      xLabel: 'n(HCl), моль', yLabel: yAxisLabel()
    });
    if (g.plotW <= 10) return;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (var i = 0; i <= 100; i++) {
      var x = i / 10;
      var y = Math.min(yMax, value(x));
      var px = g.xOf(x), py = g.yOf(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var xa = Math.min(10, state.a), ya = Math.min(yMax, value(xa));
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(xa), g.yOf(ya), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' моль';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = fmt(state.a, 0) + ' моль HCl';
    if ($('lvB')) $('lvB').textContent = fmt(state.b, 0) + ' моль реагента';
    var v = value(state.a);
    if ($('lvResult')) $('lvResult').textContent = resSym() + ' = ' + fmt(v, 1) + ' ' + resUnit();
    if ($('lvEq')) $('lvEq').textContent = equation() + '  (' + resSym() + ' = ' + fmt(v, 1) + ' ' + resUnit() + ')';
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
    // Пузырьки газа (H₂) — режим «с металлом»
    for (i = 0; i < 26; i++) {
      ang = i / 26 * Math.PI * 2; r = 0.15 + (i % 6) * 0.14;
      m = lab.addSphere({ radius: 0.055, color: 0xe0f2fe, opacity: 0.9, transparent: true, x: Math.cos(ang) * r, y: 0.3, z: Math.sin(ang) * r });
      parts.bubbles.push({ mesh: m, base: Math.cos(ang) * r, z0: Math.sin(ang) * r, phase: i * 0.37, speed: 0.5 + (i % 5) * 0.12 });
    }
    // Твёрдые кусочки металла / оксида
    for (i = 0; i < 9; i++) {
      var sx = (i % 3 - 1) * 0.5, sz = (Math.floor(i / 3) - 1) * 0.5;
      m = lab.addSphere({ radius: 0.16, color: 0x94a3b8, x: sx, y: 0.2, z: sz });
      parts.solids.push({ mesh: m, x: sx, z: sz });
    }
    // Белый осадок AgCl↓
    for (i = 0; i < 24; i++) {
      ang = i / 24 * Math.PI * 2; r = 0.15 + (i % 5) * 0.16;
      m = lab.addSphere({ radius: 0.07, color: 0xffffff, x: Math.cos(ang) * r, y: 0.2, z: Math.sin(ang) * r });
      parts.precip.push({ mesh: m, base: Math.cos(ang) * r, z0: Math.sin(ang) * r, phase: i * 0.5, speed: 0.25 + (i % 4) * 0.08 });
    }
    // Ионы в растворе (обмен)
    for (i = 0; i < 16; i++) {
      ang = i / 16 * Math.PI * 2; r = 0.2 + (i % 4) * 0.2;
      m = lab.addSphere({ radius: 0.1, color: (i % 2 ? 0x3b82f6 : 0x22c55e), opacity: 0.9, transparent: true, x: Math.cos(ang) * r, y: 0.4 + (i % 5) * 0.2, z: Math.sin(ang) * r });
      parts.ions.push({ mesh: m, base: ang, r: r, y0: 0.4 + (i % 5) * 0.2, phase: i, speed: 0.5 + (i % 3) * 0.2 });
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
    var bub = state.mode === 0;
    for (i = 0; i < parts.bubbles.length; i++) {
      p = parts.bubbles[i]; p.mesh.visible = bub;
      if (!bub) continue;
      var frac = ((t * p.speed + p.phase * 0.1) % 1.5) / 1.5;
      p.mesh.position.y = 0.25 + frac * 1.25;
      p.mesh.position.x = p.base + 0.07 * Math.sin(t * 3 + p.phase);
      p.mesh.position.z = p.z0 + 0.07 * Math.cos(t * 2.6 + p.phase);
      p.mesh.scale.setScalar(0.8 + 0.5 * frac);
    }
    var pr = state.mode === 3;
    for (i = 0; i < parts.precip.length; i++) {
      p = parts.precip[i]; p.mesh.visible = pr;
      if (!pr) continue;
      var fall = Math.min(1, t * p.speed);
      p.mesh.position.y = 0.9 - fall * 0.7 + 0.02 * Math.sin(t * 4 + p.phase);
      p.mesh.position.x = p.base * (0.8 + 0.2 * fall);
      p.mesh.position.z = p.z0 * (0.8 + 0.2 * fall);
    }
    var sol = state.mode === 0 || state.mode === 1;
    for (i = 0; i < parts.solids.length; i++) {
      p = parts.solids[i]; p.mesh.visible = sol;
      if (!sol) continue;
      p.mesh.position.y = 0.19 + 0.03 * Math.sin(t * 2 + p.x * 3);
      p.mesh.rotation.y = t * 0.5 + p.x;
    }
    var ion = state.mode === 1 || state.mode === 2;
    for (i = 0; i < parts.ions.length; i++) {
      p = parts.ions[i]; p.mesh.visible = ion;
      if (!ion) continue;
      var a = p.base + t * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      p.mesh.position.y = p.y0 + 0.1 * Math.sin(t * 2 + p.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    if (parts.liquid) {
      var col;
      if (state.mode === 0) col = 0xdbeafe;       // бесцветный раствор кислоты
      else if (state.mode === 1) col = 0x3b82f6;  // синий CuCl₂
      else if (state.mode === 2) col = 0xe2e8f0;  // нейтрализация
      else col = 0xeef2f6;                        // мутный от осадка
      parts.liquid.material.color.setHex(col);
    }
    var sc = state.mode === 1 ? 0x111827 : 0x94a3b8; // CuO чёрный, Zn серый
    for (var i = 0; i < parts.solids.length; i++) parts.solids[i].mesh.material.color.setHex(sc);
    animate();
    var txt;
    if (state.mode === 0) txt = 'металл + HCl → H₂↑';
    else if (state.mode === 1) txt = 'CuO + HCl → синий раствор CuCl₂';
    else if (state.mode === 2) txt = 'щёлочь + HCl → нейтрализация';
    else txt = 'HCl + AgNO₃ → белый осадок AgCl↓';
    setLabel(lab, parts.label, txt, 0, 2.45, 0, 0.24);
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
