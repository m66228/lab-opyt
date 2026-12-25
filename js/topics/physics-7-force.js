/* ==========================================================================
   Физика 7 класс — тема «Сила. Динамометр. Тяготение. Сила тяжести. Трубка Ньютона» (§21–22)
   3D: трубка Ньютона с монетой и пером (воздух / вакуум).
   График: сила тяжести Fтяж от массы m.
   ========================================================================== */
(function () {
  'use strict';

  var PLANETS = {
    earth: { name: 'Земля', g: 9.8 },
    moon: { name: 'Луна', g: 1.6 },
    mars: { name: 'Марс', g: 3.7 },
    jupiter: { name: 'Юпитер', g: 24.8 }
  };
  var MEDIUMS = { air: 'Воздух', vacuum: 'Вакуум' };

  var TOP_Y = 2.75;
  var BOTTOM_Y = 0.35;
  var FALL_TIME = 1.8;

  var state = { medium: 'air', planet: 'earth', mass: 2, running: true };
  var lab = null, parts = { t: 0 };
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

  function planet() { return PLANETS[state.planet]; }
  function gravityForce() { return state.mass * planet().g; }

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
    var p = planet();

    var massOut = $('massOut');
    if (massOut) massOut.textContent = fmt(state.mass, 1) + ' кг';

    $('fPlanet').textContent = p.name + ', g = ' + fmt(p.g, 2) + ' м/с²';
    $('fMass').textContent = 'm = ' + fmt(state.mass, 1) + ' кг';
    $('fForce').textContent =
      'Fтяж = ' + fmt(state.mass, 1) + ' · ' + fmt(p.g, 2) + ' = ' + fmt(gravityForce(), 2) + ' Н';
    $('fMassKg').textContent = 'm = ' + fmt(state.mass, 1) + ' кг = ' + fmt(state.mass * 1000, 0) + ' г';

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
      radius: 10, theta: 0.35, phi: 1.12, target: [0, 1.7, 0], fov: 45
    });
    if (!lab) return;

    // Основание трубки
    lab.addCylinder({
      radius: 0.68, height: 0.1, color: 0x94a3b8,
      x: 0, y: 0.05, z: 0, metalness: 0.3, roughness: 0.4
    });

    // Стеклянная трубка
    lab.addCylinder({
      radius: 0.55, height: 3.2, color: 0x93c5fd,
      opacity: 0.16, openEnded: true, side: 'double', depthWrite: false, roughness: 0.1,
      x: 0, y: 1.7, z: 0
    });

    // Верхняя крышка-кольцо
    lab.addTorus({
      radius: 0.55, tube: 0.035, color: 0xcbd5e1,
      x: 0, y: 3.3, z: 0, rx: Math.PI / 2, roughness: 0.3
    });

    // Монета
    parts.coin = lab.addSphere({
      radius: 0.14, color: 0xfbbf24,
      x: -0.2, y: TOP_Y, z: 0, roughness: 0.3, metalness: 0.6
    });

    // Перо
    parts.feather = lab.addBox({
      width: 0.42, height: 0.045, depth: 0.2, color: 0xf8fafc,
      x: 0.2, y: TOP_Y, z: 0, rz: 0.3, roughness: 0.8
    });

    lab.addLabel('Трубка Ньютона', { x: 0, y: 3.95, z: 0, height: 0.34 });
    parts.mediumLabel = {};

    parts.ready = true;

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      var slow = state.medium === 'air' ? 3 : 1;
      var cycle = FALL_TIME * slow + 1.2;
      parts.t += dt;
      if (parts.t > cycle) parts.t = 0;
      updateAnimTime();

      var pCoin = Math.min(1, parts.t / FALL_TIME);
      var pFeather = state.medium === 'air' ? Math.min(1, parts.t / (FALL_TIME * slow)) : pCoin;

      parts.coin.position.y = TOP_Y - (TOP_Y - BOTTOM_Y) * pCoin * pCoin;
      parts.feather.position.y = TOP_Y - (TOP_Y - BOTTOM_Y) * pFeather * pFeather;
    });

    updateScene();
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    setLabel(parts.mediumLabel, MEDIUMS[state.medium], 0, 3.58, 0.2, 0.3);
  }

  // =========================================================================
  // График F(m)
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

    var p = planet();
    var mMax = 10;
    var fMax = mMax * p.g;

    var padL = 58, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(m) { return padL + (m / mMax) * plotW; }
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

    for (i = 0; i <= 5; i++) {
      val = (i * mMax) / 5;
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
    ctx.fillText('масса m, кг', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('Fтяж, Н', padL + plotW, 2);

    // Прямая F = m · g
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(mMax), yOf(fMax));
    ctx.stroke();

    var px = xOf(state.mass);
    var py = yOf(gravityForce());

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

    var label = 'm = ' + fmt(state.mass, 1) + ' кг, F = ' + fmt(gravityForce(), 2) + ' Н';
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
    ctx.fillText('F = m · g = ' + fmt(p.g, 1) + ' · m', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var mediumSelect = $('mediumSelect');
    if (mediumSelect) {
      mediumSelect.addEventListener('change', function () {
        state.medium = mediumSelect.value;
        parts.t = 0;
        updateReadouts();
      });
    }

    var planetSelect = $('planetSelect');
    if (planetSelect) {
      planetSelect.addEventListener('change', function () {
        state.planet = planetSelect.value;
        updateReadouts();
      });
    }

    var massRange = $('massRange');
    if (massRange) {
      massRange.addEventListener('input', function () {
        state.mass = Number(massRange.value);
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
    graph.canvas = $('graphForce');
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
