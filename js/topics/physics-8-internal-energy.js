/* ==========================================================================
   Физика 8 класс — тема «Внутренняя энергия» (§1)
   3D: частицы внутри тела колеблются; при нагревании — быстрее.
   График: внутренняя энергия E от температуры T.
   ========================================================================== */
(function () {
  'use strict';

  var C_WATER = 4200;   // Дж/(кг·°C)
  var MASS = 2;         // кг
  var F_FRICTION = 200; // Н — сила трения в модели
  var FRICTION_TIME = 5; // с
  var T_MIN = 0, T_MAX = 200;

  var state = { T: 60, v: 4, running: true };
  var lab = null, parts = { particles: [] };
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

  function energyJ() { return C_WATER * MASS * state.T; }
  function frictionWork() { return F_FRICTION * state.v * FRICTION_TIME; }
  function frictionDeltaT() { return frictionWork() / (C_WATER * MASS); }
  function speedFactor() { return Math.sqrt((state.T + 273) / 273); }

  function setLabel(holder, text, x, y, z, height) {
    if (!lab) return;
    if (holder.obj && holder.text === text) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: height || 0.3 });
  }

  // =========================================================================
  // Живой расчёт
  // =========================================================================
  function updateReadouts() {
    var tempOut = $('tempOut');
    if (tempOut) tempOut.textContent = fmt(state.T, 0) + ' °C';
    var frictionOut = $('frictionOut');
    if (frictionOut) frictionOut.textContent = fmt(state.v, 1) + ' м/с';

    $('fEnergy').textContent =
      'E = ' + fmt(C_WATER, 0) + ' · ' + fmt(MASS, 0) + ' · ' + fmt(state.T, 0) +
      ' = ' + fmt(energyJ() / 1000, 3) + ' кДж';

    $('fParticleSpeed').textContent =
      'v / v₀ = √((T + 273) / 273) = ' + fmt(speedFactor(), 2) + ' раза';

    $('fFrictionWork').textContent =
      'A = ' + fmt(F_FRICTION, 0) + ' · ' + fmt(state.v, 1) + ' · ' + fmt(FRICTION_TIME, 0) +
      ' = ' + fmt(frictionWork(), 0) + ' Дж';

    $('fFrictionHeat').textContent =
      'ΔT = ' + fmt(frictionWork(), 0) + ' / (' + fmt(C_WATER, 0) + ' · ' + fmt(MASS, 0) + ') = ' +
      fmt(frictionDeltaT(), 2) + ' °C';

    updateScene();
    drawGraph();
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
      radius: 12, theta: 0.5, phi: 1.05, target: [0, 1.7, 0], fov: 45
    });
    if (!lab) return;

    // Тело — полупрозрачный куб
    parts.cube = lab.addBox({
      width: 2.6, height: 2.6, depth: 2.6, color: 0x93c5fd,
      x: 0, y: 1.7, z: 0, opacity: 0.18, transparent: true,
      roughness: 0.4, metalness: 0.05, depthWrite: false
    });

    // Частицы внутри тела
    var total = 42;
    for (var i = 0; i < total; i++) {
      var bx = (Math.random() - 0.5) * 1.9;
      var by = 1.7 + (Math.random() - 0.5) * 1.9;
      var bz = (Math.random() - 0.5) * 1.9;
      var p = lab.addSphere({
        radius: 0.11, color: 0x3b82f6,
        x: bx, y: by, z: bz, roughness: 0.35, metalness: 0.1
      });
      parts.particles.push({
        mesh: p,
        bx: bx, by: by, bz: bz,
        phase: Math.random() * Math.PI * 2,
        ax: Math.random() * Math.PI * 2,
        ay: Math.random() * Math.PI * 2,
        az: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 0.6
      });
    }

    // Трущаяся пластина сверху
    parts.rubber = lab.addBox({
      width: 0.9, height: 0.16, depth: 0.9, color: 0x64748b,
      x: 0, y: 3.1, z: 0, metalness: 0.4, roughness: 0.4
    });

    lab.addLabel('Тело', { x: 0, y: 0.1, z: 1.6, height: 0.3 });
    parts.label = {};

    parts.t = 0;
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      updateAnimTime();
      animateScene(dt);
    });
  }

  function animateScene(dt) {
    if (!lab || !parts.ready) return;

    // Частицы колеблются вокруг своих мест, быстрее при высокой T
    var omega = 2.2 + state.T * 0.045;
    var amp = 0.07 + state.T * 0.0007;
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i];
      var ph = parts.t * omega * p.speed;
      p.mesh.position.x = p.bx + Math.sin(ph + p.ax) * amp;
      p.mesh.position.y = p.by + Math.sin(ph * 1.13 + p.ay) * amp;
      p.mesh.position.z = p.bz + Math.sin(ph * 0.91 + p.az) * amp;
    }

    // Пластина трётся о тело: скорость движения зависит от ползунка v
    var slide = Math.sin(parts.t * (0.6 + state.v * 0.45)) * 0.85;
    parts.rubber.position.x = slide;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;

    // Цвет частиц: синий при 0 °C, красный при 200 °C
    var k = Math.max(0, Math.min(1, state.T / T_MAX));
    var r = 0.23 + 0.7 * k;
    var g = 0.45 - 0.25 * k;
    var b = 0.96 - 0.8 * k;
    for (var i = 0; i < parts.particles.length; i++) {
      parts.particles[i].mesh.material.color.setRGB(r, g, b);
      if (parts.particles[i].mesh.material.emissive) {
        parts.particles[i].mesh.material.emissive.setRGB(r * 0.25, g * 0.1, 0);
      }
    }
    if (parts.cube && parts.cube.material) {
      parts.cube.material.color.setRGB(0.58 + 0.35 * k, 0.77 - 0.3 * k, 0.99 - 0.6 * k);
    }

    setLabel(
      parts.label,
      'T = ' + fmt(state.T, 0) + ' °C,  E = ' + fmt(energyJ() / 1000, 2) + ' кДж',
      0, 4.0, 0, 0.3
    );
  }

  // =========================================================================
  // График E(T)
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

    var eMaxKj = (C_WATER * MASS * T_MAX) / 1000;
    var eNowKj = energyJ() / 1000;
    var yStep = niceStep(eMaxKj / 4);
    var yMax = yStep * Math.ceil(eMaxKj / yStep);

    var padL = 62, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(t) { return padL + ((t - T_MIN) / (T_MAX - T_MIN)) * plotW; }
    function yOf(e) { return padT + plotH - (e / yMax) * plotH; }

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
      val = T_MIN + ((T_MAX - T_MIN) * i) / 4;
      x = xOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(fmt(val, 0), x, padT + plotH + 8);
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
    ctx.fillText('температура T, °C', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('E, кДж', padL + plotW, 2);

    // Прямая E = c·m·T (в кДж: 8,4 · T)
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(T_MIN), yOf(0));
    ctx.lineTo(xOf(T_MAX), yOf(eMaxKj));
    ctx.stroke();

    var px = xOf(state.T);
    var py = yOf(eNowKj);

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

    var label = 'T = ' + fmt(state.T, 0) + ' °C, E = ' + fmt(eNowKj, 2) + ' кДж';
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
    ctx.fillText('E = c · m · T = ' + fmt(C_WATER, 0) + ' · ' + fmt(MASS, 0) + ' · T', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var tempRange = $('tempRange');
    if (tempRange) {
      tempRange.addEventListener('input', function () {
        state.T = Number(tempRange.value);
        updateReadouts();
      });
    }

    var frictionRange = $('frictionRange');
    if (frictionRange) {
      frictionRange.addEventListener('input', function () {
        state.v = Number(frictionRange.value);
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
