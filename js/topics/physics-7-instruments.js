/* ==========================================================================
   Физика 7 класс — тема «Измерительные приборы. Цена деления» (§7)
   3D: шкала прибора с делениями и указателем отсчёта.
   График: погрешность Δ от цены деления C.
   ========================================================================== */
(function () {
  'use strict';

  var DEVICES = {
    ruler: { name: 'Линейка', unit: 'см', min: 0, max: 10, digits: 2, color: 0xe2b98a },
    menzurka: { name: 'Мензурка', unit: 'мл', min: 0, max: 100, digits: 0, color: 0x93c5fd },
    thermometer: { name: 'Термометр', unit: '°C', min: -20, max: 50, digits: 0, color: 0xf87171 },
    dynamometer: { name: 'Динамометр', unit: 'Н', min: 0, max: 5, digits: 2, color: 0x94a3b8 }
  };

  var state = { device: 'ruler', divisions: 10, index: 5, running: true };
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

  function device() { return DEVICES[state.device]; }
  function price() { var d = device(); return (d.max - d.min) / state.divisions; }

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.body).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }

  function spanText(d) {
    if (d.min < 0) return '(' + fmt(d.max, 0) + ' − (−' + fmt(-d.min, 0) + '))';
    return '(' + fmt(d.max, 0) + ' − ' + fmt(d.min, 0) + ')';
  }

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
    var d = device();
    var C = price();
    var delta = C / 2;
    var k = Math.min(state.index, state.divisions);
    state.index = k;
    var reading = d.min + k * C;

    var divOut = $('divisionsOut');
    if (divOut) divOut.textContent = String(state.divisions);

    var idxRange = $('indexRange');
    if (idxRange) {
      idxRange.max = String(state.divisions);
      if (Number(idxRange.value) !== k) idxRange.value = String(k);
    }
    var idxOut = $('indexOut');
    if (idxOut) idxOut.textContent = String(k) + ' из ' + state.divisions;

    $('fLimits').textContent = d.name + ': от ' + fmt(d.min, 0) + ' до ' + fmt(d.max, 0) + ' ' + d.unit;
    $('fPrice').textContent = 'C = ' + spanText(d) + ' / ' + state.divisions + ' = ' + fmt(C, d.digits) + ' ' + d.unit;
    $('fError').textContent = 'Δ = ' + fmt(C, d.digits) + ' / 2 = ' + fmt(delta, d.digits) + ' ' + d.unit;
    $('fReading').textContent =
      fmt(d.min, 0) + ' + ' + k + ' · ' + fmt(C, d.digits) + ' = ' + fmt(reading, d.digits) + ' ' + d.unit;
    $('fResult').textContent = fmt(reading, d.digits) + ' ± ' + fmt(delta, d.digits) + ' ' + d.unit;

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
      radius: 9.5, theta: 0.3, phi: 1.05, target: [0, 0.9, 0], fov: 45
    });
    if (!lab) return;

    var THREE = lab.THREE;

    // Подставка
    lab.addBox({
      width: 4.2, height: 0.06, depth: 0.9, color: 0x94a3b8,
      x: 0, y: 0.03, z: 0, metalness: 0.3, roughness: 0.5
    });

    // Корпус шкалы
    parts.bar = lab.addBox({
      width: 4.6, height: 0.5, depth: 0.8, color: 0xe2b98a,
      x: 0, y: 0.3, z: 0, roughness: 0.8
    });

    parts.ticks = new THREE.Group();
    lab.scene.add(parts.ticks);
    parts.labels = new THREE.Group();
    lab.scene.add(parts.labels);

    // Указатель
    parts.pointer = lab.addBox({
      width: 0.07, height: 0.7, depth: 0.86, color: 0xef4444,
      x: 0, y: 0.9, z: 0, roughness: 0.4
    });

    parts.valueLabel = {};
    lab.addLabel('Шкала прибора', { x: 0, y: 1.62, z: 0, height: 0.3 });

    parts.t = 0;
    parts.dispIndex = state.index;
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      if (parts.dispIndex == null) parts.dispIndex = state.index;
      parts.dispIndex += (state.index - parts.dispIndex) * Math.min(1, dt * 6);
      updateAnimTime();
      updateScene();
    });
  }

  function rebuildTicks() {
    var THREE = lab.THREE;
    var d = device();
    var N = state.divisions;
    var i;
    var left = -2.3;
    var width = 4.6;

    if (parts.ticks) lab.remove(parts.ticks);
    parts.ticks = new THREE.Group();
    lab.scene.add(parts.ticks);

    for (i = 0; i <= N; i++) {
      var major = (i % 5 === 0) || i === N;
      lab.addBox({
        width: major ? 0.035 : 0.02,
        height: 0.02,
        depth: major ? 0.5 : 0.28,
        color: 0x334155,
        x: left + width * (i / N),
        y: 0.56,
        z: major ? 0.15 : 0.09,
        parent: parts.ticks
      });
    }

    if (parts.labels) lab.remove(parts.labels);
    parts.labels = new THREE.Group();
    lab.scene.add(parts.labels);

    lab.addLabel(fmt(d.min, 0), { x: left - 0.05, y: 0.12, z: 0.8, height: 0.3, parent: parts.labels });
    lab.addLabel(fmt(d.max, 0) + ' ' + d.unit, { x: left + width + 0.35, y: 0.12, z: 0.8, height: 0.3, parent: parts.labels });
    parts.builtFor = state.device + ':' + N;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var d = device();
    if (parts.builtFor !== state.device + ':' + state.divisions) rebuildTicks();

    parts.bar.material.color.setHex(d.color);

    var k = Math.min(state.index, state.divisions);
    var kShow = parts.dispIndex != null ? Math.min(parts.dispIndex, state.divisions) : k;
    var left = -2.3;
    var width = 4.6;
    parts.pointer.position.x = left + width * (kShow / state.divisions);

    var C = price();
    setLabel(
      parts.valueLabel,
      'C = ' + fmt(C, d.digits) + ' ' + d.unit + ', Δ = ' + fmt(C / 2, d.digits) + ' ' + d.unit,
      0, 2.0, 0, 0.34
    );
  }

  // =========================================================================
  // График Δ(C)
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

    var d = device();
    var C = price();
    var delta = C / 2;
    var span = d.max - d.min;
    var maxC = span / 5;
    var maxD = maxC / 2;

    var padL = 58, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(c) { return padL + (c / maxC) * plotW; }
    function yOf(v) { return padT + plotH - (v / maxD) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i;
    for (i = 0; i <= 5; i++) {
      var v = (i * maxD) / 5;
      var y = yOf(v);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(v, d.digits), padL - 8, y);
    }

    for (i = 0; i <= 5; i++) {
      var c = (i * maxC) / 5;
      var x = xOf(c);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(fmt(c, d.digits), x, padT + plotH + 8);
    }

    // Оси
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
    ctx.fillText('цена деления C, ' + d.unit, padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('Δ, ' + d.unit, padL + plotW, 2);

    // Прямая Δ = C / 2
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(maxC), yOf(maxD));
    ctx.stroke();

    // Текущая точка
    var px = xOf(C);
    var py = yOf(delta);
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

    var label = 'C = ' + fmt(C, d.digits) + ' ' + d.unit + ', Δ = ' + fmt(delta, d.digits) + ' ' + d.unit;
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
    ctx.fillText('Δ = C / 2', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var deviceSelect = $('deviceSelect');
    if (deviceSelect) {
      deviceSelect.addEventListener('change', function () {
        state.device = deviceSelect.value;
        state.index = Math.min(state.index, state.divisions);
        updateReadouts();
      });
    }

    var divisionsRange = $('divisionsRange');
    if (divisionsRange) {
      divisionsRange.addEventListener('input', function () {
        state.divisions = Number(divisionsRange.value);
        if (state.index > state.divisions) state.index = state.divisions;
        updateReadouts();
      });
    }

    var indexRange = $('indexRange');
    if (indexRange) {
      indexRange.addEventListener('input', function () {
        state.index = Math.min(Number(indexRange.value), state.divisions);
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
    graph.canvas = $('graphInstruments');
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
