/* Химия 8 — Строение атома: ядро, электронная оболочка. */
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
  var lab = null, parts = { label: {}, label2: {}, ready: false, items: [] };
  var graph = null;

  var MODES = ["протоны", "электроны", "нейтроны"];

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
    // Столбчатая диаграмма: протоны, нейтроны, электроны
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 3, xStep: 3, yMin: 0, yMax: 10, yStep: 2, xFmt: function () { return ''; }, xLabel: 'частицы', yLabel: 'число' });
    if (g.plotW <= 10) return;
    var Z = Math.max(1, Math.min(10, Math.round(state.a)));
    var N = Math.max(1, Math.min(10, Math.round(state.b)));
    var bars = [
      { v: Z, col: '#ef4444', name: 'p⁺', hot: state.mode === 0 },
      { v: N, col: '#94a3b8', name: 'n⁰', hot: state.mode === 2 },
      { v: Z, col: '#3b82f6', name: 'e⁻', hot: state.mode === 1 }
    ];
    var bw = g.plotW / 3 * 0.44;
    var y0 = g.yOf(0);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      var cx = g.xOf(i + 0.5);
      var top = g.yOf(Math.min(10, b.v));
      ctx.globalAlpha = b.hot ? 1 : 0.72;
      ctx.fillStyle = b.col;
      ctx.fillRect(cx - bw / 2, top, bw, y0 - top);
      ctx.globalAlpha = 1;
      if (b.hot) {
        ctx.strokeStyle = c.strong; ctx.lineWidth = 2;
        ctx.strokeRect(cx - bw / 2, top, bw, y0 - top);
      }
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(b.name, cx, y0 + 6);
      ctx.fillStyle = c.text; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(b.v, 0), cx, top - 3);
    }
  }

  function update() {
    var SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
    var Z = Math.max(1, Math.min(10, Math.round(state.a)));
    var N = Math.max(1, Math.min(10, Math.round(state.b)));
    var sym = SYM[Z - 1];
    if ($('rAOut')) $('rAOut').textContent = fmt(Z, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(N, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = Z + ' протонов';
    if ($('lvB')) $('lvB').textContent = N + ' нейтронов';
    if ($('lvResult')) $('lvResult').textContent = 'A = ' + (Z + N) + ', e⁻ = ' + Z;
    if ($('lvEq')) $('lvEq').textContent = sym + ': Z=' + Z + ', A=' + (Z + N) + ' (' + Z + 'p, ' + N + 'n, ' + Z + 'e⁻)';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.6, phi: 1.05, target: [0, 0.6, 0] });
    if (!lab) return;

    parts.protons = [];
    parts.neutrons = [];
    parts.electrons = [];
    parts.rings = [];

    // Ядро: протоны и нейтроны плотно упакованы в кластер (точки золотой спирали)
    var R = 0.46, COUNT = 20;
    function nucleonPos(k) {
      var t = (k + 0.5) / COUNT;
      var ny = 1 - 2 * t;
      var rxy = Math.sqrt(Math.max(0, 1 - ny * ny));
      var phi = k * 2.39996;
      return [Math.cos(phi) * rxy * R, 0.6 + ny * R, Math.sin(phi) * rxy * R];
    }
    for (var i = 0; i < 10; i++) {
      var pp = nucleonPos(i * 2);
      parts.protons.push(lab.addSphere({ radius: 0.18, color: 0xef4444, x: pp[0], y: pp[1], z: pp[2] }));
      var np = nucleonPos(i * 2 + 1);
      parts.neutrons.push(lab.addSphere({ radius: 0.18, color: 0x94a3b8, x: np[0], y: np[1], z: np[2] }));
    }

    // Две орбиты-кольца вокруг ядра
    var orbitR = [1.5, 2.0];
    for (var o = 0; o < orbitR.length; o++) {
      parts.rings.push(lab.addTorus({ radius: orbitR[o], tube: 0.02, color: 0x93c5fd, opacity: 0.6, x: 0, y: 0.6, z: 0, rx: Math.PI / 2 }));
    }

    // Электроны на орбитах (до 10)
    for (var e = 0; e < 10; e++) {
      var orbit = e % 2;
      var mesh = lab.addSphere({ radius: 0.12, color: 0x3b82f6, x: orbitR[orbit], y: 0.6, z: 0 });
      parts.electrons.push({ mesh: mesh, orbit: orbit, base: e / 10 * Math.PI * 2, speed: orbit ? 1.3 : 1.8, phase: e });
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
    var orbitR = [1.5, 2.0];
    for (var i = 0; i < parts.electrons.length; i++) {
      var el = parts.electrons[i];
      var a = el.base + state.animT * el.speed;
      el.mesh.position.x = Math.cos(a) * orbitR[el.orbit];
      el.mesh.position.z = Math.sin(a) * orbitR[el.orbit];
      el.mesh.position.y = 0.6;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
    var Z = Math.max(1, Math.min(10, Math.round(state.a)));
    var N = Math.max(1, Math.min(10, Math.round(state.b)));
    var sym = SYM[Z - 1];
    var i;
    // Подсветка по режиму: протоны / электроны / нейтроны
    for (i = 0; i < parts.protons.length; i++) {
      parts.protons[i].visible = i < Z;
      if (parts.protons[i].material) parts.protons[i].material.emissive.setHex(state.mode === 0 ? 0x7f1d1d : 0x000000);
      parts.protons[i].scale.setScalar(state.mode === 0 ? 1.12 : 1);
    }
    for (i = 0; i < parts.neutrons.length; i++) {
      parts.neutrons[i].visible = i < N;
      if (parts.neutrons[i].material) parts.neutrons[i].material.emissive.setHex(state.mode === 2 ? 0x334155 : 0x000000);
      parts.neutrons[i].scale.setScalar(state.mode === 2 ? 1.12 : 1);
    }
    for (i = 0; i < parts.electrons.length; i++) {
      parts.electrons[i].mesh.visible = i < Z;
      if (parts.electrons[i].mesh.material) parts.electrons[i].mesh.material.emissive.setHex(state.mode === 1 ? 0x1e3a8a : 0x000000);
    }
    var ringCol = state.mode === 1 ? 0x60a5fa : 0x93c5fd;
    for (i = 0; i < parts.rings.length; i++) {
      if (parts.rings[i].material) parts.rings[i].material.color.setHex(ringCol);
    }
    animate();
    setLabel(lab, parts.label, sym + ' (Z=' + Z + ', A=' + (Z + N) + ')', 0, 3.0, 0, 0.3);
    setLabel(lab, parts.label2, (MODES[state.mode] || '') + ': ' + Z + 'p, ' + N + 'n, ' + Z + 'e⁻', 0, 2.55, 0, 0.24);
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
