/* ==========================================================================
   Физика 7 класс — тема «Масса тела. Рычажные весы. Плотность» (§20)
   3D: куб из выбранного вещества, размер зависит от объёма.
   График: масса m от объёма V.
   ========================================================================== */
(function () {
  'use strict';

  var MATERIALS = {
    pine: { name: 'Сосна', rho: 0.5, color: 0xd9b382 },
    ice: { name: 'Лёд', rho: 0.9, color: 0xbfe6ff },
    water: { name: 'Вода', rho: 1.0, color: 0x3b82f6 },
    aluminum: { name: 'Алюминий', rho: 2.7, color: 0xcbd5e1 },
    iron: { name: 'Железо', rho: 7.8, color: 0x64748b },
    lead: { name: 'Свинец', rho: 11.3, color: 0x475569 }
  };

  var state = { material: 'pine', volume: 200, running: true };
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

  function mat() { return MATERIALS[state.material]; }
  function mass() { return mat().rho * state.volume; }   // г
  function cubeSide() { return 2.2 * Math.cbrt(state.volume / 1000); }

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
    var m = mat();
    var V = state.volume;
    var massG = mass();

    var volumeOut = $('volumeOut');
    if (volumeOut) volumeOut.textContent = fmt(V, 0) + ' см³';

    $('fMaterial').textContent = m.name;
    $('fDensity').textContent = 'ρ = ' + fmt(m.rho, 2) + ' г/см³ = ' + fmt(m.rho * 1000, 0) + ' кг/м³';
    $('fVolume').textContent = 'V = ' + fmt(V, 0) + ' см³ = ' + fmt(V / 1e6, 6) + ' м³';
    $('fMass').textContent =
      'm = ' + fmt(m.rho, 2) + ' · ' + fmt(V, 0) + ' = ' + fmt(massG, 2) + ' г = ' + fmt(massG / 1000, 4) + ' кг';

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
      radius: 9, theta: 0.4, phi: 1.05, target: [0, 1.0, 0], fov: 45
    });
    if (!lab) return;

    // Кубик: единичный размер, масштабируется по объёму
    parts.cube = lab.addBox({
      width: 1, height: 1, depth: 1, color: 0xd9b382,
      x: 0, y: 0.5, z: 0, roughness: 0.45, metalness: 0.15
    });

    lab.addLabel('Тело из вещества', { x: 0, y: 3.1, z: 0, height: 0.32 });
    parts.valueLabel = {};

    parts.t = 0;
    parts.dispSide = cubeSide();
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      if (parts.dispSide == null) parts.dispSide = cubeSide();
      parts.dispSide += (cubeSide() - parts.dispSide) * Math.min(1, dt * 6);
      updateAnimTime();
      updateScene();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var m = mat();
    var tt = parts.t || 0;
    var side = parts.dispSide != null ? parts.dispSide : cubeSide();

    parts.cube.scale.set(side, side, side);
    parts.cube.rotation.y = tt * 0.4;
    parts.cube.position.y = side / 2 + Math.sin(tt * 2) * 0.05;
    parts.cube.material.color.setHex(m.color);

    setLabel(parts.valueLabel, m.name + ': m = ' + fmt(mass(), 2) + ' г', 0, side + 0.65, 0, 0.34);
    if (parts.valueLabel.obj) parts.valueLabel.obj.position.y = side + 0.65;
  }

  // =========================================================================
  // График m(V)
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

    var m = mat();
    var Vmax = 1000;
    var massMax = m.rho * Vmax;
    var yStep = niceStep(massMax / 4);
    var yMax = yStep * Math.ceil(massMax / yStep);

    var padL = 62, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(v) { return padL + (v / Vmax) * plotW; }
    function yOf(val) { return padT + plotH - (val / yMax) * plotH; }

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
      val = (i * Vmax) / 5;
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
    ctx.fillText('объём V, см³', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('m, г', padL + plotW, 2);

    // Прямая m = ρ · V
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(Vmax), yOf(massMax));
    ctx.stroke();

    var px = xOf(state.volume);
    var py = yOf(mass());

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

    var label = 'V = ' + fmt(state.volume, 0) + ' см³, m = ' + fmt(mass(), 2) + ' г';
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
    ctx.fillText('m = ρ · V = ' + fmt(m.rho, 2) + ' · V', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var materialSelect = $('materialSelect');
    if (materialSelect) {
      materialSelect.addEventListener('change', function () {
        state.material = materialSelect.value;
        updateReadouts();
      });
    }

    var volumeRange = $('volumeRange');
    if (volumeRange) {
      volumeRange.addEventListener('input', function () {
        state.volume = Number(volumeRange.value);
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
    graph.canvas = $('graphDensity');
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
