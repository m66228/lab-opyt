/* ==========================================================================
   Физика 7 класс — тема «Равномерное движение. Скорость. Графики. Средняя скорость» (§16–18)
   3D: автомобиль на прямой дороге.
   График: путь s от времени t.
   ========================================================================== */
(function () {
  'use strict';

  var ROAD_LEN = 4000;        // длина дороги в модели, м
  var state = { v: 15, t: 30, t0: 0, running: true };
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

  function path() { return state.v * state.t; }
  function totalTime() { return state.t + state.t0; }
  function avgSpeed() { var tt = totalTime(); return tt > 0 ? path() / tt : 0; }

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
    var s = path();
    var tt = totalTime();
    var vAvg = avgSpeed();

    var speedOut = $('speedOut');
    if (speedOut) speedOut.textContent = fmt(state.v, 0) + ' м/с';
    var timeOut = $('timeOut');
    if (timeOut) timeOut.textContent = fmt(state.t, 0) + ' с';
    var stopOut = $('stopOut');
    if (stopOut) stopOut.textContent = fmt(state.t0, 0) + ' с';

    $('fPath').textContent = 's = ' + fmt(state.v, 0) + ' · ' + fmt(state.t, 0) + ' = ' + fmt(s, 0) + ' м';
    $('fTime').textContent = 't = ' + fmt(state.t, 0) + ' с = ' + fmt(state.t / 60, 2) + ' мин';
    $('fTotalTime').textContent = 't + t₀ = ' + fmt(state.t, 0) + ' + ' + fmt(state.t0, 0) + ' = ' + fmt(tt, 0) + ' с';
    $('fAvgSpeed').textContent =
      'vср = ' + fmt(s, 0) + ' / ' + fmt(tt, 0) + ' = ' + fmt(vAvg, 2) + ' м/с = ' + fmt(vAvg * 3.6, 2) + ' км/ч';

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
      radius: 12, theta: 0.35, phi: 1.1, target: [0, 0.7, 0], fov: 45
    });
    if (!lab) return;

    var THREE = lab.THREE;
    var i;

    // Дорога
    lab.addBox({
      width: 15.5, height: 0.1, depth: 2.4, color: 0x475569,
      x: 0, y: 0.05, z: 0, roughness: 0.9
    });
    for (i = -6; i <= 6; i += 2) {
      lab.addBox({
        width: 0.8, height: 0.02, depth: 0.09, color: 0xf8fafc,
        x: i, y: 0.115, z: 0
      });
    }

    // Автомобиль
    parts.car = new THREE.Group();
    lab.scene.add(parts.car);

    lab.addBox({
      width: 1.15, height: 0.32, depth: 0.58, color: 0xef4444,
      x: 0, y: 0.42, z: 0, parent: parts.car, roughness: 0.4, metalness: 0.2
    });
    lab.addBox({
      width: 0.55, height: 0.26, depth: 0.5, color: 0x7f1d1d,
      x: -0.08, y: 0.72, z: 0, parent: parts.car, roughness: 0.4
    });

    var wheels = [
      [-0.38, 0.16, 0.33], [0.38, 0.16, 0.33],
      [-0.38, 0.16, -0.33], [0.38, 0.16, -0.33]
    ];
    for (i = 0; i < wheels.length; i++) {
      lab.addCylinder({
        radius: 0.15, height: 0.12, color: 0x1f2937,
        x: wheels[i][0], y: wheels[i][1], z: wheels[i][2],
        rz: Math.PI / 2, parent: parts.car, roughness: 0.8
      });
    }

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
    var tt = parts.t || 0;
    var track = 400; // метров на один круг по дороге
    var f = state.v > 0 ? (((tt * state.v) / track) % 1 + 1) % 1 : 0;
    var x = -6.9 + 13.8 * f;
    parts.car.position.x = x;
    setLabel(parts.valueLabel, 's = ' + fmt(path(), 0) + ' м', x, 1.45, 0, 0.34);
    if (parts.valueLabel.obj) parts.valueLabel.obj.position.x = x;
  }

  // =========================================================================
  // График s(t)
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

    var tMax = 120;
    var sMax = 3600;
    var s = path();

    var padL = 64, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(t) { return padL + (t / tMax) * plotW; }
    function yOf(val) { return padT + plotH - (val / sMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= 4; i++) {
      val = (i * sMax) / 4;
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

    for (i = 0; i <= 6; i++) {
      x = xOf((i * tMax) / 6);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String((i * tMax) / 6), x, padT + plotH + 8);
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
    ctx.fillText('s, м', padL + plotW, 2);

    // Прямая s = v · t
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(tMax), yOf(Math.min(sMax, state.v * tMax)));
    ctx.stroke();

    var px = xOf(state.t);
    var py = yOf(Math.min(sMax, s));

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

    var label = 't = ' + fmt(state.t, 0) + ' с, s = ' + fmt(s, 0) + ' м';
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
    ctx.fillText('s = ' + fmt(state.v, 0) + ' · t', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var speedRange = $('speedRange');
    if (speedRange) {
      speedRange.addEventListener('input', function () {
        state.v = Number(speedRange.value);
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

    var stopRange = $('stopRange');
    if (stopRange) {
      stopRange.addEventListener('input', function () {
        state.t0 = Number(stopRange.value);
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
    graph.canvas = $('graphUniform');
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
