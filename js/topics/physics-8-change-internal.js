/* ==========================================================================
   Физика 8 класс — тема «Способы изменения внутренней энергии» (§2)
   3D: тело (вода 1 кг) нагревается нагревателем, трением пластины или сжатием поршня.
   График: температура T от времени t.
   ========================================================================== */
(function () {
  'use strict';

  var C_WATER = 4200;    // Дж/(кг·°C)
  var MASS = 1;          // кг
  var T0 = 20;           // начальная температура, °C
  var T_MAX = 60;        // верхняя граница шкалы времени, с
  var V_FRICTION = 2;    // скорость пластины при трении, м/с
  var U_COMPRESS = 0.5;  // скорость поршня при сжатии, м/с

  var MODES = {
    heat: {
      forceLabel: 'Мощность нагревателя P',
      unit: 'Вт',
      amountLabel: 'Количество теплоты Q = P · t',
      deltaTLabel: 'Изменение температуры ΔT = Q / (c · m)',
      process: 'Энергия передаётся телу нагревателем',
      graphFormula: 'Q = P · t,  ΔT = Q / (c · m)'
    },
    friction: {
      forceLabel: 'Сила трения F',
      unit: 'Н',
      amountLabel: 'Работа силы трения A = F · v · t',
      deltaTLabel: 'Изменение температуры ΔT = A / (c · m)',
      process: 'Работа силы трения переходит во внутреннюю энергию',
      graphFormula: 'A = F · v · t,  ΔT = A / (c · m)'
    },
    compression: {
      forceLabel: 'Сила сжатия F',
      unit: 'Н',
      amountLabel: 'Работа сжатия A = F · u · t',
      deltaTLabel: 'Изменение температуры ΔT = A / (c · m)',
      process: 'Работа сжатия переходит во внутреннюю энергию',
      graphFormula: 'A = F · u · t,  ΔT = A / (c · m)'
    }
  };

  var state = { mode: 'heat', t: 20, force: 800, running: true };
  var lab = null, parts = { particles: [], glow: [] };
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

  function speedFor() {
    if (state.mode === 'friction') return V_FRICTION;
    if (state.mode === 'compression') return U_COMPRESS;
    return 0;
  }

  function energyAt(t) {
    if (state.mode === 'heat') return state.force * t;
    return state.force * speedFor() * t;
  }

  function energyJ() { return energyAt(state.t); }
  function deltaTAt(t) { return energyAt(t) / (C_WATER * MASS); }
  function deltaT() { return deltaTAt(state.t); }
  function finalT() { return T0 + deltaT(); }
  function heatRatio() { return Math.max(0, Math.min(1, deltaT() / 15)); }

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
    var m = MODES[state.mode] || MODES.heat;

    var forceLabel = $('forceLabel');
    if (forceLabel) forceLabel.textContent = m.forceLabel;
    var forceOut = $('forceOut');
    if (forceOut) forceOut.textContent = fmt(state.force, 0) + ' ' + m.unit;
    var timeOut = $('timeOut');
    if (timeOut) timeOut.textContent = fmt(state.t, 0) + ' с';

    $('fAmountLabel').textContent = m.amountLabel;
    $('fDeltaTLabel').textContent = m.deltaTLabel;
    $('fProcess').textContent = m.process;

    var A = energyJ();
    if (state.mode === 'heat') {
      $('fAmount').textContent =
        'Q = ' + fmt(state.force, 0) + ' · ' + fmt(state.t, 0) +
        ' = ' + fmt(A / 1000, 3) + ' кДж';
    } else {
      $('fAmount').textContent =
        'A = ' + fmt(state.force, 0) + ' · ' + fmt(speedFor(), 1) + ' · ' + fmt(state.t, 0) +
        ' = ' + fmt(A / 1000, 3) + ' кДж';
    }

    $('fDeltaT').textContent =
      'ΔT = ' + fmt(A, 0) + ' / (' + fmt(C_WATER, 0) + ' · ' + fmt(MASS, 0) + ') = ' +
      fmt(deltaT(), 2) + ' °C';

    $('fFinalT').textContent =
      'T = ' + fmt(T0, 0) + ' + ' + fmt(deltaT(), 2) + ' = ' + fmt(finalT(), 2) + ' °C';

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

    // Основание
    lab.addBox({
      width: 2.6, height: 0.12, depth: 2.6, color: 0x475569,
      x: 0, y: 0.06, z: 0, metalness: 0.3, roughness: 0.55
    });

    // Нагреватель (теплопередача)
    parts.heater = lab.addBox({
      width: 1.8, height: 0.12, depth: 1.8, color: 0xf97316,
      x: 0, y: 0.3, z: 0, emissive: 0x7c2d12, roughness: 0.5
    });

    // Тёплые частицы, которые поднимаются от нагревателя
    var i;
    for (i = 0; i < 6; i++) {
      var gx = (Math.random() - 0.5) * 1.2;
      var gz = (Math.random() - 0.5) * 1.2;
      var g = lab.addSphere({
        radius: 0.07, color: 0xfb923c, emissive: 0xea580c,
        x: gx, y: 0.6, z: gz, roughness: 0.4
      });
      parts.glow.push({ mesh: g, x: gx, z: gz, phase: Math.random() });
    }

    // Тело — полупрозрачный куб
    parts.block = lab.addBox({
      width: 1.6, height: 1.6, depth: 1.6, color: 0x93c5fd,
      x: 0, y: 1.25, z: 0, opacity: 0.22, transparent: true,
      roughness: 0.4, metalness: 0.05, depthWrite: false
    });

    // Частицы внутри тела
    for (i = 0; i < 24; i++) {
      var bx = (Math.random() - 0.5) * 1.15;
      var by = 1.25 + (Math.random() - 0.5) * 1.15;
      var bz = (Math.random() - 0.5) * 1.15;
      var p = lab.addSphere({
        radius: 0.07, color: 0x3b82f6,
        x: bx, y: by, z: bz, roughness: 0.35, metalness: 0.1
      });
      parts.particles.push({
        mesh: p,
        bx: bx, by: by, bz: bz,
        ax: Math.random() * Math.PI * 2,
        ay: Math.random() * Math.PI * 2,
        az: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 0.6
      });
    }

    // Пластина для трения
    parts.plate = lab.addBox({
      width: 0.9, height: 0.16, depth: 0.9, color: 0x64748b,
      x: 0, y: 2.14, z: 0, metalness: 0.35, roughness: 0.45
    });

    // Поршень для сжатия
    parts.piston = lab.addBox({
      width: 1.4, height: 0.24, depth: 1.4, color: 0x475569,
      x: 0, y: 2.5, z: 0, metalness: 0.3, roughness: 0.5
    });
    parts.rod = lab.addBox({
      width: 0.3, height: 0.8, depth: 0.3, color: 0x94a3b8,
      x: 0, y: 3.02, z: 0, metalness: 0.3, roughness: 0.5
    });

    lab.addLabel('Тело: вода 1 кг', { x: 0, y: 0.12, z: 1.6, height: 0.26 });
    parts.valueLabel = {};

    parts.t = 0;
    parts.ready = true;
    animateScene();
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      updateAnimTime();
      animateScene();
    });
  }

  function animateScene() {
    if (!lab || !parts.ready) return;

    // Пластина трётся о тело: чем больше сила, тем быстрее движение
    var w = 1.1 + state.force * 0.0012;
    parts.plate.position.x = Math.sin(parts.t * w) * 0.85;

    // Поршень ходит вверх и вниз
    var ph = 0.5 - 0.5 * Math.cos(parts.t * 2);
    parts.piston.position.y = 2.5 - 0.3 * ph;
    parts.rod.position.y = parts.piston.position.y + 0.52;

    // Тёплые частицы поднимаются от нагревателя
    for (var g = 0; g < parts.glow.length; g++) {
      var gl = parts.glow[g];
      var f = (parts.t * 0.6 * (0.5 + state.force / 2000) + gl.phase) % 1;
      gl.mesh.position.y = 0.5 + f * 1.45;
      gl.mesh.position.x = gl.x + Math.sin(parts.t * 2 + gl.phase * 6) * 0.08;
      gl.mesh.position.z = gl.z;
    }

    // Частицы тела колеблются сильнее при большем нагреве
    var k = heatRatio();
    var omega = 2.2 + 3.5 * k;
    var amp = 0.05 + 0.07 * k;
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i];
      var pph = parts.t * omega * p.speed;
      p.mesh.position.x = p.bx + Math.sin(pph + p.ax) * amp;
      p.mesh.position.y = p.by + Math.sin(pph * 1.13 + p.ay) * amp;
      p.mesh.position.z = p.bz + Math.sin(pph * 0.91 + p.az) * amp;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;

    // Видимость приспособлений по выбранному способу
    var heat = state.mode === 'heat';
    var friction = state.mode === 'friction';
    var compression = state.mode === 'compression';
    parts.heater.visible = heat;
    for (var g = 0; g < parts.glow.length; g++) parts.glow[g].mesh.visible = heat;
    parts.plate.visible = friction;
    parts.piston.visible = compression;
    parts.rod.visible = compression;

    // Цвет тела и частиц: синий при малом нагреве, красный при сильном
    var k = heatRatio();
    var r = 0.23 + 0.7 * k;
    var gr = 0.45 - 0.25 * k;
    var b = 0.96 - 0.8 * k;
    for (var i = 0; i < parts.particles.length; i++) {
      parts.particles[i].mesh.material.color.setRGB(r, gr, b);
      if (parts.particles[i].mesh.material.emissive) {
        parts.particles[i].mesh.material.emissive.setRGB(r * 0.25, gr * 0.1, 0);
      }
    }
    if (parts.block && parts.block.material) {
      parts.block.material.color.setRGB(0.58 + 0.35 * k, 0.77 - 0.3 * k, 0.99 - 0.6 * k);
    }

    setLabel(
      parts.valueLabel,
      'T = ' + fmt(finalT(), 2) + ' °C  (+' + fmt(deltaT(), 2) + ' °C)',
      0, 3.6, 0, 0.3
    );
  }

  // =========================================================================
  // График T(t)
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

    var dTmax = deltaTAt(T_MAX);
    var span = Math.max(1.5, dTmax * 1.15);
    var yStep = niceStep(span / 4);
    var yTicks = Math.max(1, Math.ceil(span / yStep));
    var yMax = T0 + yStep * yTicks;

    var padL = 62, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(t) { return padL + (t / T_MAX) * plotW; }
    function yOf(T) { return padT + plotH - ((T - T0) / (yMax - T0)) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= yTicks; i++) {
      val = T0 + i * yStep;
      y = yOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(val, yStep < 1 ? 1 : 0), padL - 8, y);
    }

    for (i = 0; i <= 4; i++) {
      val = (T_MAX * i) / 4;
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
    ctx.fillText('время t, с', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('T, °C', padL + plotW, 2);

    // Прямая T(t) при текущих параметрах
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(T0));
    ctx.lineTo(xOf(T_MAX), yOf(T0 + dTmax));
    ctx.stroke();

    var px = xOf(state.t);
    var py = yOf(finalT());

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

    var label = 't = ' + fmt(state.t, 0) + ' с, T = ' + fmt(finalT(), 2) + ' °C';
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

    var m = MODES[state.mode] || MODES.heat;
    ctx.fillStyle = accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(m.graphFormula, padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var modeSelect = $('modeSelect');
    if (modeSelect) {
      modeSelect.addEventListener('change', function () {
        state.mode = modeSelect.value;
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

    var forceRange = $('forceRange');
    if (forceRange) {
      forceRange.addEventListener('input', function () {
        state.force = Number(forceRange.value);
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
    graph.canvas = $('graphTemp');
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
