/* ==========================================================================
   Физика 7 класс — тема «Инерция» (§19)
   3D: шайба скользит по поверхности и останавливается из-за трения.
   График: скорость шайбы от времени v(t).
   ========================================================================== */
(function () {
  'use strict';

  var SURFACES = {
    ice: { name: 'Лёд', mu: 0.1, color: 0xbae6fd },
    wood: { name: 'Дерево', mu: 0.4, color: 0xd6a97a },
    carpet: { name: 'Ковёр', mu: 0.8, color: 0x9a6b4f }
  };
  var G = 10;                 // м/с²
  var MASS = 1;               // кг
  var TRACK_SCALE = 0.9;      // единиц сцены на метр
  var PUCK_START = -6.2;
  var DROP_X = TRACK_SCALE * 13; // запас хода

  var state = { v0: 3, surface: 'ice', running: true };
  var lab = null, parts = { animT: 0, hold: 0 };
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

  function surf() { return SURFACES[state.surface]; }
  function accel() { return surf().mu * G; }
  function stopTime() { return state.v0 / accel(); }
  function stopDist() { return (state.v0 * state.v0) / (2 * accel()); }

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
    var s = surf();
    var a = accel();
    var t = stopTime();
    var d = stopDist();

    var speedOut = $('speedOut');
    if (speedOut) speedOut.textContent = fmt(state.v0, 1) + ' м/с';

    $('fAccel').textContent = 'a = ' + fmt(s.mu, 2) + ' · ' + G + ' = ' + fmt(a, 2) + ' м/с²';
    $('fFriction').textContent = 'Fтр = ' + fmt(s.mu, 2) + ' · ' + fmt(MASS, 0) + ' · ' + G + ' = ' + fmt(s.mu * MASS * G, 2) + ' Н';
    $('fTime').textContent = 't = ' + fmt(state.v0, 1) + ' / ' + fmt(a, 2) + ' = ' + fmt(t, 2) + ' с';
    $('fDistance').textContent =
      's = ' + fmt(state.v0, 1) + '² / (2 · ' + fmt(a, 2) + ') = ' + fmt(d, 2) + ' м';

    updateScene();
    drawGraph();
  }

  function updateAnimTime() {
    var el = $('animTime');
    if (el) el.textContent = 't = ' + fmt(parts.animT || 0, 1) + ' с';
  }

  // =========================================================================
  // 3D-сцена
  // =========================================================================
  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;

    lab = window.Physics3D.create(stage, {
      radius: 11.5, theta: 0.4, phi: 1.08, target: [0, 0.6, 0], fov: 45
    });
    if (!lab) return;

    parts.surface = lab.addBox({
      width: 13.4, height: 0.12, depth: 2.4, color: 0xbae6fd,
      x: 0, y: 0.06, z: 0, roughness: 0.7
    });

    parts.puck = lab.addCylinder({
      radius: 0.32, height: 0.16, color: 0xf59e0b,
      x: PUCK_START, y: 0.2, z: 0, roughness: 0.35, metalness: 0.3
    });

    // Направление движения
    lab.addCone({
      radius: 0.14, height: 0.4, color: 0x334155,
      x: 5.8, y: 0.22, z: 0, rz: -Math.PI / 2, roughness: 0.5
    });

    lab.addLabel('Шайба', { x: -4.6, y: 0.9, z: 0, height: 0.32 });
    parts.surfaceLabel = {};

    parts.ready = true;

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      var a = accel();
      var tStop = state.v0 / a;
      if (tStop <= 0) return;

      if (parts.animT < tStop) {
        parts.animT = Math.min(tStop, parts.animT + dt);
      } else {
        parts.hold += dt;
        if (parts.hold > 1.2) {
          parts.animT = 0;
          parts.hold = 0;
        }
      }

      var tt = Math.min(parts.animT, tStop);
      var s = state.v0 * tt - 0.5 * a * tt * tt;
      var x = PUCK_START + s * TRACK_SCALE;
      if (x > PUCK_START + 12.2) x = PUCK_START + 12.2;
      parts.puck.position.x = x;

      updateAnimTime();
      drawGraph();
    });

    updateScene();
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var s = surf();
    parts.surface.material.color.setHex(s.color);
    setLabel(parts.surfaceLabel, 'Поверхность: ' + s.name + ', μ = ' + fmt(s.mu, 2), -2.8, 1.1, 0, 0.32);
  }

  // =========================================================================
  // График v(t)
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

    var a = accel();
    var tStop = Math.max(0.05, stopTime());
    var vMax = Math.max(0.5, state.v0);

    var padL = 54, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(t) { return padL + (t / tStop) * plotW; }
    function yOf(v) { return padT + plotH - (v / vMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= 4; i++) {
      val = (i * vMax) / 4;
      y = yOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(val, 1), padL - 8, y);
    }

    for (i = 0; i <= 4; i++) {
      val = (i * tStop) / 4;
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
    ctx.fillText('время t, с', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('v, м/с', padL + plotW, 2);

    // Прямая v = v0 − a · t
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(state.v0));
    ctx.lineTo(xOf(tStop), yOf(0));
    ctx.stroke();

    // Текущая точка анимации
    var tt = Math.min(parts.animT, tStop);
    var vNow = Math.max(0, state.v0 - a * tt);
    var px = xOf(tt);
    var py = yOf(vNow);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = surfaceColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    var label = 't = ' + fmt(tt, 2) + ' с, v = ' + fmt(vNow, 2) + ' м/с';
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
    ctx.fillText('v = v₀ − a · t', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var speedRange = $('speedRange');
    if (speedRange) {
      speedRange.addEventListener('input', function () {
        state.v0 = Number(speedRange.value);
        parts.animT = 0;
        parts.hold = 0;
        updateReadouts();
      });
    }

    var surfaceSelect = $('surfaceSelect');
    if (surfaceSelect) {
      surfaceSelect.addEventListener('change', function () {
        state.surface = surfaceSelect.value;
        parts.animT = 0;
        parts.hold = 0;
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
    graph.canvas = $('graphInertia');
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
