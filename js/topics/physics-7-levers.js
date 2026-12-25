/* ==========================================================================
   Физика 7 класс — тема «Простые механизмы: рычаг, блок, наклонная плоскость» (§42)
   3D: рычаг на опоре с грузами на разных плечах.
   График: уравновешивающая сила F₂ от правого плеча l₂.
   ========================================================================== */
(function () {
  'use strict';

  var BEAM_Y = 2.2;
  var SCALE = 1.6;            // единиц сцены на метр плеча
  var state = { F1: 40, l1: 0.4, l2: 1, running: true };
  var lab = null, parts = {};
  var graph = { canvas: null, wrap: null, w: 0, h: 0 };

  function $(id) { return document.getElementById(id); }

  function fmt(value, digits) {
    if (!isFinite(value)) return '—';
    var d = digits == null ? 2 : digits;
    var s = value.toFixed(d);
    if (s.indexOf('.') !== -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  }

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.body).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }

  function niceStep(x) {
    if (!(x > 0)) return 1;
    var pow = Math.pow(10, Math.floor(Math.log(x) / Math.LN10));
    var f = x / pow;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * pow;
  }

  function moment() { return state.F1 * state.l1; }
  function force2() { return moment() / state.l2; }
  function gain() { return state.l2 / state.l1; }

  function setLabel(holder, text, x, y, z, height) {
    if (!lab) return;
    if (holder.obj && holder.text === text) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: height || 0.32 });
  }

  // =========================================================================
  // Живой расчёт
  // =========================================================================
  function updateReadouts() {
    var M = moment();
    var F2 = force2();
    var g = gain();

    var forceOut = $('forceOut');
    if (forceOut) forceOut.textContent = fmt(state.F1, 0) + ' Н';
    var arm1Out = $('arm1Out');
    if (arm1Out) arm1Out.textContent = fmt(state.l1, 2) + ' м';
    var arm2Out = $('arm2Out');
    if (arm2Out) arm2Out.textContent = fmt(state.l2, 2) + ' м';

    $('fMoment').textContent = 'M₁ = ' + fmt(state.F1, 0) + ' · ' + fmt(state.l1, 2) + ' = ' + fmt(M, 2) + ' Н·м';
    $('fForce2').textContent = 'F₂ = ' + fmt(M, 2) + ' / ' + fmt(state.l2, 2) + ' = ' + fmt(F2, 2) + ' Н';
    $('fGain').textContent =
      'F₁ / F₂ = ' + fmt(state.F1, 0) + ' / ' + fmt(F2, 2) + ' = ' + fmt(g, 2) + ' раза (l₂ / l₁ = ' + fmt(g, 2) + ')';
    $('fCheck').textContent =
      'F₂ · l₂ = ' + fmt(F2, 2) + ' · ' + fmt(state.l2, 2) + ' = ' + fmt(F2 * state.l2, 2) + ' Н·м — моменты равны';

    updateScene();
    drawGraph();
  }

  function tiltAngle() {
    var t = parts.t || 0;
    return 0.09 * Math.exp(-1.1 * t) * Math.cos(5 * t);
  }

  function updateAnimTime() {
    var el = $('animTime');
    if (el) el.textContent = 't = ' + fmt(parts.t || 0, 1) + ' с';
  }

  // =========================================================================
  // 3D-сцена
  // =========================================================================
  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;

    lab = window.Physics3D.create(stage, {
      radius: 13, theta: 0.35, phi: 1.1, target: [0, 1.8, 0], fov: 45
    });
    if (!lab) return;

    // Основание и опора
    lab.addBox({
      width: 2.6, height: 0.12, depth: 1.0, color: 0x475569,
      x: 0, y: 0.06, z: 0, metalness: 0.3, roughness: 0.55
    });
    lab.addBox({
      width: 0.3, height: 2.0, depth: 0.5, color: 0x94a3b8,
      x: 0, y: 1.12, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addSphere({
      radius: 0.13, color: 0xf59e0b,
      x: 0, y: BEAM_Y, z: 0, metalness: 0.4, roughness: 0.35
    });

    // Балка (единичная длина, масштабируется)
    parts.beam = lab.addBox({
      width: 1, height: 0.14, depth: 0.3, color: 0x64748b,
      x: 0, y: BEAM_Y, z: 0, metalness: 0.35, roughness: 0.45
    });

    // Грузы: слева F₁, справа F₂
    parts.leftLoad = lab.addBox({
      width: 0.45, height: 1, depth: 0.45, color: 0x3b82f6,
      x: -0.6, y: 2.8, z: 0, roughness: 0.45, metalness: 0.2
    });
    parts.rightLoad = lab.addBox({
      width: 0.45, height: 1, depth: 0.45, color: 0xef4444,
      x: 1.4, y: 2.8, z: 0, roughness: 0.45, metalness: 0.2
    });

    lab.addLabel('Рычаг', { x: 0, y: 3.85, z: 0, height: 0.34 });
    parts.valueLabel = {};

    parts.t = 0;
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      if (parts.t > 9) parts.t = 0;
      updateAnimTime();
      updateScene();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var l1s = state.l1 * SCALE;
    var l2s = state.l2 * SCALE;
    var F2 = force2();
    var sinA = Math.sin(tiltAngle());

    parts.beam.scale.x = l1s + l2s;
    parts.beam.position.x = (l2s - l1s) / 2;
    parts.beam.position.y = BEAM_Y + ((l2s - l1s) / 2) * sinA;
    parts.beam.rotation.z = tiltAngle();

    var h1 = 0.3 + Math.min(1, state.F1 / 500) * 0.9;
    var h2 = 0.3 + Math.min(1, F2 / 500) * 0.9;

    // Левое плечо
    parts.leftLoad.position.x = -l1s;
    parts.leftLoad.scale.y = h1;
    parts.leftLoad.position.y = BEAM_Y - l1s * sinA + 0.07 + h1 / 2;

    // Правое плечо
    parts.rightLoad.position.x = l2s;
    parts.rightLoad.scale.y = h2;
    parts.rightLoad.position.y = BEAM_Y + l2s * sinA + 0.07 + h2 / 2;

    setLabel(
      parts.valueLabel,
      'F₁ · l₁ = F₂ · l₂: ' + fmt(state.F1, 0) + ' · ' + fmt(state.l1, 2) + ' = ' + fmt(F2, 2) + ' · ' + fmt(state.l2, 2),
      0, 3.4, 0, 0.32
    );
  }

  // =========================================================================
  // График F₂(l₂)
  // =========================================================================
  function drawGraph() {
    if (!graph.canvas || !graph.w) return;
    var w = graph.w, h = graph.h;
    var ctx = graph.canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    var textColor = cssVar('--text-muted', '#475569');
    var strongColor = cssVar('--text-main', '#0f172a');
    var lineColor = cssVar('--border-color', '#e2e8f0');
    var surfaceColor = cssVar('--bg-surface', '#ffffff');
    var accent = cssVar('--accent', '#4f46e5');

    var M = moment();
    var lMin = 0.1, lMax = 2;
    var fNow = force2();
    var yLim = (M / lMin) * 1.15;
    var yStep = niceStep(yLim / 4);
    var yMax = yStep * Math.ceil(yLim / yStep);

    var padL = 62, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(l) { return padL + ((l - lMin) / (lMax - lMin)) * plotW; }
    function yOf(f) { return padT + plotH - (f / yMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= 4; i++) {
      val = i * yStep;
      y = yOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(val, 0), padL - 8, y);
    }

    for (i = 0; i <= 4; i++) {
      val = lMin + ((lMax - lMin) * i) / 4;
      x = xOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(fmt(val, 2), x, padT + plotH + 8);
    }

    ctx.strokeStyle = textColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = strongColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('правое плечо l₂, м', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('F₂, Н', padL + plotW, 2);

    // Кривая F₂ = M₁ / l₂
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (i = 0; i <= 60; i++) {
      val = lMin + ((lMax - lMin) * i) / 60;
      var px0 = xOf(val);
      var py0 = yOf(M / val);
      if (i === 0) ctx.moveTo(px0, py0);
      else ctx.lineTo(px0, py0);
    }
    ctx.stroke();

    var px = xOf(state.l2);
    var py = yOf(fNow);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, padT + plotH);
    ctx.moveTo(px, py);
    ctx.lineTo(padL, py);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = surfaceColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    var label = 'l₂ = ' + fmt(state.l2, 2) + ' м, F₂ = ' + fmt(fNow, 2) + ' Н';
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = strongColor;
    var tw = ctx.measureText(label).width;
    if (px > padL + plotW - tw - 24) {
      ctx.textAlign = 'right';
      ctx.fillText(label, px - 10, py < padT + 40 ? py + 10 : py - 24);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(label, px + 10, py < padT + 40 ? py + 10 : py - 24);
    }

    ctx.fillStyle = accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('F₂ = M₁ / l₂ = ' + fmt(M, 2) + ' / l₂', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var forceRange = $('forceRange');
    if (forceRange) {
      forceRange.addEventListener('input', function () {
        state.F1 = Number(forceRange.value);
        parts.t = 0;
        updateReadouts();
      });
    }

    var arm1Range = $('arm1Range');
    if (arm1Range) {
      arm1Range.addEventListener('input', function () {
        state.l1 = Number(arm1Range.value);
        parts.t = 0;
        updateReadouts();
      });
    }

    var arm2Range = $('arm2Range');
    if (arm2Range) {
      arm2Range.addEventListener('input', function () {
        state.l2 = Number(arm2Range.value);
        parts.t = 0;
        updateReadouts();
      });
    }

    var animToggle = $('animToggle');
    if (animToggle) {
      animToggle.addEventListener('click', function () {
        state.running = !state.running;
        animToggle.textContent = state.running ? 'Пауза' : 'Старт';
        animToggle.setAttribute('aria-pressed', state.running ? 'true' : 'false');
      });
    }

    var solutionToggle = $('solutionToggle');
    var solutionBody = $('solutionBody');
    if (solutionToggle && solutionBody) {
      solutionToggle.addEventListener('click', function () {
        var open = solutionBody.classList.toggle('is-open');
        solutionToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        solutionToggle.textContent = open ? 'Скрыть решение' : 'Показать решение';
      });
    }
  }

  function initGraph() {
    graph.canvas = $('graphLever');
    if (!graph.canvas) return;
    graph.wrap = graph.canvas.parentElement;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = graph.wrap.clientWidth || 480;
      var hh = graph.wrap.clientHeight || 260;
      graph.canvas.width = Math.round(w * dpr);
      graph.canvas.height = Math.round(hh * dpr);
      graph.canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      graph.w = w;
      graph.h = hh;
    }

    resize();
    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); drawGraph(); }).observe(graph.wrap);
    }
    window.addEventListener('resize', function () { resize(); drawGraph(); });
  }

  function watchTheme() {
    if (!window.MutationObserver) return;
    new MutationObserver(function () { drawGraph(); })
      .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  function init() {
    initGraph();
    buildScene();
    bindEvents();
    updateReadouts();
    watchTheme();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
