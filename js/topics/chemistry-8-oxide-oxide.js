/* Химия 8 — Взаимодействие кислотных и основных оксидов. §19 */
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
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }

  var MODES = ["CO₂ + CaO", "SO₂ + CaO", "сравнение"];
  var EQ = [
    'CO₂ + CaO → CaCO₃',
    'SO₂ + CaO → CaSO₃',
    'CO₂ + CaO → CaCO₃;   SO₂ + CaO → CaSO₃'
  ];
  // кислотный оксид + основной оксид CaO → соль (стехиометрия 1 : 1)
  var SALTS = [
    { formula: 'CaCO₃', M: 100, col: 0xf1f5f9 },
    { formula: 'CaSO₃', M: 120, col: 0xfde68a }
  ];

  var state = { mode: 0, a: 5, b: 5, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;
  var NPOWDER = 24, NGAS = 10;

  function nLim() { return Math.min(state.a, state.b); }
  function mOf(idx) { return nLim() * SALTS[idx].M; }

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
    // m(соль) = n(прореагировавшего оксида) · M. Реакция идёт до исчерпания:
    // образуется min(n(кислотный), n(CaO)) моль соли — «избыток / недостаток».
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: 1200, yStep: 200, xLabel: 'n(оксида), моль', yLabel: 'm(соли), г' });
    if (g.plotW <= 10) return;
    var idxs = state.mode === 2 ? [0, 1] : [state.mode];
    var st = [c.accent, '#10b981'];
    var k, i, salt, px, py;
    for (k = 0; k < idxs.length; k++) {
      salt = SALTS[idxs[k]];
      ctx.strokeStyle = st[k]; ctx.lineWidth = 2.5; ctx.beginPath();
      for (i = 0; i <= 60; i++) {
        var nn = i / 60 * 10;
        var mm = Math.min(nn, state.b) * salt.M;
        px = g.xOf(nn); py = g.yOf(mm);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      var nx = clamp(state.a, 0, 10);
      ctx.fillStyle = st[k]; ctx.beginPath(); ctx.arc(g.xOf(nx), g.yOf(mOf(idxs[k])), 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0) + ' моль';
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + ' моль';
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'n(кислотный) = ' + fmt(state.a, 0) + ' моль';
    if ($('lvB')) $('lvB').textContent = 'n(CaO) = ' + fmt(state.b, 0) + ' моль';
    if ($('lvResult')) {
      if (state.mode === 0) $('lvResult').textContent = 'm(CaCO₃) = ' + fmt(mOf(0), 0) + ' г';
      else if (state.mode === 1) $('lvResult').textContent = 'm(CaSO₃) = ' + fmt(mOf(1), 0) + ' г';
      else $('lvResult').textContent = 'CaCO₃: ' + fmt(mOf(0), 0) + ' г; CaSO₃: ' + fmt(mOf(1), 0) + ' г';
    }
    if ($('lvEq')) $('lvEq').textContent = EQ[state.mode] || EQ[0];
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.9, 0] });
    if (!lab) return;
    var i, ang, r;
    parts.beaker = lab.addCylinder({ radius: 1.25, height: 2.2, color: 0x94a3b8, opacity: 0.16, x: 0, y: 1.1, z: 0, openEnded: true });
    // порошок основного оксида CaO, превращающийся в соль, на дне
    for (i = 0; i < NPOWDER; i++) {
      ang = i / NPOWDER * Math.PI * 2; r = 0.85 * Math.sqrt(((i % 5) + 1) / 5);
      var p = lab.addSphere({ radius: 0.14, color: 0xf1f5f9, x: Math.cos(ang) * r, y: 0.16 + (i % 3) * 0.1, z: Math.sin(ang) * r });
      parts.items.push({ mesh: p, base: ang, r: r, y: 0.16 + (i % 3) * 0.1, speed: 0.4 + (i % 4) * 0.1, phase: i });
    }
    // молекулы кислотного оксида ЭО₂ (газ): центральный атом + 2 атома кислорода
    parts.gas = [];
    for (i = 0; i < NGAS; i++) {
      ang = i / NGAS * Math.PI * 2; r = 0.6 + (i % 3) * 0.2;
      var y = 1.35 + (i % 4) * 0.22;
      var mol = lab.addSphere({ radius: 0.16, color: 0x60a5fa, x: Math.cos(ang) * r, y: y, z: Math.sin(ang) * r, opacity: 0.95 });
      lab.addSphere({ radius: 0.1, color: 0xef4444, x: -0.23, y: y, z: Math.sin(ang) * r, parent: mol });
      lab.addSphere({ radius: 0.1, color: 0xef4444, x: 0.23, y: y, z: Math.sin(ang) * r, parent: mol });
      parts.gas.push({ mesh: mol, base: ang, r: r, y: y, speed: 0.5 + (i % 4) * 0.1, phase: i });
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
    var i, p;
    var showP = Math.max(1, Math.round(nLim() / 10 * parts.items.length));
    for (i = 0; i < parts.items.length; i++) {
      p = parts.items[i];
      var onP = i < showP;
      p.mesh.visible = onP;
      if (!onP) continue;
      p.mesh.position.x = Math.cos(p.base + state.animT * p.speed * 0.3) * p.r;
      p.mesh.position.z = Math.sin(p.base + state.animT * p.speed * 0.3) * p.r;
      p.mesh.position.y = p.y + 0.02 * Math.sin(state.animT * 2 + p.phase);
    }
    var showG = Math.max(1, Math.round(state.a / 10 * parts.gas.length));
    for (i = 0; i < parts.gas.length; i++) {
      p = parts.gas[i];
      var onG = i < showG;
      p.mesh.visible = onG;
      if (!onG) continue;
      var a = p.base + state.animT * p.speed;
      p.mesh.position.x = Math.cos(a) * p.r;
      p.mesh.position.z = Math.sin(a) * p.r;
      p.mesh.position.y = p.y + 0.1 * Math.sin(state.animT * 2 + p.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var saltCol = state.mode === 1 ? SALTS[1].col : SALTS[0].col;
    var i;
    for (i = 0; i < parts.items.length; i++) {
      if (parts.items[i].mesh.material) parts.items[i].mesh.material.color.setHex(saltCol);
    }
    var gasCol = state.mode === 1 ? 0xfbbf24 : 0x60a5fa; // SO₂ жёлтый / CO₂ голубой
    for (i = 0; i < parts.gas.length; i++) {
      if (parts.gas[i].mesh.material) parts.gas[i].mesh.material.color.setHex(gasCol);
    }
    animate();
    if (state.mode === 2) {
      setLabel(lab, parts.label, 'сравнение реакций', 0, 2.75, 0, 0.28);
      setLabel(lab, parts.label2, 'CaCO₃ ' + fmt(mOf(0), 0) + ' г · CaSO₃ ' + fmt(mOf(1), 0) + ' г', 0, 2.4, 0, 0.26);
    } else {
      setLabel(lab, parts.label, MODES[state.mode], 0, 2.75, 0, 0.28);
      setLabel(lab, parts.label2, 'm(' + SALTS[state.mode].formula + ') = ' + fmt(mOf(state.mode), 0) + ' г', 0, 2.4, 0, 0.26);
    }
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
