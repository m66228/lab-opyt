/* Химия 8 — Электронные уровни и подуровни. s-, p-орбитали. */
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

  var state = { mode: 0, a: 1, b: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false, sMesh: [], sBase: [], pMesh: [], pBase: [] };
  var graph = null;

  var MODES = ["s-орбиталь", "p-орбиталь", "сравнение"];
  var S_MAX = 80, P_MAX = 120;
  var COL_S = 0x3b82f6, COL_P = 0xef4444;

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

  // Тематический график: радиальная плотность электронного облака
  function drawGraph(ctx, w, h, c) {
    var n = state.a;
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 6, xStep: 1, yMin: 0, yMax: 1.05, yStep: 0.25,
      xLabel: 'r — расстояние от ядра', yLabel: 'радиальная плотность',
      yFmt: function (v) { return fmt(v, 2); }
    });
    if (g.plotW <= 10) return;
    function curve(kind, col) {
      var rp = (kind === 1 ? 1.3 : 1.0) * n * 0.85;
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
      for (var i = 0; i <= 90; i++) {
        var r = i / 90 * 6;
        var d = (r * r) / (rp * rp) * Math.exp(2 - 2 * r / rp); // максимум = 1 при r = rp
        var px = g.xOf(r), py = g.yOf(d);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    if (state.mode === 0) curve(0, c.accent);
    else if (state.mode === 1) curve(1, c.accent);
    else { curve(0, c.accent); curve(1, '#ef4444'); }
  }

  // Точки облака: s — сфера, p — три «гантели» по осям x, y, z
  function cloudPoints(mode, level) {
    var res = { s: [], p: [] };
    var R = 0.7 + 0.3 * level;
    var i, k;
    if (mode === 0 || mode === 2) {
      var ns = mode === 2 ? 40 : S_MAX;
      for (i = 0; i < ns; i++) {
        var u = (i + 0.5) / ns;
        var phi = Math.acos(1 - 2 * u);
        var theta = i * 2.399963;
        var rr = R * Math.cbrt(0.2 + 0.8 * ((i * 37 % 11) / 11));
        res.s.push({ x: rr * Math.sin(phi) * Math.cos(theta), y: rr * Math.sin(phi) * Math.sin(theta), z: rr * Math.cos(phi) });
      }
    }
    if (mode === 1 || mode === 2) {
      var axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      var per = mode === 2 ? 10 : 20;
      var rp = R * (mode === 2 ? 1.0 : 1.15);
      for (k = 0; k < 3; k++) {
        for (var sgn = -1; sgn <= 1; sgn += 2) {
          for (i = 0; i < per; i++) {
            var t = (i + 0.5) / per;
            var along = rp * (0.4 + 0.9 * t) * sgn;
            var width = rp * 0.4 * Math.sin(Math.PI * t);
            var ang = i * 2.399963 + k * 1.7;
            var px = axes[k][0] * along, py = axes[k][1] * along, pz = axes[k][2] * along;
            if (k === 0) { py += Math.cos(ang) * width; pz += Math.sin(ang) * width; }
            else if (k === 1) { px += Math.cos(ang) * width; pz += Math.sin(ang) * width; }
            else { px += Math.cos(ang) * width; py += Math.sin(ang) * width; }
            res.p.push({ x: px, y: py, z: pz });
          }
        }
      }
    }
    return res;
  }

  function update() {
    var n = state.a;
    if ($('rAOut')) $('rAOut').textContent = fmt(n, 0);
    if ($('rBOut')) $('rBOut').textContent = '×' + fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'уровень n = ' + fmt(n, 0);
    if ($('lvB')) $('lvB').textContent = 'масштаб ×' + fmt(state.b, 0);
    if ($('lvResult')) {
      if (state.mode === 0) $('lvResult').textContent = 'форма: сфера; орбиталей: 1 (до 2 e⁻)';
      else if (state.mode === 1) $('lvResult').textContent = 'форма: гантель; орбиталей: 3 (до 6 e⁻)';
      else $('lvResult').textContent = 's — сфера, p — три гантели по осям';
    }
    if ($('lvEq')) {
      if (state.mode === 0) $('lvEq').textContent = 'n=' + fmt(n, 0) + ': s-орбиталь — сферическое облако';
      else if (state.mode === 1) $('lvEq').textContent = 'n=' + fmt(n, 0) + ': три p-орбитали (гантели) по осям x, y, z';
      else $('lvEq').textContent = 'сравнение при n=' + fmt(n, 0) + ': сфера (s) и три гантели (p)';
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.6, phi: 1.0, target: [0, 0.4, 0] });
    if (!lab) return;
    lab.addSphere({ radius: 0.16, color: 0xf59e0b, emissive: 0x78350f, x: 0, y: 0.4, z: 0 });
    var i;
    for (i = 0; i < S_MAX; i++) {
      parts.sMesh.push(lab.addSphere({ radius: 0.07, color: COL_S, x: 0, y: 0, z: 0, opacity: 0.85, transparent: true, depthWrite: false }));
      parts.sBase.push({ x: 0, y: 0, z: 0 });
    }
    for (i = 0; i < P_MAX; i++) {
      parts.pMesh.push(lab.addSphere({ radius: 0.07, color: COL_P, x: 0, y: 0, z: 0, opacity: 0.85, transparent: true, depthWrite: false }));
      parts.pBase.push({ x: 0, y: 0, z: 0 });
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
    var ca = Math.cos(state.animT * 0.4), sa = Math.sin(state.animT * 0.4);
    var i, b, m;
    for (i = 0; i < parts.sMesh.length; i++) {
      m = parts.sMesh[i];
      if (!m.visible) continue;
      b = parts.sBase[i];
      m.position.x = b.x * ca - b.z * sa;
      m.position.z = b.x * sa + b.z * ca;
      m.position.y = b.y;
    }
    for (i = 0; i < parts.pMesh.length; i++) {
      m = parts.pMesh[i];
      if (!m.visible) continue;
      b = parts.pBase[i];
      m.position.x = b.x * ca - b.z * sa;
      m.position.z = b.x * sa + b.z * ca;
      m.position.y = b.y;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var pts = cloudPoints(state.mode, state.a);
    lab.setOrbit(null, null, 12 - state.b);
    var i;
    for (i = 0; i < parts.sMesh.length; i++) {
      if (i < pts.s.length) {
        parts.sMesh[i].visible = true;
        parts.sBase[i] = pts.s[i];
      } else parts.sMesh[i].visible = false;
    }
    for (i = 0; i < parts.pMesh.length; i++) {
      if (i < pts.p.length) {
        parts.pMesh[i].visible = true;
        parts.pBase[i] = pts.p[i];
      } else parts.pMesh[i].visible = false;
    }
    animate();
    setLabel(lab, parts.label, MODES[state.mode] + ', n = ' + fmt(state.a, 0), 0, 2.0, 0, 0.28);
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
