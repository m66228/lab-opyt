/* ==========================================================================
   Физика 7 класс — тема «Давление жидкости. Сообщающиеся сосуды» (§31–32)
   3D: два сообщающихся сосуда разной ширины с одинаковым уровнем жидкости.
   График: давление жидкости p от глубины h.
   ========================================================================== */
(function () {
  'use strict';

  var LIQUIDS = {
    water: { name: 'Вода', rho: 1000, color: 0x3b82f6 },
    oil: { name: 'Масло', rho: 900, color: 0xd97706 },
    kerosene: { name: 'Керосин', rho: 800, color: 0xf59e0b },
    petrol: { name: 'Бензин', rho: 710, color: 0x84cc16 }
  };
  var G = 10;
  var PA_ATM = 101325;
  var WATER_BOTTOM = 0.14;
  var WATER_MAX_H = 2.4;      // высота столба при h = 5 м

  var state = { liquid: 'water', h: 2, running: true };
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

  function fluid() { return LIQUIDS[state.liquid]; }
  function pressurePa() { return fluid().rho * G * state.h; }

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
    var l = fluid();
    var p = pressurePa();
    var ratio = (p / PA_ATM) * 100;

    var heightOut = $('heightOut');
    if (heightOut) heightOut.textContent = fmt(state.h, 1) + ' м';

    $('fDensity').textContent = l.name + ', ρ = ' + fmt(l.rho, 0) + ' кг/м³';
    $('fHeight').textContent = 'h = ' + fmt(state.h, 1) + ' м';
    $('fPressure').textContent =
      'p = ' + fmt(l.rho, 0) + ' · ' + G + ' · ' + fmt(state.h, 1) + ' = ' + fmt(p, 0) + ' Па = ' + fmt(p / 1000, 2) + ' кПа';
    if (p > 0) {
      $('fCompare').textContent = 'это ' + fmt(ratio, 1) + '% от атмосферного давления (101,3 кПа)';
    } else {
      $('fCompare').textContent = 'при h = 0 давление на дне равно нулю';
    }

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
      radius: 11.5, theta: 0.3, phi: 1.05, target: [0, 1.5, 0], fov: 45
    });
    if (!lab) return;

    // Основание
    lab.addBox({
      width: 4.6, height: 0.12, depth: 1.5, color: 0x64748b,
      x: 0, y: 0.06, z: 0, metalness: 0.3, roughness: 0.5
    });

    // Стеклянные стенки сосудов и соединительная трубка
    lab.addCylinder({
      radius: 0.55, height: 3.2, color: 0x93c5fd,
      opacity: 0.16, openEnded: true, side: 'double', depthWrite: false, roughness: 0.1,
      x: -1.3, y: 1.6, z: 0
    });
    lab.addCylinder({
      radius: 0.36, height: 3.2, color: 0x93c5fd,
      opacity: 0.16, openEnded: true, side: 'double', depthWrite: false, roughness: 0.1,
      x: 1.3, y: 1.6, z: 0
    });
    lab.addCylinder({
      radius: 0.16, height: 2.2, color: 0x93c5fd,
      opacity: 0.16, openEnded: true, side: 'double', depthWrite: false, roughness: 0.1,
      x: 0, y: 0.5, z: 0, rz: Math.PI / 2
    });

    // Жидкость: левый сосуд, правый сосуд, соединительная трубка
    parts.waterLeft = lab.addCylinder({
      radius: 0.5, height: 1, color: 0x3b82f6,
      opacity: 0.7, depthWrite: false, roughness: 0.25,
      x: -1.3, y: 0.5, z: 0
    });
    parts.waterRight = lab.addCylinder({
      radius: 0.31, height: 1, color: 0x3b82f6,
      opacity: 0.7, depthWrite: false, roughness: 0.25,
      x: 1.3, y: 0.5, z: 0
    });
    parts.waterPipe = lab.addCylinder({
      radius: 0.11, height: 2.2, color: 0x3b82f6,
      opacity: 0.7, depthWrite: false, roughness: 0.25,
      x: 0, y: 0.5, z: 0, rz: Math.PI / 2
    });

    lab.addLabel('Сообщающиеся сосуды', { x: 0, y: 3.75, z: 0, height: 0.34 });
    parts.valueLabel = {};

    parts.t = 0;
    parts.dispLevel = Math.max(0, Math.min(1, state.h / 5));
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      if (parts.dispLevel == null) parts.dispLevel = state.h / 5;
      parts.dispLevel += (Math.max(0, Math.min(1, state.h / 5)) - parts.dispLevel) * Math.min(1, dt * 6);
      updateAnimTime();
      updateScene();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var l = fluid();
    var level = parts.dispLevel != null ? parts.dispLevel : Math.max(0, Math.min(1, state.h / 5));
    var wh = level * WATER_MAX_H + Math.sin((parts.t || 0) * 3) * 0.015 * (level > 0.01 ? 1 : 0);

    var visible = wh > 0.005;
    parts.waterLeft.visible = visible;
    parts.waterRight.visible = visible;
    parts.waterPipe.visible = visible;

    parts.waterLeft.scale.y = Math.max(0.001, wh);
    parts.waterLeft.position.y = WATER_BOTTOM + wh / 2;
    parts.waterRight.scale.y = Math.max(0.001, wh);
    parts.waterRight.position.y = WATER_BOTTOM + wh / 2;

    parts.waterLeft.material.color.setHex(l.color);
    parts.waterRight.material.color.setHex(l.color);
    parts.waterPipe.material.color.setHex(l.color);

    setLabel(parts.valueLabel, l.name + ': p = ' + fmt(pressurePa() / 1000, 2) + ' кПа на глубине ' + fmt(state.h, 1) + ' м', 0, 3.25, 0, 0.34);
  }

  // =========================================================================
  // График p(h)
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

    var l = fluid();
    var hMax = 5;
    var pMax = (l.rho * G * hMax) / 1000;   // кПа
    var pNow = pressurePa() / 1000;

    var padL = 54, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(hh) { return padL + (hh / hMax) * plotW; }
    function yOf(p) { return padT + plotH - (p / pMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= 4; i++) {
      val = (i * pMax) / 4;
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

    for (i = 0; i <= 5; i++) {
      val = (i * hMax) / 5;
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
    ctx.fillText('глубина h, м', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('p, кПа', padL + plotW, 2);

    // Прямая p = ρ · g · h
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(hMax), yOf(pMax));
    ctx.stroke();

    var px = xOf(state.h);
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

    var label = 'h = ' + fmt(state.h, 1) + ' м, p = ' + fmt(pNow, 2) + ' кПа';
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
    ctx.fillText('p = ρ · g · h = ' + fmt((l.rho * G) / 1000, 1) + ' · h (кПа)', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var liquidSelect = $('liquidSelect');
    if (liquidSelect) {
      liquidSelect.addEventListener('change', function () {
        state.liquid = liquidSelect.value;
        updateReadouts();
      });
    }

    var heightRange = $('heightRange');
    if (heightRange) {
      heightRange.addEventListener('input', function () {
        state.h = Number(heightRange.value);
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
    graph.canvas = $('graphLiquid');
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
