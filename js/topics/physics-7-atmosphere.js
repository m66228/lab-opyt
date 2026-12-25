/* ==========================================================================
   Физика 7 класс — тема «Атмосферное давление. Барометр. Манометр» (§33–35)
   3D: трубка Торричелли; высота ртутного столба зависит от высоты над морем.
   График: атмосферное давление от высоты.
   ========================================================================== */
(function () {
  'use strict';

  var MMHG_TO_PA = 133.3;
  var NORMAL_MM = 760;
  var DROP_PER_M = 1 / 12;     // мм рт. ст. на метр подъёма
  var COLUMN_SCALE = 0.0036;   // единиц сцены на 1 мм рт. ст.
  var COLUMN_BOTTOM = 0.3;

  var state = { alt: 0, running: true };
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

  function mmhg() { return NORMAL_MM - state.alt * DROP_PER_M; }
  function pressurePa() { return mmhg() * MMHG_TO_PA; }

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
    var mm = mmhg();
    var p = pressurePa();

    var altOut = $('altOut');
    if (altOut) altOut.textContent = fmt(state.alt, 0) + ' м';

    $('fAltitude').textContent = 'h = ' + fmt(state.alt, 0) + ' м';
    $('fPressureKPa').textContent = 'p = ' + fmt(p, 0) + ' Па = ' + fmt(p / 1000, 1) + ' кПа';
    $('fPressureMm').textContent = 'p = ' + fmt(mm, 1) + ' мм рт. ст. ≈ ' + fmt(p, 0) + ' Па';
    $('fColumn').textContent = 'столб ртути: ' + fmt(mm, 1) + ' мм = ' + fmt(mm / 1000, 3) + ' м';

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
      radius: 10, theta: 0.35, phi: 1.1, target: [0, 1.8, 0], fov: 45
    });
    if (!lab) return;

    // Чаша с ртутью
    lab.addCylinder({
      radius: 1.15, height: 0.38, color: 0x93c5fd,
      opacity: 0.16, openEnded: true, side: 'double', depthWrite: false, roughness: 0.1,
      x: 0, y: 0.19, z: 0
    });
    lab.addCylinder({
      radius: 1.08, height: 0.2, color: 0x94a3b8,
      x: 0, y: 0.1, z: 0, metalness: 0.75, roughness: 0.25
    });
    lab.addTorus({
      radius: 1.12, tube: 0.05, color: 0x64748b,
      x: 0, y: 0.38, z: 0, rx: Math.PI / 2, metalness: 0.3, roughness: 0.5
    });

    // Запаянная стеклянная трубка
    lab.addCylinder({
      radius: 0.2, height: 3.5, color: 0x93c5fd,
      opacity: 0.16, openEnded: true, side: 'double', depthWrite: false, roughness: 0.1,
      x: 0, y: 2.05, z: 0
    });
    lab.addSphere({
      radius: 0.2, color: 0x93c5fd,
      opacity: 0.2, depthWrite: false,
      x: 0, y: 3.8, z: 0, roughness: 0.1
    });

    // Ртутный столб
    parts.mercury = lab.addCylinder({
      radius: 0.155, height: 1, color: 0x94a3b8,
      x: 0, y: 1.5, z: 0, metalness: 0.75, roughness: 0.25
    });

    lab.addLabel('Барометр Торричелли', { x: 0, y: 4.35, z: 0, height: 0.34 });
    parts.valueLabel = {};

    parts.t = 0;
    parts.dispMm = mmhg();
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      if (parts.dispMm == null) parts.dispMm = mmhg();
      parts.dispMm += (mmhg() - parts.dispMm) * Math.min(1, dt * 6);
      updateAnimTime();
      updateScene();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var mm = mmhg();
    var shown = parts.dispMm != null ? parts.dispMm : mm;
    var colH = Math.max(0.01, shown * COLUMN_SCALE);
    parts.mercury.scale.y = colH;
    parts.mercury.position.y = COLUMN_BOTTOM + colH / 2;
    setLabel(parts.valueLabel, fmt(mm, 1) + ' мм рт. ст. = ' + fmt(pressurePa() / 1000, 1) + ' кПа', 1.1, 2.7, 0, 0.34);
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

    var altMax = 3000;
    var mmMax = 800;
    var mmNow = mmhg();

    var padL = 58, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(a) { return padL + (a / altMax) * plotW; }
    function yOf(p) { return padT + plotH - (p / mmMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= 4; i++) {
      val = (i * mmMax) / 4;
      y = yOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(val), padL - 8, y);
    }

    for (i = 0; i <= 6; i++) {
      val = (i * altMax) / 6;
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
    ctx.fillText('высота над уровнем моря h, м', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('p, мм рт. ст.', padL + plotW, 2);

    // Прямая p = 760 − h / 12
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(NORMAL_MM));
    ctx.lineTo(xOf(altMax), yOf(NORMAL_MM - altMax * DROP_PER_M));
    ctx.stroke();

    var px = xOf(state.alt);
    var py = yOf(mmNow);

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

    var label = 'h = ' + fmt(state.alt, 0) + ' м, p = ' + fmt(mmNow, 1) + ' мм рт. ст.';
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
    ctx.fillText('p = 760 − h / 12', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var altRange = $('altRange');
    if (altRange) {
      altRange.addEventListener('input', function () {
        state.alt = Number(altRange.value);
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
    graph.canvas = $('graphAtmosphere');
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
