/* ==========================================================================
   Физика 7 класс — тема «Равнодействующая сила. Сложение сил. Сила трения» (§26–27)
   3D: брусок на поверхности, силы F₁, F₂, Fтр и равнодействующая.
   График: сила трения Fтр от силы давления N.
   ========================================================================== */
(function () {
  'use strict';

  var SURFACES = {
    ice: { name: 'Лёд', mu: 0.05, color: 0xbae6fd },
    wood: { name: 'Дерево', mu: 0.3, color: 0xd6a97a },
    asphalt: { name: 'Асфальт', mu: 0.7, color: 0x64748b }
  };
  var G = 10;
  var MASS = 10;
  var ARROW_SCALE = 3;      // единиц сцены на 100 Н

  var state = { f1: 20, f2: 8, surface: 'ice', running: true };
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

  function surf() { return SURFACES[state.surface]; }
  function resultant() { return state.f1 - state.f2; }
  function normal() { return MASS * G; }
  function friction() { return surf().mu * normal(); }

  // =========================================================================
  // Живой расчёт
  // =========================================================================
  function updateReadouts() {
    var s = surf();
    var r = resultant();
    var N = normal();
    var Ftr = friction();
    var absR = Math.abs(r);

    var f1Out = $('force1Out');
    if (f1Out) f1Out.textContent = fmt(state.f1, 0) + ' Н';
    var f2Out = $('force2Out');
    if (f2Out) f2Out.textContent = fmt(state.f2, 0) + ' Н';

    $('fResultant').textContent = 'F = ' + fmt(state.f1, 0) + ' − ' + fmt(state.f2, 0) + ' = ' + fmt(absR, 0) + ' Н';
    if (r > 0) $('fDirection').textContent = 'вправо (в сторону F₁)';
    else if (r < 0) $('fDirection').textContent = 'влево (в сторону F₂)';
    else $('fDirection').textContent = 'силы уравновешены, равнодействующая равна 0';

    $('fNormal').textContent = 'N = ' + fmt(MASS, 0) + ' · ' + G + ' = ' + fmt(N, 0) + ' Н';
    $('fFriction').textContent = 'Fтр = ' + fmt(s.mu, 2) + ' · ' + fmt(N, 0) + ' = ' + fmt(Ftr, 2) + ' Н';

    if (absR === 0) {
      $('fMotion').textContent = 'силы уравновешены — брусок покоится';
    } else if (absR > Ftr) {
      var dir = r > 0 ? 'вправо' : 'влево';
      $('fMotion').textContent =
        'F = ' + fmt(absR, 1) + ' Н > Fтр = ' + fmt(Ftr, 2) + ' Н → брусок сдвинется ' + dir;
    } else {
      $('fMotion').textContent =
        'F = ' + fmt(absR, 1) + ' Н < Fтр = ' + fmt(Ftr, 2) + ' Н → брусок останется в покое (трение покоя ' + fmt(absR, 1) + ' Н)';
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
  function makeArrow(color) {
    var THREE = lab.THREE;
    var g = new THREE.Group();
    lab.addBox({
      width: 1, height: 0.09, depth: 0.09, color: color,
      x: 0.5, y: 0, z: 0, parent: g, roughness: 0.4
    });
    lab.addCone({
      radius: 0.15, height: 0.3, color: color,
      x: 1.15, y: 0, z: 0, rz: -Math.PI / 2, parent: g, roughness: 0.4
    });
    lab.scene.add(g);
    return g;
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;

    lab = window.Physics3D.create(stage, {
      radius: 11, theta: 0.5, phi: 1.08, target: [0, 0.9, 0], fov: 45
    });
    if (!lab) return;

    // Поверхность
    parts.floor = lab.addBox({
      width: 10, height: 0.12, depth: 3, color: 0xbae6fd,
      x: 0, y: 0.06, z: 0, roughness: 0.8
    });

    // Брусок
    parts.brick = lab.addBox({
      width: 0.9, height: 0.6, depth: 0.8, color: 0xf59e0b,
      x: 0, y: 0.42, z: 0, roughness: 0.5
    });

    // Стрелки сил
    parts.arrowF1 = makeArrow(0xef4444);
    parts.arrowF2 = makeArrow(0x3b82f6);
    parts.arrowTr = makeArrow(0x22c55e);
    parts.arrowR = makeArrow(0x8b5cf6);

    lab.addLabel('F₁ →', { x: 3.1, y: 1.05, z: 0.5, height: 0.28 });
    lab.addLabel('← F₂', { x: -3.1, y: 0.75, z: 0.5, height: 0.28 });
    lab.addLabel('Fтр ←', { x: -2.7, y: 0.3, z: 0.5, height: 0.28 });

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

  function placeArrow(arrow, startX, startY, force, toRight) {
    if (force <= 0.01) {
      arrow.visible = false;
      return;
    }
    arrow.visible = true;
    arrow.rotation.y = toRight ? 0 : Math.PI;
    arrow.position.set(startX, startY, 0);
    arrow.scale.x = Math.max(0.25, (force / 100) * ARROW_SCALE);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.floor.material.color.setHex(surf().color);

    var r = resultant();
    var absR = Math.abs(r);
    var Ftr = friction();
    var bx = 0;
    if (absR > Ftr && absR > 0) {
      var dir = r > 0 ? 1 : -1;
      var speed = 0.5 + Math.min(1, (absR - Ftr) / 100) * 1.2;
      bx = dir * (((parts.t || 0) * speed) % 4);
    }
    if (parts.brick) parts.brick.position.x = bx;

    placeArrow(parts.arrowF1, 0.45 + bx, 0.85, state.f1, true);
    placeArrow(parts.arrowF2, -0.45 + bx, 0.55, state.f2, false);
    placeArrow(parts.arrowTr, -0.45 + bx, 0.25, friction(), false);
    placeArrow(parts.arrowR, (r >= 0 ? 0.45 : -0.45) + bx, 1.35, absR, r >= 0);
  }

  // =========================================================================
  // График Fтр(N)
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

    var s = surf();
    var nMax = 200;
    var fMax = Math.max(10, s.mu * nMax);

    var padL = 54, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(n) { return padL + (n / nMax) * plotW; }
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
      val = (i * nMax) / 4;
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
    ctx.fillText('сила давления N, Н', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('Fтр, Н', padL + plotW, 2);

    // Прямая Fтр = μ · N
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(nMax), yOf(s.mu * nMax));
    ctx.stroke();

    var nNow = normal();
    var fNow = friction();
    var px = xOf(nNow);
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

    var label = 'N = ' + fmt(nNow, 0) + ' Н, Fтр = ' + fmt(fNow, 2) + ' Н';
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
    ctx.fillText('Fтр = μ · N = ' + fmt(s.mu, 2) + ' · N', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var f1Range = $('force1Range');
    if (f1Range) {
      f1Range.addEventListener('input', function () {
        state.f1 = Number(f1Range.value);
        parts.t = 0;
        updateReadouts();
      });
    }

    var f2Range = $('force2Range');
    if (f2Range) {
      f2Range.addEventListener('input', function () {
        state.f2 = Number(f2Range.value);
        parts.t = 0;
        updateReadouts();
      });
    }

    var surfaceSelect = $('surfaceSelect');
    if (surfaceSelect) {
      surfaceSelect.addEventListener('change', function () {
        state.surface = surfaceSelect.value;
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
    graph.canvas = $('graphFriction');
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
