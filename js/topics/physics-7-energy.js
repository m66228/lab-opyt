/* ==========================================================================
   Физика 7 класс — тема «Кинетическая и потенциальная энергия. Закон сохранения» (§39–41)
   3D: маятник; в крайней точке энергия потенциальная, в нижней — кинетическая.
   График: энергии маятника от угла отклонения.
   ========================================================================== */
(function () {
  'use strict';

  var G = 10;
  var PIVOT_Y = 4.5;
  var STRING_SCALE = 0.55;   // единиц сцены на метр длины нити

  var state = { mass: 2, L: 2, deg: 30, running: true, t: 0 };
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

  function rad() { return (state.deg * Math.PI) / 180; }
  function omega() { return Math.sqrt(G / state.L); }
  function currentAngle() { return rad() * Math.cos(omega() * state.t); }
  function height() { return state.L * (1 - Math.cos(rad())); }
  function energyMax() { return state.mass * G * height(); }
  function speedMax() { return Math.sqrt(2 * G * height()); }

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
    var hh = height();
    var Ep = energyMax();
    var v = speedMax();

    var massOut = $('massOut');
    if (massOut) massOut.textContent = fmt(state.mass, 1) + ' кг';
    var lengthOut = $('lengthOut');
    if (lengthOut) lengthOut.textContent = fmt(state.L, 1) + ' м';
    var angleOut = $('angleOut');
    if (angleOut) angleOut.textContent = fmt(state.deg, 0) + '°';

    $('fHeight').textContent =
      'h = ' + fmt(state.L, 1) + ' · (1 − cos ' + fmt(state.deg, 0) + '°) = ' + fmt(hh, 3) + ' м';
    $('fPot').textContent =
      'Eп = ' + fmt(state.mass, 1) + ' · ' + G + ' · ' + fmt(hh, 3) + ' = ' + fmt(Ep, 2) + ' Дж';
    $('fKin').textContent = 'Eк = Eп = ' + fmt(Ep, 2) + ' Дж (в нижней точке)';
    $('fSpeed').textContent =
      'v = √(2 · ' + G + ' · ' + fmt(hh, 3) + ') = ' + fmt(v, 2) + ' м/с';

    updateTimeOut();
    updateScene();
    drawGraph();
  }

  function updateTimeOut() {
    var timeOut = $('timeOut');
    if (timeOut) timeOut.textContent = 't = ' + fmt(state.t, 1) + ' с';
  }

  // =========================================================================
  // 3D-сцена
  // =========================================================================
  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;

    lab = window.Physics3D.create(stage, {
      radius: 12.5, theta: 0.35, phi: 1.1, target: [0, 2.8, 0], fov: 45
    });
    if (!lab) return;

    // Рама
    lab.addBox({
      width: 3.8, height: 0.14, depth: 0.5, color: 0x64748b,
      x: 0, y: 4.6, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 0.12, height: 4.6, depth: 0.4, color: 0x94a3b8,
      x: -1.8, y: 2.3, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 0.12, height: 4.6, depth: 0.4, color: 0x94a3b8,
      x: 1.8, y: 2.3, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addSphere({
      radius: 0.12, color: 0x475569,
      x: 0, y: PIVOT_Y, z: 0, metalness: 0.4, roughness: 0.4
    });

    // Нить (единичная длина, масштабируется) и шарик
    parts.string = lab.addCylinder({
      radius: 0.025, height: 1, color: 0x334155,
      x: 0, y: 3.8, z: 0, roughness: 0.6
    });
    parts.bob = lab.addSphere({
      radius: 0.24, color: 0xef4444,
      x: 0, y: 3.5, z: 0, roughness: 0.35, metalness: 0.2
    });

    lab.addLabel('Маятник', { x: -2.1, y: 5.05, z: 0, height: 0.32 });
    parts.valueLabel = {};

    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.t += dt;
      updateTimeOut();
      updateScene();
      drawGraph();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var a = currentAngle();
    var Ls = state.L * STRING_SCALE;

    var bx = Ls * Math.sin(a);
    var by = PIVOT_Y - Ls * Math.cos(a);

    parts.bob.position.x = bx;
    parts.bob.position.y = by;

    parts.string.scale.y = Ls;
    parts.string.position.x = bx / 2;
    parts.string.position.y = (PIVOT_Y + by) / 2;
    parts.string.rotation.z = a;

    setLabel(
      parts.valueLabel,
      'Eп = Eк = ' + fmt(energyMax(), 2) + ' Дж, v = ' + fmt(speedMax(), 2) + ' м/с',
      0, 5.25, 0, 0.34
    );
  }

  // =========================================================================
  // График E(θ)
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
    var green = '#22c55e';

    var aMax = (state.deg * Math.PI) / 180;
    var eMax = energyMax();

    var padL = 58, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(degVal) { return padL + (degVal / state.deg) * plotW; }
    function yOf(e) { return padT + plotH - (e / eMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= 4; i++) {
      val = (i * eMax) / 4;
      y = yOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(val, 2), padL - 8, y);
    }

    for (i = 0; i <= 2; i++) {
      val = (i * state.deg) / 2;
      x = xOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(fmt(val, 0) + '°', x, padT + plotH + 8);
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
    ctx.fillText('угол отклонения θ, °', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('E, Дж', padL + plotW, 2);

    // Кривые Eп(θ) и Eк(θ)
    var s;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = accent;
    ctx.beginPath();
    for (s = 0; s <= 40; s++) {
      var deg = (s / 40) * state.deg;
      var ep = state.mass * G * state.L * (1 - Math.cos((deg * Math.PI) / 180));
      if (s === 0) ctx.moveTo(xOf(deg), yOf(ep));
      else ctx.lineTo(xOf(deg), yOf(ep));
    }
    ctx.stroke();

    ctx.strokeStyle = green;
    ctx.beginPath();
    for (s = 0; s <= 40; s++) {
      var deg2 = (s / 40) * state.deg;
      var ep2 = state.mass * G * state.L * (1 - Math.cos((deg2 * Math.PI) / 180));
      var ek = eMax - ep2;
      if (s === 0) ctx.moveTo(xOf(deg2), yOf(ek));
      else ctx.lineTo(xOf(deg2), yOf(ek));
    }
    ctx.stroke();

    // Точки текущего положения маятника: Eп и Eк
    var angNow = currentAngle();
    var degNow = Math.abs((angNow * 180) / Math.PI);
    var px = xOf(degNow);
    var epNow = state.mass * G * state.L * (1 - Math.cos(angNow));
    var ekNow = eMax - epNow;

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(px, yOf(epNow), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = surfaceColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = green;
    ctx.beginPath();
    ctx.arc(px, yOf(ekNow), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = surfaceColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Легенда
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = accent;
    ctx.fillText('— Eп', padL + 8, padT + 4);
    ctx.fillStyle = green;
    ctx.fillText('— Eк', padL + 58, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var massRange = $('massRange');
    if (massRange) {
      massRange.addEventListener('input', function () {
        state.mass = Number(massRange.value);
        state.t = 0;
        updateReadouts();
      });
    }

    var lengthRange = $('lengthRange');
    if (lengthRange) {
      lengthRange.addEventListener('input', function () {
        state.L = Number(lengthRange.value);
        state.t = 0;
        updateReadouts();
      });
    }

    var angleRange = $('angleRange');
    if (angleRange) {
      angleRange.addEventListener('input', function () {
        state.deg = Number(angleRange.value);
        state.t = 0;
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
    graph.canvas = $('graphEnergy');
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
