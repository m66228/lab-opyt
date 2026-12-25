/* ==========================================================================
   Физика 7 класс — тема «Механическая работа. КПД. Мощность» (§36–38)
   3D: кран поднимает груз на высоту s силой F.
   График: работа A от пути s.
   ========================================================================== */
(function () {
  'use strict';

  var BEAM_Y = 4.34;        // низ верхней балки в сцене
  var LOAD_BASE_Y = 0.42;   // центр груза на полу
  var LIFT_SCALE = 0.24;    // единиц сцены на метр подъёма

  var state = { F: 100, s: 3, t: 10, running: true };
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

  function work() { return state.F * state.s; }
  function power() { return work() / state.t; }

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
    var A = work();
    var N = power();

    var forceOut = $('forceOut');
    if (forceOut) forceOut.textContent = fmt(state.F, 0) + ' Н';
    var distanceOut = $('distanceOut');
    if (distanceOut) distanceOut.textContent = fmt(state.s, 1) + ' м';
    var timeOut = $('timeOut');
    if (timeOut) timeOut.textContent = fmt(state.t, 0) + ' с';

    $('fWork').textContent = 'A = ' + fmt(state.F, 0) + ' · ' + fmt(state.s, 1) + ' = ' + fmt(A, 1) + ' Дж';
    $('fPower').textContent = 'N = ' + fmt(A, 1) + ' / ' + fmt(state.t, 0) + ' = ' + fmt(N, 2) + ' Вт';
    $('fWorkKJ').textContent = 'A = ' + fmt(A / 1000, 3) + ' кДж';
    $('fPowerKW').textContent = 'N = ' + fmt(N / 1000, 3) + ' кВт';

    updateScene();
    drawGraph();
  }

  function liftProgress() {
    var period = 6;
    var p = ((parts.t || 0) % period) / period;
    if (p < 0.5) return p / 0.5;
    if (p < 0.62) return 1;
    if (p < 0.9) return 1 - (p - 0.62) / 0.28;
    return 0;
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
      radius: 11.5, theta: 0.4, phi: 1.1, target: [0, 2.2, 0], fov: 45
    });
    if (!lab) return;

    // Рама крана
    lab.addBox({
      width: 4.4, height: 0.12, depth: 1.4, color: 0x475569,
      x: 0, y: 0.06, z: 0, metalness: 0.3, roughness: 0.55
    });
    lab.addBox({
      width: 0.16, height: 4.4, depth: 0.5, color: 0x94a3b8,
      x: -1.8, y: 2.2, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 0.16, height: 4.4, depth: 0.5, color: 0x94a3b8,
      x: 1.8, y: 2.2, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 4.0, height: 0.16, depth: 0.6, color: 0x64748b,
      x: 0, y: 4.42, z: 0, metalness: 0.3, roughness: 0.5
    });

    // Трос
    parts.rope = lab.addCylinder({
      radius: 0.03, height: 1, color: 0x334155,
      x: 0, y: 3.0, z: 0, roughness: 0.6
    });

    // Груз
    parts.load = lab.addBox({
      width: 0.8, height: 0.6, depth: 0.8, color: 0xf59e0b,
      x: 0, y: LOAD_BASE_Y, z: 0, roughness: 0.45, metalness: 0.2
    });

    lab.addLabel('Подъёмный кран', { x: 0, y: 5.05, z: 0, height: 0.34 });
    parts.valueLabel = {};

    parts.t = 0;
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      updateAnimTime();
      updateScene();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var loadY = LOAD_BASE_Y + state.s * LIFT_SCALE * liftProgress();
    parts.load.position.y = loadY;

    var loadTop = loadY + 0.3;
    var ropeH = Math.max(0.05, BEAM_Y - loadTop);
    parts.rope.scale.y = ropeH;
    parts.rope.position.y = BEAM_Y - ropeH / 2;

    setLabel(parts.valueLabel, 'F = ' + fmt(state.F, 0) + ' Н, s = ' + fmt(state.s, 1) + ' м, A = ' + fmt(work(), 0) + ' Дж', 1.5, 3.6, 0, 0.34);
  }

  // =========================================================================
  // График A(s)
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

    var sMax = 10;
    var aNow = work();
    var aTop = Math.max(50, state.F * sMax);
    var yStep = niceStep(aTop / 4);
    var yMax = yStep * Math.ceil(aTop / yStep);

    var padL = 58, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(s) { return padL + (s / sMax) * plotW; }
    function yOf(a) { return padT + plotH - (a / yMax) * plotH; }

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

    for (i = 0; i <= 5; i++) {
      val = (i * sMax) / 5;
      x = xOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(val), x, padT + plotH + 8);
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
    ctx.fillText('перемещение s, м', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('A, Дж', padL + plotW, 2);

    // Прямая A = F · s
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(sMax), yOf(state.F * sMax));
    ctx.stroke();

    var px = xOf(state.s);
    var py = yOf(aNow);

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

    var label = 's = ' + fmt(state.s, 1) + ' м, A = ' + fmt(aNow, 1) + ' Дж';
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
    ctx.fillText('A = F · s = ' + fmt(state.F, 0) + ' · s', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var forceRange = $('forceRange');
    if (forceRange) {
      forceRange.addEventListener('input', function () {
        state.F = Number(forceRange.value);
        updateReadouts();
      });
    }

    var distanceRange = $('distanceRange');
    if (distanceRange) {
      distanceRange.addEventListener('input', function () {
        state.s = Number(distanceRange.value);
        updateReadouts();
      });
    }

    var timeRange = $('timeRange');
    if (timeRange) {
      timeRange.addEventListener('input', function () {
        state.t = Number(timeRange.value);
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
    graph.canvas = $('graphWork');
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
