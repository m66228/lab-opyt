/* ==========================================================================
   Физика 7 класс — тема «Тепловое расширение. Температура. Термометр» (§12–13)
   3D: металлический стержень удлиняется при нагревании.
   График: удлинение ΔL от изменения температуры Δt.
   ========================================================================== */
(function () {
  'use strict';

  var MATERIALS = {
    aluminum: { name: 'Алюминий', alpha: 2.3e-5, alphaText: '2,3 · 10⁻⁵', color: 0xd1d5db },
    steel: { name: 'Сталь', alpha: 1.2e-5, alphaText: '1,2 · 10⁻⁵', color: 0x9ca3af },
    copper: { name: 'Медь', alpha: 1.7e-5, alphaText: '1,7 · 10⁻⁵', color: 0xb45309 },
    glass: { name: 'Стекло', alpha: 0.9e-5, alphaText: '0,9 · 10⁻⁵', color: 0x93c5fd }
  };

  var L0 = 1;              // начальная длина стержня, м
  var ROD_LEN = 4;         // длина стержня в сцене
  var ROD_LEFT = -2;       // левый конец стержня в сцене
  var VISUAL_GAIN = 140;   // наглядное увеличение удлинения на модели

  var state = { material: 'aluminum', dt: 50, running: true };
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

  function mat() { return MATERIALS[state.material]; }
  function deltaL() { return mat().alpha * L0 * state.dt; }        // м
  function newLength() { return L0 + deltaL(); }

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
    var dL = deltaL();
    var L = newLength();

    var tempOut = $('tempOut');
    if (tempOut) tempOut.textContent = fmt(state.dt, 0) + ' °C';

    $('fMaterial').textContent = m.name + ', α = ' + m.alphaText + ' 1/°C';
    $('fLength0').textContent = 'L₀ = 1 м = 1000 мм';
    $('fDeltaL').textContent =
      'ΔL = ' + m.alphaText + ' · 1 · ' + fmt(state.dt, 0) + ' = ' + fmt(dL, 5) + ' м = ' + fmt(dL * 1000, 3) + ' мм';
    $('fLength').textContent = 'L = 1 + ' + fmt(dL, 5) + ' = ' + fmt(L, 5) + ' м';

    updateScene();
    drawGraph();
  }

  function heatFactor() {
    var period = 6;
    var p = ((parts.t || 0) % period) / period;
    if (p < 0.55) return p / 0.55;
    if (p < 0.7) return 1;
    return Math.max(0, 1 - (p - 0.7) / 0.3);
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
      radius: 9.5, theta: 0.25, phi: 1.1, target: [0, 1.4, 0], fov: 45
    });
    if (!lab) return;

    // Основание и левая стойка-зажим
    lab.addBox({
      width: 5.2, height: 0.12, depth: 1.4, color: 0x64748b,
      x: 0, y: 0.06, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 0.24, height: 1.7, depth: 0.6, color: 0x64748b,
      x: ROD_LEFT - 0.2, y: 0.95, z: 0, metalness: 0.3, roughness: 0.5
    });
    lab.addBox({
      width: 0.4, height: 0.5, depth: 0.8, color: 0x475569,
      x: ROD_LEFT - 0.05, y: 1.6, z: 0, metalness: 0.4, roughness: 0.4
    });

    // Стержень: единичная длина 4, масштабируется по х
    parts.rod = lab.addBox({
      width: ROD_LEN, height: 0.16, depth: 0.5, color: 0xd1d5db,
      x: 0, y: 1.6, z: 0, metalness: 0.45, roughness: 0.35
    });

    // Стрелка-указатель у правого конца
    parts.tip = lab.addCone({
      radius: 0.16, height: 0.36, color: 0xef4444,
      x: 0, y: 1.6, z: 0, rz: -Math.PI / 2, roughness: 0.4
    });

    lab.addLabel('Стержень, L₀ = 1 м', { x: -0.8, y: 2.45, z: 0, height: 0.32 });
    parts.valueLabel = {};

    parts.t = 0;
    parts.ready = true;
    updateScene();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      updateAnimTime();
      updateScene();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var m = mat();
    var dL = mat().alpha * L0 * state.dt * heatFactor();

    var scaleX = 1 + dL * VISUAL_GAIN;
    parts.rod.scale.x = scaleX;
    parts.rod.position.x = ROD_LEFT + (ROD_LEN * scaleX) / 2;
    parts.rod.material.color.setHex(m.color);

    var rightEnd = ROD_LEFT + ROD_LEN * scaleX;
    parts.tip.position.x = rightEnd + 0.22;

    setLabel(parts.valueLabel, 'L = ' + fmt(newLength(), 5) + ' м', 0.4, 2.05, 0, 0.32);
  }

  // =========================================================================
  // График ΔL(Δt)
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
    var tMax = 200;
    var dLmm = deltaL() * 1000;
    var maxD = Math.max(0.1, m.alpha * L0 * tMax * 1000);

    var padL = 62, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(t) { return padL + (t / tMax) * plotW; }
    function yOf(v) { return padT + plotH - (v / maxD) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i;
    for (i = 0; i <= 4; i++) {
      var v = (i * maxD) / 4;
      var y = yOf(v);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(v, 2), padL - 8, y);
    }

    for (i = 0; i <= 4; i++) {
      var t = (i * tMax) / 4;
      var x = xOf(t);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(t), x, padT + plotH + 8);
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
    ctx.fillText('изменение температуры Δt, °C', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('ΔL, мм', padL + plotW, 2);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(tMax), yOf(maxD));
    ctx.stroke();

    var px = xOf(state.dt);
    var py = yOf(dLmm);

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

    var label = 'Δt = ' + fmt(state.dt, 0) + ' °C, ΔL = ' + fmt(dLmm, 3) + ' мм';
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
    ctx.fillText('ΔL = α · L₀ · Δt', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var materialSelect = $('materialSelect');
    if (materialSelect) {
      materialSelect.addEventListener('change', function () {
        state.material = materialSelect.value;
        parts.t = 0;
        updateReadouts();
      });
    }

    var tempRange = $('tempRange');
    if (tempRange) {
      tempRange.addEventListener('input', function () {
        state.dt = Number(tempRange.value);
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
    graph.canvas = $('graphExpansion');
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
