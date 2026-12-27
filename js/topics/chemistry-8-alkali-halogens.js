/* Химия 8 — Семейства щелочных металлов и галогенов. */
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
  var lab = null, parts = { label: {}, label2: {}, label3: {}, ready: false, metal: null, halogen: null, eMetal: null, eHal: null };
  var graph = null;

  var MODES = ["щелочные металлы", "галогены", "сравнение"];
  // щелочные металлы: отдают 1 e⁻, активность растёт вниз (1..5)
  var ALK = ["Li", "Na", "K", "Rb", "Cs"];
  // галогены: принимают 1 e⁻, активность падает вниз (5..1)
  var HAL = ["F", "Cl", "Br", "I", "At"];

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

  // индекс выбранного элемента в списке (0..N-1)
  function elIdx() {
    var n = ALK.length;
    var i = (state.a - 1) % n;
    if (i < 0) i += n;
    return i;
  }

  function drawGraph(ctx, w, h, c) {
    var idx = elIdx();
    var nA = ALK.length;
    var labels, values;
    if (state.mode === 1) {
      // галогены: активность падает вниз (N..1)
      labels = HAL; values = HAL.map(function (_, k) { return nA - k; });
    } else if (state.mode === 2) {
      // сравнение: щелочные металлы (1..N) + галогены (N..1)
      labels = ALK.concat(HAL);
      values = ALK.map(function (_, k) { return k + 1; }).concat(HAL.map(function (_, k) { return nA - k; }));
    } else {
      // щелочные металлы: активность растёт вниз (1..N)
      labels = ALK; values = ALK.map(function (_, k) { return k + 1; });
    }
    var n = values.length;
    var g = frame(ctx, w, h, {
      c: c, xMin: -0.5, xMax: n - 0.5, xStep: 1, yMin: 0, yMax: nA + 1, yStep: 1,
      xLabel: 'элемент', yLabel: 'активность',
      xFmt: function (v) { var i = Math.round(v); return (i >= 0 && i < n) ? labels[i] : ''; }
    });
    if (g.plotW <= 10) return;
    var bw = (g.plotW / n) * 0.5;
    for (var i = 0; i < n; i++) {
      var val = values[i];
      var cx = g.xOf(i), top = g.yOf(val), bot = g.yOf(0);
      var sel = (state.mode === 2) ? (i === idx || i === idx + nA) : (i === idx);
      var base = (state.mode === 2) ? (i < nA ? c.accent : '#22c55e') : (state.mode === 1 ? '#22c55e' : c.accent);
      ctx.globalAlpha = sel ? 1 : 0.45;
      ctx.fillStyle = base;
      ctx.fillRect(cx - bw / 2, top, bw, bot - top);
      ctx.globalAlpha = 1;
      if (sel) {
        ctx.strokeStyle = c.strong; ctx.lineWidth = 2;
        ctx.strokeRect(cx - bw / 2, top, bw, bot - top);
        ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText(fmt(val, 0), cx, top - 4);
      }
    }
  }

  function update() {
    var idx = elIdx();
    var nA = ALK.length;
    var elK = ALK[idx], elH = HAL[idx];
    var actK = idx + 1, actH = nA - idx;
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    var lvA, lvB, lvResult, lvEq;
    if (state.mode === 1) {
      lvA = elH;
      lvB = 'принимает 1 e⁻';
      lvResult = 'активность: ' + fmt(actH, 0);
      lvEq = elH + ' + e⁻ → ' + elH + '⁻';
    } else if (state.mode === 2) {
      lvA = 'Me: ' + elK + ' | Hal: ' + elH;
      lvB = 'Me отдаёт 1 e⁻, Hal принимает 1 e⁻';
      lvResult = 'Me ' + fmt(actK, 0) + ' · Hal ' + fmt(actH, 0);
      lvEq = elK + ' − e⁻ → ' + elK + '⁺   ' + elH + ' + e⁻ → ' + elH + '⁻';
    } else {
      lvA = elK;
      lvB = 'отдаёт 1 e⁻';
      lvResult = 'активность: ' + fmt(actK, 0);
      lvEq = elK + ' − e⁻ → ' + elK + '⁺';
    }
    if ($('lvA')) $('lvA').textContent = lvA;
    if ($('lvB')) $('lvB').textContent = lvB;
    if ($('lvResult')) $('lvResult').textContent = lvResult;
    if ($('lvEq')) $('lvEq').textContent = lvEq;
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.4, 0] });
    if (!lab) return;

    // атом щелочного металла (слева) — серебристый
    parts.metal = lab.addSphere({ radius: 0.85, color: 0xcbd5e1, x: -2.2, y: 1.5, z: 0, metalness: 0.7, roughness: 0.25 });
    // атом галогена (справа) — зелёный
    parts.halogen = lab.addSphere({ radius: 0.85, color: 0x22c55e, x: 2.2, y: 1.5, z: 0, metalness: 0.2, roughness: 0.5 });

    // электроны — жёлтые
    parts.eMetal = lab.addSphere({ radius: 0.2, color: 0xfacc15, emissive: 0xfde047, x: -2.2, y: 1.5, z: 0 });
    parts.eHal = lab.addSphere({ radius: 0.2, color: 0xfacc15, emissive: 0xfde047, x: 2.2, y: 1.5, z: 0 });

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
    var period = 2.0;
    var u = (state.animT % period) / period; // 0..1 — фаза перелёта электрона

    // металл: электрон улетает в сторону от атома
    if (parts.metal && parts.metal.visible && parts.eMetal) {
      parts.eMetal.visible = true;
      parts.eMetal.position.x = parts.metal.position.x - u * 2.2;
      parts.eMetal.position.y = parts.metal.position.y + Math.sin(u * Math.PI) * 0.5;
      parts.eMetal.position.z = 0;
    }
    // галоген: электрон прилетает к атому справа
    if (parts.halogen && parts.halogen.visible && parts.eHal) {
      parts.eHal.visible = true;
      parts.eHal.position.x = parts.halogen.position.x + 2.2 - u * 2.2;
      parts.eHal.position.y = parts.halogen.position.y + Math.sin(u * Math.PI) * 0.5;
      parts.eHal.position.z = 0;
    }
    // подпись e⁻ следует за активным электроном
    if (parts.label3.obj) {
      var ref = (state.mode === 1 && parts.eHal) ? parts.eHal : parts.eMetal;
      if (ref && ref.visible) parts.label3.obj.position.set(ref.position.x, ref.position.y + 0.45, 0);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var idx = elIdx();
    var elK = ALK[idx], elH = HAL[idx];
    var sc = 0.7 + state.b * 0.06; // масштаб от ползунка B
    var showMetal = state.mode !== 1;
    var showHal = state.mode === 1 || state.mode === 2;

    if (parts.metal) { parts.metal.visible = showMetal; parts.metal.scale.setScalar(sc); }
    if (parts.halogen) { parts.halogen.visible = showHal; parts.halogen.scale.setScalar(sc); }
    if (parts.eMetal) parts.eMetal.visible = showMetal;
    if (parts.eHal) parts.eHal.visible = showHal;

    setLabel(lab, parts.label, elK + '⁺', -2.2, 2.6, 0, 0.32);
    setLabel(lab, parts.label2, elH + '⁻', 2.2, 2.6, 0, 0.32);
    setLabel(lab, parts.label3, 'e⁻', 0, 2.0, 0, 0.26);
    if (parts.label.obj) parts.label.obj.visible = showMetal;
    if (parts.label2.obj) parts.label2.obj.visible = showHal;
    if (parts.label3.obj) parts.label3.obj.visible = showMetal || showHal;

    animate();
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
