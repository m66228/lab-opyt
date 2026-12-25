/* ==========================================================================
   Физика 7 класс — тема «Примеры решения задач по всему 7 классу»
   Интерактивный решатель: скорость, плотность, давление, работа и мощность.
   3D: модель к выбранной задаче.
   График: зависимость ответа от второго параметра.
   ========================================================================== */
(function () {
  'use strict';

  var PROBLEMS = {
    speed: {
      a: { label: 'Путь s, км', min: 10, max: 600, step: 10, value: 120, unit: 'км', digits: 0 },
      b: { label: 'Время t, ч', min: 1, max: 10, step: 1, value: 2, unit: 'ч', digits: 0 },
      xLabel: 't, ч',
      yLabel: 'v, км/ч',
      y: function (a, b) { return a / b; },
      calc: function (a, b) {
        var v = a / b;
        return {
          aText: 's = ' + fmt(a, 0) + ' км',
          bText: 't = ' + fmt(b, 0) + ' ч',
          formula: 'v = s / t = ' + fmt(a, 0) + ' / ' + fmt(b, 0) + ' = ' + fmt(v, 2) + ' км/ч',
          answer: 'v = ' + fmt(v, 2) + ' км/ч ≈ ' + fmt(v / 3.6, 2) + ' м/с',
          extra: 'Перевод в СИ: ' + fmt(v, 2) + ' км/ч : 3,6 = ' + fmt(v / 3.6, 2) + ' м/с',
          graphText: 'v = s / t = ' + fmt(a, 0) + ' / t'
        };
      }
    },
    density: {
      a: { label: 'Объём V, см³', min: 10, max: 500, step: 10, value: 200, unit: 'см³', digits: 0 },
      b: { label: 'Масса m, г', min: 10, max: 5000, step: 10, value: 1600, unit: 'г', digits: 0 },
      xLabel: 'm, г',
      yLabel: 'ρ, г/см³',
      y: function (a, b) { return b / a; },
      calc: function (a, b) {
        var rho = b / a;
        return {
          aText: 'V = ' + fmt(a, 0) + ' см³',
          bText: 'm = ' + fmt(b, 0) + ' г = ' + fmt(b / 1000, 3) + ' кг',
          formula: 'ρ = m / V = ' + fmt(b, 0) + ' / ' + fmt(a, 0) + ' = ' + fmt(rho, 2) + ' г/см³',
          answer: 'ρ = ' + fmt(rho, 2) + ' г/см³ = ' + fmt(rho * 1000, 0) + ' кг/м³',
          extra: 'Перевод: 1 г/см³ = 1000 кг/м³',
          graphText: 'ρ = m / V = m / ' + fmt(a, 0)
        };
      }
    },
    pressure: {
      a: { label: 'Сила F, Н', min: 10, max: 1000, step: 10, value: 100, unit: 'Н', digits: 0 },
      b: { label: 'Площадь S, см²', min: 10, max: 500, step: 5, value: 25, unit: 'см²', digits: 0 },
      xLabel: 'S, см²',
      yLabel: 'p, кПа',
      y: function (a, b) { return (a * 10) / b; },
      calc: function (a, b) {
        var sM2 = b / 10000;
        var p = a / sM2;
        return {
          aText: 'F = ' + fmt(a, 0) + ' Н',
          bText: 'S = ' + fmt(b, 0) + ' см² = ' + fmt(sM2, 4) + ' м²',
          formula: 'p = F / S = ' + fmt(a, 0) + ' / ' + fmt(sM2, 4) + ' = ' + fmt(p, 0) + ' Па',
          answer: 'p = ' + fmt(p, 0) + ' Па = ' + fmt(p / 1000, 2) + ' кПа',
          extra: 'Перевод площади: 1 м² = 10 000 см²',
          graphText: 'p = F / S (в кПа)'
        };
      }
    },
    work: {
      a: { label: 'Сила F, Н', min: 10, max: 1000, step: 10, value: 100, unit: 'Н', digits: 0 },
      b: { label: 'Высота s, м', min: 1, max: 50, step: 1, value: 5, unit: 'м', digits: 0 },
      xLabel: 's, м',
      yLabel: 'A, Дж',
      y: function (a, b) { return a * b; },
      calc: function (a, b) {
        var A = a * b;
        return {
          aText: 'F = ' + fmt(a, 0) + ' Н',
          bText: 's = ' + fmt(b, 0) + ' м',
          formula: 'A = F · s = ' + fmt(a, 0) + ' · ' + fmt(b, 0) + ' = ' + fmt(A, 0) + ' Дж',
          answer: 'A = ' + fmt(A, 0) + ' Дж',
          extra: 'Мощность при t = 10 с: N = A / t = ' + fmt(A, 0) + ' / 10 = ' + fmt(A / 10, 2) + ' Вт',
          graphText: 'A = F · s = ' + fmt(a, 0) + ' · s'
        };
      }
    }
  };

  var state = { type: 'speed', a: 120, b: 2 };
  var lab = null, parts = { carT: 0 };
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

  function prob() { return PROBLEMS[state.type]; }

  // =========================================================================
  // Живой расчёт
  // =========================================================================
  function updateReadouts() {
    var p = prob();
    var d = p.calc(state.a, state.b);

    var aOut = $('aOut');
    if (aOut) aOut.textContent = fmt(state.a, p.a.digits) + ' ' + p.a.unit;
    var bOut = $('bOut');
    if (bOut) bOut.textContent = fmt(state.b, p.b.digits) + ' ' + p.b.unit;

    $('fParamA').textContent = d.aText;
    $('fParamB').textContent = d.bText;
    $('fFormula').textContent = d.formula;
    $('fAnswer').textContent = d.answer;
    $('fExtra').textContent = d.extra;

    updateScene();
    drawGraph();
  }

  // =========================================================================
  // 3D-сцена
  // =========================================================================
  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;

    lab = window.Physics3D.create(stage, {
      radius: 12.5, theta: 0.4, phi: 1.1, target: [0, 1.5, 0], fov: 45
    });
    if (!lab) return;

    parts.ready = true;

    lab.onFrame(function (dt) {
      if (!parts.ready || state.type !== 'speed' || !parts.car) return;
      parts.carT += dt;
      var v = state.a / state.b / 3.6;       // м/с
      var x = -6 + ((parts.carT * v * 0.3) % 12);
      parts.car.position.x = x;
    });

    buildByType();
  }

  function buildByType() {
    if (!lab || !parts.ready) return;
    var THREE = lab.THREE;
    var i;

    if (parts.group) lab.remove(parts.group);
    var g = new THREE.Group();
    lab.scene.add(g);
    parts.group = g;
    parts.car = null;
    parts.carT = 0;

    if (state.type === 'speed') {
      lab.addBox({
        width: 14.5, height: 0.1, depth: 2.3, color: 0x475569,
        x: 0, y: 0.05, z: 0, parent: g, roughness: 0.9
      });
      for (i = -5.5; i <= 5.5; i += 2) {
        lab.addBox({
          width: 0.8, height: 0.02, depth: 0.09, color: 0xf8fafc,
          x: i, y: 0.115, z: 0, parent: g
        });
      }
      parts.car = new THREE.Group();
      parts.car.position.set(-6, 0, 0);
      g.add(parts.car);
      lab.addBox({
        width: 1.1, height: 0.34, depth: 0.6, color: 0xef4444,
        x: 0, y: 0.4, z: 0, parent: parts.car, roughness: 0.4, metalness: 0.2
      });
      lab.addBox({
        width: 0.52, height: 0.26, depth: 0.52, color: 0x7f1d1d,
        x: -0.08, y: 0.7, z: 0, parent: parts.car, roughness: 0.4
      });
      var wheels = [
        [-0.36, 0.16, 0.34], [0.36, 0.16, 0.34],
        [-0.36, 0.16, -0.34], [0.36, 0.16, -0.34]
      ];
      for (i = 0; i < wheels.length; i++) {
        lab.addCylinder({
          radius: 0.15, height: 0.12, color: 0x1f2937,
          x: wheels[i][0], y: wheels[i][1], z: wheels[i][2],
          rz: Math.PI / 2, parent: parts.car, roughness: 0.8
        });
      }
    } else if (state.type === 'density') {
      parts.cube = lab.addBox({
        width: 1, height: 1, depth: 1, color: 0x3b82f6,
        x: 0, y: 0.8, z: 0, parent: g, roughness: 0.45, metalness: 0.15
      });
    } else if (state.type === 'pressure') {
      lab.addBox({
        width: 5.6, height: 0.4, depth: 3.2, color: 0xd9b78c,
        x: 0, y: -0.2, z: 0, parent: g, roughness: 1
      });
      parts.brick = lab.addBox({
        width: 1.4, height: 0.5, depth: 0.9, color: 0xb91c1c,
        x: 0, y: 0.2, z: 0, parent: g, roughness: 0.6
      });
    } else if (state.type === 'work') {
      lab.addBox({
        width: 4.4, height: 0.12, depth: 1.4, color: 0x475569,
        x: 0, y: 0.06, z: 0, parent: g, metalness: 0.3, roughness: 0.55
      });
      lab.addBox({
        width: 0.16, height: 4.4, depth: 0.5, color: 0x94a3b8,
        x: -1.8, y: 2.2, z: 0, parent: g, metalness: 0.3, roughness: 0.5
      });
      lab.addBox({
        width: 0.16, height: 4.4, depth: 0.5, color: 0x94a3b8,
        x: 1.8, y: 2.2, z: 0, parent: g, metalness: 0.3, roughness: 0.5
      });
      lab.addBox({
        width: 4.0, height: 0.16, depth: 0.6, color: 0x64748b,
        x: 0, y: 4.42, z: 0, parent: g, metalness: 0.3, roughness: 0.5
      });
      parts.rope = lab.addCylinder({
        radius: 0.03, height: 1, color: 0x334155,
        x: 0, y: 3.0, z: 0, parent: g, roughness: 0.6
      });
      parts.load = lab.addBox({
        width: 0.8, height: 0.6, depth: 0.8, color: 0xf59e0b,
        x: 0, y: 0.42, z: 0, parent: g, roughness: 0.45, metalness: 0.2
      });
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var i;
    if (state.type === 'density' && parts.cube) {
      var side = 0.7 + (state.a / 500) * 1.5;
      parts.cube.scale.set(side, side, side);
      parts.cube.position.y = side / 2;
    } else if (state.type === 'pressure' && parts.brick) {
      var p = (state.a * 10000) / state.b;   // Па
      var sink = 0.03 + (Math.min(p, 100000) / 100000) * 0.12;
      parts.brick.position.y = 0.25 - sink;
    } else if (state.type === 'work' && parts.load) {
      var loadY = 0.42 + (state.b / 50) * 2.0;
      parts.load.position.y = loadY;
      var top = loadY + 0.3;
      var ropeH = Math.max(0.05, 4.34 - top);
      parts.rope.scale.y = ropeH;
      parts.rope.position.y = 4.34 - ropeH / 2;
    }
  }

  // =========================================================================
  // График зависимости ответа от второго параметра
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

    var p = prob();
    var xMin = p.b.min, xMax = p.b.max;
    var i, val;

    // Максимум по кривой
    var yPeak = 0;
    for (i = 0; i <= 60; i++) {
      val = xMin + ((xMax - xMin) * i) / 60;
      var yv = p.y(state.a, val);
      if (yv > yPeak) yPeak = yv;
    }
    var yLim = Math.max(yPeak * 1.15, 1);
    var yStep = niceStep(yLim / 4);
    var yMax = yStep * Math.ceil(yLim / yStep);

    var padL = 62, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(x) { return padL + ((x - xMin) / (xMax - xMin)) * plotW; }
    function yOf(y) { return padT + plotH - (y / yMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    for (i = 0; i <= 4; i++) {
      val = i * yStep;
      var y = yOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(val, val < 10 && val % 1 !== 0 ? 1 : 0), padL - 8, y);
    }

    // Вертикальная сетка с «круглым» шагом
    var xStep = niceStep((xMax - xMin) / 4);
    for (val = Math.ceil(xMin / xStep) * xStep; val <= xMax + 1e-6; val += xStep) {
      var x = xOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(fmt(val, xStep < 1 ? 2 : 0), x, padT + plotH + 8);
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
    ctx.fillText(p.xLabel, padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(p.yLabel, padL + plotW, 2);

    // Кривая
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (i = 0; i <= 60; i++) {
      val = xMin + ((xMax - xMin) * i) / 60;
      var px0 = xOf(val);
      var py0 = yOf(p.y(state.a, val));
      if (i === 0) ctx.moveTo(px0, py0);
      else ctx.lineTo(px0, py0);
    }
    ctx.stroke();

    var yNow = p.y(state.a, state.b);
    var px = xOf(state.b);
    var py = yOf(yNow);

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

    var label = p.xLabel.split(',')[0] + ' = ' + fmt(state.b, p.b.digits) + ', ' + p.yLabel.split(',')[0] + ' = ' + fmt(yNow, 2);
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
    ctx.fillText(p.calc(state.a, state.b).graphText, padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function applyProblem(type) {
    var p = PROBLEMS[type];
    state.type = type;
    state.a = p.a.value;
    state.b = p.b.value;

    var aRange = $('aRange');
    var bRange = $('bRange');
    var aLabel = $('aLabel');
    var bLabel = $('bLabel');

    if (aRange) {
      aRange.min = String(p.a.min);
      aRange.max = String(p.a.max);
      aRange.step = String(p.a.step);
      aRange.value = String(p.a.value);
    }
    if (bRange) {
      bRange.min = String(p.b.min);
      bRange.max = String(p.b.max);
      bRange.step = String(p.b.step);
      bRange.value = String(p.b.value);
    }
    if (aLabel) aLabel.textContent = p.a.label;
    if (bLabel) bLabel.textContent = p.b.label;

    buildByType();
    updateReadouts();
  }

  function bindEvents() {
    var problemSelect = $('problemSelect');
    if (problemSelect) {
      problemSelect.addEventListener('change', function () {
        applyProblem(problemSelect.value);
      });
    }

    var aRange = $('aRange');
    if (aRange) {
      aRange.addEventListener('input', function () {
        state.a = Number(aRange.value);
        updateReadouts();
      });
    }

    var bRange = $('bRange');
    if (bRange) {
      bRange.addEventListener('input', function () {
        state.b = Number(bRange.value);
        updateReadouts();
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
    graph.canvas = $('graphTasks');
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
