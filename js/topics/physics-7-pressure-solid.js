/* ==========================================================================
   Физика 7 класс — тема «Давление твёрдых тел» (§28)
   3D: кирпич на песке; давление зависит от массы и площади опоры.
   График: давление p от площади опоры S.
   ========================================================================== */
(function () {
  'use strict';

  var G = 9.8;
  var ORIENTATIONS = {
    flat: { name: 'Плашмя', S: 0.08, w: 1.0, h: 0.25, d: 0.5 },
    edge: { name: 'На ребро', S: 0.04, w: 1.0, h: 0.5, d: 0.25 },
    upright: { name: 'Стоймя', S: 0.02, w: 0.5, h: 1.0, d: 0.25 }
  };

  var state = { mass: 10, orient: 'flat', running: true };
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

  function orient() { return ORIENTATIONS[state.orient]; }
  function force() { return state.mass * G; }
  function pressure() { return force() / orient().S; }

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
    var o = orient();
    var F = force();
    var p = pressure();

    var massOut = $('massOut');
    if (massOut) massOut.textContent = fmt(state.mass, 1) + ' кг';

    $('fForce').textContent = 'F = ' + fmt(state.mass, 1) + ' · ' + fmt(G, 1) + ' = ' + fmt(F, 1) + ' Н';
    $('fArea').textContent = 'S = ' + fmt(o.S, 2) + ' м² (' + o.name.toLowerCase() + ')';
    $('fPressure').textContent = 'p = ' + fmt(F, 1) + ' / ' + fmt(o.S, 2) + ' = ' + fmt(p, 1) + ' Па';
    $('fPressureKPa').textContent = 'p = ' + fmt(p / 1000, 3) + ' кПа';

    updateScene();
    drawGraph();
  }

  function sinkFactor() {
    var t = parts.t || 0;
    return 1 - Math.exp(-2.5 * t) * Math.cos(6 * t);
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
      radius: 9.5, theta: 0.4, phi: 1.08, target: [0, 0.6, 0], fov: 45
    });
    if (!lab) return;

    // Песок
    lab.addBox({
      width: 6, height: 0.4, depth: 3.6, color: 0xd9b78c,
      x: 0, y: -0.2, z: 0, roughness: 1
    });
    lab.addBox({
      width: 6.3, height: 0.12, depth: 3.9, color: 0x94a3b8,
      x: 0, y: -0.46, z: 0, roughness: 0.7
    });

    // Кирпич: единичный куб, масштабируется под положение
    parts.brick = lab.addBox({
      width: 1, height: 1, depth: 1, color: 0xb91c1c,
      x: 0, y: 0.125, z: 0, roughness: 0.6
    });

    lab.addLabel('Кирпич на песке', { x: 0, y: 2.45, z: 0, height: 0.32 });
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
    var o = orient();
    var p = pressure();
    var sink = (0.02 + (p / 10000) * 0.1) * sinkFactor();

    parts.brick.scale.set(o.w, o.h, o.d);
    parts.brick.position.y = o.h / 2 - sink;

    setLabel(parts.valueLabel, o.name + ': p = ' + fmt(p, 0) + ' Па', 0, Math.max(1.4, o.h + 0.6), 0, 0.34);
  }

  // =========================================================================
  // График p(S)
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

    var F = force();
    var sMax = 0.1;
    var sMinCurve = 0.018;
    var pNow = pressure();
    var pTop = F / sMinCurve;
    var yStep = niceStep(pTop / 4);
    var yMax = yStep * Math.ceil(pTop / yStep);

    var padL = 62, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(s) { return padL + (s / sMax) * plotW; }
    function yOf(p) { return padT + plotH - (p / yMax) * plotH; }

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
    ctx.fillText('площадь опоры S, м²', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('p, Па', padL + plotW, 2);

    // Кривая p = F / S
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (i = 0; i <= 60; i++) {
      val = sMinCurve + ((sMax - sMinCurve) * i) / 60;
      var px0 = xOf(val);
      var py0 = yOf(F / val);
      if (i === 0) ctx.moveTo(px0, py0);
      else ctx.lineTo(px0, py0);
    }
    ctx.stroke();

    var px = xOf(orient().S);
    var py = yOf(pNow);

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

    var label = 'S = ' + fmt(orient().S, 2) + ' м², p = ' + fmt(pNow, 0) + ' Па';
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
    ctx.fillText('p = F / S = ' + fmt(F, 1) + ' / S', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var massRange = $('massRange');
    if (massRange) {
      massRange.addEventListener('input', function () {
        state.mass = Number(massRange.value);
        parts.t = 0;
        updateReadouts();
      });
    }

    var orientationSelect = $('orientationSelect');
    if (orientationSelect) {
      orientationSelect.addEventListener('change', function () {
        state.orient = orientationSelect.value;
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
    graph.canvas = $('graphPressureSolid');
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
