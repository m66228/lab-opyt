/* ==========================================================================
   Физика 7 класс — тема «Сила упругости. Закон Гука. Вес тела. Динамометр» (§23–25)
   3D: пружина с грузом; растяжение зависит от массы и жёсткости.
   График: сила упругости Fупр от удлинения x.
   ========================================================================== */
(function () {
  'use strict';

  var G = 9.8;
  var TOP_Y = 5.02;
  var STATE_SCALE = 3;      // единиц сцены на метр удлинения
  var state = { mass: 1, k: 200, running: true };
  var lab = null, parts = { rings: [] };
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

  function weight() { return state.mass * G; }
  function extension() { return state.k / 1 ? weight() / state.k : 0; }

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
    var x = extension();
    var P = weight();

    var massOut = $('massOut');
    if (massOut) massOut.textContent = fmt(state.mass, 1) + ' кг';
    var stiffOut = $('stiffOut');
    if (stiffOut) stiffOut.textContent = fmt(state.k, 0) + ' Н/м';

    $('fMass').textContent = 'm = ' + fmt(state.mass, 1) + ' кг';
    $('fWeight').textContent = 'P = ' + fmt(state.mass, 1) + ' · ' + fmt(G, 1) + ' = ' + fmt(P, 2) + ' Н';
    $('fExt').textContent =
      'x = ' + fmt(P, 2) + ' / ' + fmt(state.k, 0) + ' = ' + fmt(x, 4) + ' м = ' + fmt(x * 100, 2) + ' см';
    $('fElastic').textContent =
      'Fупр = ' + fmt(state.k, 0) + ' · ' + fmt(x, 4) + ' = ' + fmt(state.k * x, 2) + ' Н';

    updateScene();
    drawGraph();
  }

  function springFactor() {
    var t = parts.t || 0;
    return 1 - Math.exp(-2.5 * t) * Math.cos(8 * t);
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
      radius: 12, theta: 0.35, phi: 1.12, target: [0, 2.6, 0], fov: 45
    });
    if (!lab) return;

    var THREE = lab.THREE;
    var i;

    // Рама
    lab.addBox({
      width: 3.4, height: 0.16, depth: 0.6, color: 0x64748b,
      x: 0, y: 5.1, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 0.14, height: 5.1, depth: 0.4, color: 0x94a3b8,
      x: -1.6, y: 2.55, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 0.14, height: 5.1, depth: 0.4, color: 0x94a3b8,
      x: 1.6, y: 2.55, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 4.0, height: 0.12, depth: 1.2, color: 0x475569,
      x: 0, y: 0.06, z: 0, metalness: 0.3, roughness: 0.6
    });

    // Пружина из колец
    for (i = 0; i < 9; i++) {
      var ring = lab.addTorus({
        radius: 0.26, tube: 0.045, color: 0x94a3b8,
        x: 0, y: TOP_Y - ((i + 0.5) * 1.6) / 9, z: 0,
        rx: Math.PI / 2, metalness: 0.4, roughness: 0.35
      });
      parts.rings.push(ring);
    }

    // Крюк и груз
    parts.hook = lab.addCylinder({
      radius: 0.03, height: 0.2, color: 0x64748b,
      x: 0, y: 3.2, z: 0, roughness: 0.4
    });
    parts.weight = lab.addCylinder({
      radius: 0.36, height: 0.5, color: 0x64748b,
      x: 0, y: 2.9, z: 0, roughness: 0.35, metalness: 0.35
    });

    lab.addLabel('Пружина с грузом', { x: 0, y: 5.8, z: 0, height: 0.34 });
    parts.valueLabel = {};

    parts.t = 0;
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      if (parts.t > 8) parts.t = 0;
      updateAnimTime();
      updateScene();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var x = extension() * springFactor();
    var springLen = 1.4 + x * STATE_SCALE;
    var springBottom = TOP_Y - springLen;
    var i;

    for (i = 0; i < parts.rings.length; i++) {
      parts.rings[i].position.y = TOP_Y - ((i + 0.5) * springLen) / parts.rings.length;
    }

    parts.hook.position.y = springBottom - 0.1;
    parts.weight.position.y = springBottom - 0.2 - 0.25;

    setLabel(parts.valueLabel, 'x = ' + fmt(extension() * 100, 2) + ' см', 1.3, 3.3, 0, 0.32);
  }

  // =========================================================================
  // График F(x)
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

    var xMax = (5 * G) / state.k;
    var fMax = 5 * G;
    var xNow = extension();
    var fNow = weight();

    var padL = 58, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(x) { return padL + (x / xMax) * plotW; }
    function yOf(f) { return padT + plotH - (f / fMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= 4; i++) {
      val = (i * fMax) / 4;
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
      val = (i * xMax) / 4;
      x = xOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(fmt(val, 3), x, padT + plotH + 8);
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
    ctx.fillText('удлинение x, м', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('F, Н', padL + plotW, 2);

    // Прямая F = k · x
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(xMax), yOf(fMax));
    ctx.stroke();

    var px = xOf(xNow);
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

    var label = 'x = ' + fmt(xNow, 3) + ' м, F = ' + fmt(fNow, 2) + ' Н';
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
    ctx.fillText('Fупр = k · x = ' + fmt(state.k, 0) + ' · x', padL + 8, padT + 4);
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

    var stiffRange = $('stiffRange');
    if (stiffRange) {
      stiffRange.addEventListener('input', function () {
        state.k = Number(stiffRange.value);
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
    graph.canvas = $('graphElastic');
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
