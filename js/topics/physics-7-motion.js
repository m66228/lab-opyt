/* ==========================================================================
   Физика 7 класс — тема «Механическое движение. Относительность. Траектория. Путь» (§14–15)
   3D: платформа с человеком; движение относительно земли и платформы.
   График: путь от времени в двух системах отсчёта.
   ========================================================================== */
(function () {
  'use strict';

  var T = 10;                 // время наблюдения, с
  var state = { v: 10, u: 1, frame: 'ground', running: true };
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

  function speedRelative() { return state.frame === 'ground' ? state.v + state.u : state.u; }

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
    var v = state.v;
    var u = state.u;
    var vr = speedRelative();
    var s = vr * T;

    var speedOut = $('speedOut');
    if (speedOut) speedOut.textContent = fmt(v, 1) + ' м/с';
    var walkOut = $('walkOut');
    if (walkOut) walkOut.textContent = fmt(u, 1) + ' м/с';

    $('fPlatform').textContent = 'v = ' + fmt(v, 1) + ' м/с';
    $('fRelative').textContent = 'u = ' + fmt(u, 1) + ' м/с';
    if (state.frame === 'ground') {
      $('fResult').textContent = 'vотн = v + u = ' + fmt(v, 1) + ' + ' + fmt(u, 1) + ' = ' + fmt(vr, 1) + ' м/с';
    } else {
      $('fResult').textContent = 'vотн = u = ' + fmt(vr, 1) + ' м/с (платформа неподвижна)';
    }
    $('fPath').textContent = 's = ' + fmt(vr, 1) + ' · ' + T + ' = ' + fmt(s, 1) + ' м';
    $('fMinute').textContent = 's = ' + fmt(vr, 1) + ' · 60 = ' + fmt(vr * 60, 1) + ' м';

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
      radius: 12.5, theta: 0.45, phi: 1.05, target: [0, 1.1, 0], fov: 45
    });
    if (!lab) return;

    var THREE = lab.THREE;
    var i;

    // Дорога
    lab.addBox({
      width: 17, height: 0.1, depth: 2.6, color: 0x475569,
      x: 0, y: 0.05, z: 0, roughness: 0.9
    });
    for (i = -7; i <= 7; i += 2) {
      lab.addBox({
        width: 0.9, height: 0.02, depth: 0.09, color: 0xf8fafc,
        x: i, y: 0.115, z: 0
      });
    }

    // Платформа
    parts.platform = new THREE.Group();
    lab.scene.add(parts.platform);

    lab.addBox({
      width: 3.2, height: 0.4, depth: 1.5, color: 0x3b82f6,
      x: 0, y: 0.4, z: 0, parent: parts.platform, roughness: 0.5
    });
    lab.addBox({
      width: 3.3, height: 0.06, depth: 1.6, color: 0x1d4ed8,
      x: 0, y: 0.62, z: 0, parent: parts.platform, roughness: 0.5
    });

    // Человек на платформе
    parts.person = new THREE.Group();
    parts.platform.add(parts.person);

    lab.addCylinder({
      radius: 0.17, height: 0.62, color: 0xf59e0b,
      x: 0, y: 0.98, z: 0, parent: parts.person, roughness: 0.6
    });
    lab.addSphere({
      radius: 0.16, color: 0xfde68a,
      x: 0, y: 1.44, z: 0, parent: parts.person, roughness: 0.5
    });

    lab.addLabel('Земля', { x: -6.6, y: 0.85, z: 1.5, height: 0.32 });
    parts.platformLabel = {};
    parts.pathLabel = {};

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
    var px;
    if (state.v > 0) {
      var cycle = tt * state.v * 0.05;
      px = -6.5 + (((cycle % 1) + 1) % 1) * 13;
    } else {
      px = -5.8;
    }
    parts.platform.position.x = px;
    parts.person.position.x = Math.sin(tt * (1.2 + state.u * 0.5)) * (state.u / 5) * 1.0;

    setLabel(parts.platformLabel, 'Платформа', px, 2.05, 0, 0.32);
    if (parts.platformLabel.obj) parts.platformLabel.obj.position.x = px;
    setLabel(parts.pathLabel, 's = ' + fmt(speedRelative() * T, 1) + ' м за ' + T + ' с', 0, 2.75, 0, 0.34);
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
    var green = '#22c55e';

    var tMax = 60;
    var vRel = state.v + state.u;
    var yMax = Math.max(60, vRel * tMax);
    var yStep = niceStep(yMax / 4);
    yMax = yStep * Math.ceil(yMax / yStep);

    var padL = 58, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(t) { return padL + (t / tMax) * plotW; }
    function yOf(s) { return padT + plotH - (s / yMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, v, y, x;
    for (v = 0; v <= yMax + 1e-6; v += yStep) {
      y = yOf(v);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(v, 0), padL - 8, y);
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

    // Линия относительно платформы
    ctx.strokeStyle = green;
    ctx.lineWidth = state.frame === 'platform' ? 3 : 1.8;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(tMax), yOf(state.u * tMax));
    ctx.stroke();

    // Линия относительно земли
    ctx.strokeStyle = accent;
    ctx.lineWidth = state.frame === 'ground' ? 3 : 1.8;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(tMax), yOf(vRel * tMax));
    ctx.stroke();

    // Текущая точка
    var sNow = speedRelative() * T;
    var px = xOf(T);
    var py = yOf(sNow);
    var col = state.frame === 'ground' ? accent : green;

    ctx.strokeStyle = col;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, padT + plotH);
    ctx.moveTo(px, py);
    ctx.lineTo(padL, py);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = surfaceColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    var label = 't = ' + T + ' с, s = ' + fmt(sNow, 1) + ' м';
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

    // Подписи линий
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = accent;
    ctx.fillText('относительно земли: (v + u) · t', padL + 8, padT + 4);
    ctx.fillStyle = green;
    ctx.fillText('относительно платформы: u · t', padL + 8, padT + 22);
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

    var walkRange = $('walkRange');
    if (walkRange) {
      walkRange.addEventListener('input', function () {
        state.u = Number(walkRange.value);
        updateReadouts();
      });
    }

    var frameSelect = $('frameSelect');
    if (frameSelect) {
      frameSelect.addEventListener('change', function () {
        state.frame = frameSelect.value;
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
    graph.canvas = $('graphMotion');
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
