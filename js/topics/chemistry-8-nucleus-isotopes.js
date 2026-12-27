/* Химия 8 — Состав атомного ядра. Изотопы. */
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

  var state = { mode: 0, a: 0, b: 4, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false, protons: [], neutrons: [], electrons: [] };
  var graph = null;

  // Изотопы: Z — число протонов (заряд ядра), N — число нейтронов, A = Z + N.
  var ISO = [
    { el: 'H', name: 'протий', Z: 1, N: 0 },
    { el: 'H', name: 'дейтерий', Z: 1, N: 1 },
    { el: 'H', name: 'тритий', Z: 1, N: 2 },
    { el: 'He', name: 'гелий-3', Z: 2, N: 1 },
    { el: 'He', name: 'гелий-4', Z: 2, N: 2 },
    { el: 'C', name: 'углерод-12', Z: 6, N: 6 },
    { el: 'C', name: 'углерод-13', Z: 6, N: 7 },
    { el: 'C', name: 'углерод-14', Z: 6, N: 8 },
    { el: 'O', name: 'кислород-16', Z: 8, N: 8 },
    { el: 'O', name: 'кислород-18', Z: 8, N: 10 }
  ];
  var MODES = ISO.map(function (i) { return i.name; });
  var EL_Y = 1.0;
  var MAX_P = 8, MAX_N = 10, MAX_E = 8;

  function elCol(el) {
    if (el === 'H') return '#cbd5e1';
    if (el === 'He') return '#c084fc';
    if (el === 'C') return '#64748b';
    if (el === 'O') return '#ef4444';
    return '#94a3b8';
  }

  // Равномерное распределение m нуклонов внутри сферы (спираль Фибоначчи)
  function clusterPos(m, R) {
    var p = [], i, t, phi, theta, gr = Math.PI * (1 + Math.sqrt(5));
    for (i = 0; i < m; i++) {
      t = (i + 0.5) / m;
      phi = Math.acos(1 - 2 * t);
      theta = gr * i;
      p.push([R * Math.sin(phi) * Math.cos(theta), EL_Y + R * Math.cos(phi), R * Math.sin(phi) * Math.sin(theta)]);
    }
    return p;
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

  // Тематический график: массовое число A = Z + N для изотопов
  function drawGraph(ctx, w, h, c) {
    var n = ISO.length, i, maxA = 0;
    for (i = 0; i < n; i++) maxA = Math.max(maxA, ISO[i].Z + ISO[i].N);
    var yMax = maxA <= 4 ? 4 : maxA <= 8 ? 8 : maxA <= 12 ? 12 : 20;
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: n, xStep: 1, yMin: 0, yMax: yMax, yStep: yMax / 4,
      xLabel: 'изотоп (Z — заряд ядра)', yLabel: 'A — массовое число',
      xFmt: function (v) { var k = Math.round(v); return (k >= 0 && k < n) ? (ISO[k].el + ' Z=' + ISO[k].Z) : ''; }
    });
    if (g.plotW <= 10) return;
    var A, x1, x2, yTop, yBase;
    ctx.font = '11px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (i = 0; i < n; i++) {
      A = ISO[i].Z + ISO[i].N;
      x1 = g.xOf(i + 0.12); x2 = g.xOf(i + 0.88);
      yTop = g.yOf(A); yBase = g.yOf(0);
      ctx.fillStyle = (i === state.mode) ? c.accent : elCol(ISO[i].el);
      ctx.fillRect(x1, yTop, x2 - x1, yBase - yTop);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText('A=' + A, (x1 + x2) / 2, yTop - 3);
    }
  }

  function update() {
    var iso = ISO[state.mode] || ISO[0];
    var A = iso.Z + iso.N;
    if ($('rAOut')) $('rAOut').textContent = fmt(state.mode + 1, 0) + ' / ' + ISO.length;
    if ($('rBOut')) $('rBOut').textContent = '×' + fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'протонов Z = ' + fmt(iso.Z, 0) + ', нейтронов N = ' + fmt(iso.N, 0);
    if ($('lvB')) $('lvB').textContent = 'масштаб ×' + fmt(state.b, 0);
    if ($('lvResult')) $('lvResult').textContent = sup(A) + iso.el + ' (' + iso.name + '): A = ' + fmt(A, 0) + ' = ' + iso.Z + 'p + ' + iso.N + 'n; e⁻: ' + iso.Z;
    if ($('lvEq')) {
      var arr = [], i;
      for (i = 0; i < ISO.length; i++) {
        if (ISO[i].el !== iso.el) continue;
        var s = sup(ISO[i].Z + ISO[i].N) + ISO[i].el + ': ' + ISO[i].Z + 'p + ' + ISO[i].N + 'n';
        if (i === state.mode) s = '«' + s + '»';
        arr.push(s);
      }
      $('lvEq').textContent = 'Изотопы ' + iso.el + ': ' + arr.join('; ');
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.6, phi: 1.05, target: [0, EL_Y, 0] });
    if (!lab) return;
    var i;
    // Пул протонов (красные) и нейтронов (серые) — видимость по изотопу
    for (i = 0; i < MAX_P; i++) parts.protons.push(lab.addSphere({ radius: 0.17, color: 0xef4444, emissive: 0x7f1d1d, x: 0, y: EL_Y, z: 0 }));
    for (i = 0; i < MAX_N; i++) parts.neutrons.push(lab.addSphere({ radius: 0.17, color: 0x64748b, x: 0, y: EL_Y, z: 0 }));
    // Пул электронов на оболочке (по числу Z)
    for (i = 0; i < MAX_E; i++) parts.electrons.push(lab.addSphere({ radius: 0.12, color: 0xf59e0b, emissive: 0x78350f, x: 1.6, y: EL_Y, z: 0 }));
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
    var iso = ISO[state.mode] || ISO[0];
    var Z = iso.Z, Re = 1.4 + 0.16 * Z;
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      e.visible = i < Z;
      if (!e.visible) continue;
      var a = state.animT * 1.1 + i * (Math.PI * 2 / Math.max(1, Z));
      e.position.x = Math.cos(a) * Re;
      e.position.z = Math.sin(a) * Re;
      e.position.y = EL_Y + 0.3 * Math.sin(a * 2 + i);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var iso = ISO[state.mode] || ISO[0];
    var m = iso.Z + iso.N;
    var R = 0.20 + 0.13 * Math.cbrt(m);
    var pos = clusterPos(m, R);
    var leftP = iso.Z, leftN = iso.N, pi = 0, ni = 0, i, mesh, isP;
    for (i = 0; i < m; i++) {
      if (leftP > 0 && leftN > 0) isP = (i % 2 === 0);
      else isP = (leftP > 0);
      if (isP) { mesh = parts.protons[pi++]; leftP--; }
      else { mesh = parts.neutrons[ni++]; leftN--; }
      if (mesh) {
        mesh.visible = true;
        mesh.position.x = pos[i][0]; mesh.position.y = pos[i][1]; mesh.position.z = pos[i][2];
      }
    }
    for (i = pi; i < parts.protons.length; i++) parts.protons[i].visible = false;
    for (i = ni; i < parts.neutrons.length; i++) parts.neutrons[i].visible = false;
    lab.setOrbit(null, null, 12 - state.b);
    animate();
    var text = sup(iso.Z + iso.N) + iso.el + ' (' + iso.name + '): ' + iso.Z + 'p + ' + iso.N + 'n';
    setLabel(lab, parts.label, text, 0, EL_Y + 1.15, 0, 0.28);
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode'), ra = $('rA');
    if (sel) sel.addEventListener('change', function () {
      state.mode = Number(sel.selectedIndex) || 0;
      state.a = state.mode + 1;
      if (ra) ra.value = state.mode + 1;
      update();
    });
    if (ra) ra.addEventListener('input', function () {
      state.a = Number(ra.value) || 1;
      state.mode = Math.max(0, Math.min(ISO.length - 1, state.a - 1));
      if (sel) sel.selectedIndex = state.mode;
      update();
    });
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
