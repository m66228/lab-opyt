/* ==========================================================================
   Физика 7 класс — тема «Измерение физических величин» (§4–5)
   Единицы измерения, перевод единиц, плотность ρ = m / V.
   3D: линейка, мензурка с водой и телом, рычажные весы.
   График: V(h) — объём воды от уровня жидкости.
   ========================================================================== */
(function () {
  'use strict';

  // --- Константы модели ----------------------------------------------------
  var RULER_MAX_MM = 1000;     // длина линейки в 3D, мм
  var RULER_LEN = 3.0;         // длина линейки в единицах сцены
  var MENZ_MAX_ML = 3000;      // объём мензурки, мл
  var MENZ_AREA_CM2 = 100;     // площадь поперечного сечения мензурки, см²
  var MENZ_HEIGHT = 2.4;       // высота мензурки в единицах сцены
  var MENZ_BASE_Y = 0.08;      // низ мензурки в единицах сцены
  var BALANCE_REF_G = 500;     // масса гирь на правой чашке, г

  // --- Единицы -------------------------------------------------------------
  var LEN_UNITS = {
    mm: { name: 'мм', factor: 1, digits: 0 },
    cm: { name: 'см', factor: 0.1, digits: 2 },
    m: { name: 'м', factor: 0.001, digits: 3 }
  };
  var VOL_UNITS = {
    ml: { name: 'мл', factor: 1, digits: 0 },
    cm3: { name: 'см³', factor: 1, digits: 0 },
    l: { name: 'л', factor: 0.001, digits: 3 }
  };
  var MASS_UNITS = {
    g: { name: 'г', factor: 1, digits: 0 },
    kg: { name: 'кг', factor: 0.001, digits: 3 }
  };

  // --- Состояние -----------------------------------------------------------
  var state = {
    lengthMm: 250,
    volumeMl: 250,
    massG: 300,
    lengthUnit: 'mm',
    volumeUnit: 'ml',
    massUnit: 'g',
    running: true
  };

  var lab = null;   // 3D-лаборатория (Physics3D.create)
  var parts = {};   // ссылки на 3D-объекты

  var graphCanvas = null;
  var graphWrap = null;

  function $(id) {
    return document.getElementById(id);
  }

  // Число в русском формате: запятая вместо точки, без лишних нулей
  function fmt(value, digits) {
    if (!isFinite(value)) return '—';
    var d = digits == null ? 3 : digits;
    var s = value.toFixed(d);
    if (s.indexOf('.') !== -1) {
      s = s.replace(/0+$/, '').replace(/\.$/, '');
    }
    return s.replace('.', ',');
  }

  // =========================================================================
  // Живой расчёт
  // =========================================================================
  function updateReadouts() {
    var L = state.lengthMm;
    var V = state.volumeMl;
    var m = state.massG;

    var lu = LEN_UNITS[state.lengthUnit];
    var vu = VOL_UNITS[state.volumeUnit];
    var mu = MASS_UNITS[state.massUnit];

    $('lengthOut').textContent = fmt(L * lu.factor, lu.digits) + ' ' + lu.name;
    $('volumeOut').textContent = fmt(V * vu.factor, vu.digits) + ' ' + vu.name;
    $('massOut').textContent = fmt(m * mu.factor, mu.digits) + ' ' + mu.name;

    $('formulaLength').textContent =
      fmt(L, 0) + ' мм = ' + fmt(L / 10, 2) + ' см = ' + fmt(L / 1000, 3) + ' м';
    $('formulaVolume').textContent =
      fmt(V, 0) + ' мл = ' + fmt(V / 1000, 3) + ' л = ' + fmt(V, 0) + ' см³';
    $('formulaMass').textContent =
      fmt(m, 0) + ' г = ' + fmt(m / 1000, 3) + ' кг';

    var h = V / MENZ_AREA_CM2;
    $('formulaLevel').textContent =
      'h = ' + fmt(V, 0) + ' / ' + MENZ_AREA_CM2 + ' = ' + fmt(h, 2) + ' см';

    if (V > 0) {
      var rho = m / V; // г/см³ (1 мл = 1 см³)
      $('formulaDensity').textContent =
        'ρ = ' + fmt(m, 0) + ' / ' + fmt(V, 0) + ' = ' + fmt(rho, 3) + ' г/см³ = ' + fmt(rho * 1000, 1) + ' кг/м³';
    } else {
      $('formulaDensity').textContent = 'объём равен 0 — плотность не определить';
    }

    updateScene3D();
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
      radius: 10.2,
      theta: 0.32,
      phi: 1.08,
      target: [0, 1.2, 0],
      fov: 45
    });
    if (!lab) return;

    var THREE = lab.THREE;
    var i;

    // ---------------------------- Линейка --------------------------------
    var ruler = new THREE.Group();
    ruler.position.set(-3.7, 0, 0);
    lab.scene.add(ruler);

    lab.addBox({
      width: 3.1, height: 0.08, depth: 0.5, color: 0xe2b98a,
      x: 0, y: 0.04, z: 0, parent: ruler, roughness: 0.85
    });

    // Деления: штрих каждые 50 мм, длинный штрих — каждые 100 мм
    for (i = 0; i <= 20; i++) {
      var major = i % 2 === 0;
      lab.addBox({
        width: major ? 0.022 : 0.014,
        height: 0.016,
        depth: major ? 0.24 : 0.13,
        color: 0x334155,
        x: -RULER_LEN / 2 + i * (RULER_LEN / 20),
        y: 0.088,
        z: 0.25 - (major ? 0.12 : 0.065),
        parent: ruler
      });
    }

    // Красный указатель длины
    parts.rulerMark = lab.addBox({
      width: 0.05, height: 0.16, depth: 0.6, color: 0xef4444,
      x: -RULER_LEN / 2, y: 0.09, z: 0, parent: ruler, roughness: 0.4
    });

    lab.addLabel('Линейка, мм', { x: -3.7, y: 0.95, z: 0, height: 0.34 });

    // ---------------------------- Мензурка -------------------------------
    var menz = new THREE.Group();
    menz.position.set(0, 0, 0);
    lab.scene.add(menz);

    // Подставка
    lab.addCylinder({
      radius: 1.02, height: 0.08, color: 0xcbd5e1,
      x: 0, y: 0.04, z: 0, parent: menz, roughness: 0.5
    });

    // Стеклянный цилиндр (без дна и крышки, чтобы видеть воду)
    lab.addCylinder({
      radius: 0.66, height: MENZ_HEIGHT, color: 0x93c5fd,
      opacity: 0.2, openEnded: true, side: 'double', depthWrite: false, roughness: 0.1,
      x: 0, y: MENZ_BASE_Y + MENZ_HEIGHT / 2, z: 0, parent: menz
    });

    // Вода: единичная высота, масштабируется по объёму
    parts.water = lab.addCylinder({
      radius: 0.6, height: MENZ_HEIGHT, color: 0x3b82f6,
      opacity: 0.55, depthWrite: false, roughness: 0.25,
      x: 0, y: MENZ_BASE_Y + MENZ_HEIGHT / 2, z: 0, parent: menz
    });

    // Деления мензурки: каждые 500 мл
    for (i = 0; i <= 6; i++) {
      lab.addBox({
        width: i % 2 === 0 ? 0.34 : 0.24,
        height: 0.02,
        depth: 0.04,
        color: 0xffffff,
        x: -0.18,
        y: MENZ_BASE_Y + (MENZ_HEIGHT / 6) * i,
        z: 0.62,
        parent: menz
      });
    }

    // Тело внутри мензурки
    parts.bodyInCylinder = lab.addBox({
      width: 0.28, height: 0.28, depth: 0.28, color: 0x64748b,
      x: 0.14, y: MENZ_BASE_Y + 0.14, z: 0.06, parent: menz,
      metalness: 0.4, roughness: 0.35
    });

    lab.addLabel('Мензурка, мл', { x: 0, y: 3.0, z: 0, height: 0.34 });

    // ---------------------------- Рычажные весы --------------------------
    var scales = new THREE.Group();
    scales.position.set(3.8, 0, 0);
    lab.scene.add(scales);

    // Основание и стойка
    lab.addBox({
      width: 1.9, height: 0.1, depth: 0.8, color: 0x94a3b8,
      x: 0, y: 0.05, z: 0, parent: scales, metalness: 0.35, roughness: 0.4
    });
    lab.addCylinder({
      radius: 0.07, height: 2.0, color: 0x94a3b8,
      x: 0, y: 1.05, z: 0, parent: scales, metalness: 0.4, roughness: 0.4
    });
    // Ось-шарнир
    lab.addSphere({
      radius: 0.11, color: 0xf59e0b,
      x: 0, y: 2.0, z: 0, parent: scales, metalness: 0.4, roughness: 0.3
    });

    // Коромысло (вращается вокруг оси Z)
    parts.beam = new THREE.Group();
    parts.beam.position.set(0, 2.0, 0);
    scales.add(parts.beam);

    lab.addBox({
      width: 2.1, height: 0.07, depth: 0.14, color: 0x475569,
      x: 0, y: 0, z: 0, parent: parts.beam, metalness: 0.5, roughness: 0.35
    });

    // Левая чашка: на ней тело
    parts.hangLeft = lab.addCylinder({
      radius: 0.015, height: 0.75, color: 0x64748b,
      x: -0.95, y: 2.0 - 0.375, z: 0, parent: scales
    });
    parts.panLeft = lab.addCylinder({
      radius: 0.36, height: 0.05, color: 0xcbd5e1,
      x: -0.95, y: 2.0 - 0.75, z: 0, parent: scales, metalness: 0.3, roughness: 0.4
    });
    parts.bodyOnScale = lab.addBox({
      width: 0.28, height: 0.28, depth: 0.28, color: 0x64748b,
      x: -0.95, y: 2.0 - 0.58, z: 0, parent: scales, metalness: 0.4, roughness: 0.35
    });

    // Правая чашка: на ней гири 500 г
    parts.hangRight = lab.addCylinder({
      radius: 0.015, height: 0.75, color: 0x64748b,
      x: 0.95, y: 2.0 - 0.375, z: 0, parent: scales
    });
    parts.panRight = lab.addCylinder({
      radius: 0.36, height: 0.05, color: 0xcbd5e1,
      x: 0.95, y: 2.0 - 0.75, z: 0, parent: scales, metalness: 0.3, roughness: 0.4
    });

    parts.weights = new THREE.Group();
    parts.weights.position.set(0.95, 2.0 - 0.63, 0);
    scales.add(parts.weights);

    lab.addCylinder({
      radius: 0.17, height: 0.16, color: 0x475569,
      x: 0, y: 0, z: 0, parent: parts.weights, metalness: 0.6, roughness: 0.3
    });
    lab.addTorus({
      radius: 0.07, tube: 0.02, color: 0x475569,
      x: 0, y: 0.15, z: 0, parent: parts.weights, metalness: 0.6, roughness: 0.3
    });

    lab.addLabel('Рычажные весы', { x: 3.8, y: 3.15, z: 0, height: 0.34 });

    parts.t = 0;
    parts.anim = { length: state.lengthMm, volume: state.volumeMl, mass: state.massG };
    parts.ready = true;
    updateScene3D();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      var a = parts.anim;
      var k = Math.min(1, dt * 6);
      a.length += (state.lengthMm - a.length) * k;
      a.volume += (state.volumeMl - a.volume) * k;
      a.mass += (state.massG - a.mass) * k;
      updateAnimTime();
      updateScene3D();
    });
  }

  function updateScene3D() {
    if (!lab || !parts.ready) return;
    var anim = parts.anim || state;
    var shownLength = anim.length != null ? anim.length : state.lengthMm;
    var shownVolume = anim.volume != null ? anim.volume : state.volumeMl;
    var shownMass = anim.mass != null ? anim.mass : state.massG;

    // Линейка: положение красного указателя
    var lf = Math.max(0, Math.min(1, shownLength / RULER_MAX_MM));
    parts.rulerMark.position.x = -RULER_LEN / 2 + RULER_LEN * lf;

    // Мензурка: уровень воды
    var vf = Math.max(0, Math.min(1, shownVolume / MENZ_MAX_ML));
    parts.water.visible = vf > 0.001;
    parts.water.scale.y = Math.max(vf, 0.001);
    parts.water.position.y = MENZ_BASE_Y + (MENZ_HEIGHT * vf) / 2;

    // Весы: наклон коромысла зависит от разности масс тела и гирь
    var rel = Math.max(-1, Math.min(1, (shownMass - BALANCE_REF_G) / BALANCE_REF_G));
    var angle = rel * 0.22 + Math.sin((parts.t || 0) * 2.2) * 0.025;
    parts.beam.rotation.z = angle;

    var cosA = Math.cos(angle);
    var sinA = Math.sin(angle);
    var half = 0.95;
    var pivotY = 2.0;

    // Левая чашка (тело): при angle > 0 левый край коромысла опускается
    var lx = -half * cosA;
    var ly = pivotY - half * sinA;
    parts.hangLeft.position.set(lx, ly - 0.375, 0);
    parts.panLeft.position.set(lx, ly - 0.75, 0);
    parts.bodyOnScale.position.set(lx, ly - 0.75 + 0.03 + 0.14, 0);

    // Правая чашка (гири)
    var rx = half * cosA;
    var ry = pivotY + half * sinA;
    parts.hangRight.position.set(rx, ry - 0.375, 0);
    parts.panRight.position.set(rx, ry - 0.75, 0);
    parts.weights.position.set(rx, ry - 0.75 + 0.03 + 0.09, 0);
  }

  // =========================================================================
  // График V(h) на canvas
  // =========================================================================
  function cssVar(name, fallback) {
    var value = getComputedStyle(document.body).getPropertyValue(name);
    return (value && value.trim()) || fallback;
  }

  function resizeGraphCanvas() {
    if (!graphCanvas || !graphWrap) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = graphWrap.clientWidth || 480;
    var h = graphWrap.clientHeight || 260;
    graphCanvas.width = Math.round(w * dpr);
    graphCanvas.height = Math.round(h * dpr);
    var ctx = graphCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    graphCanvas._w = w;
    graphCanvas._h = h;
  }

  function drawGraph() {
    if (!graphCanvas || !graphCanvas._w) return;
    var w = graphCanvas._w;
    var h = graphCanvas._h;
    var ctx = graphCanvas.getContext('2d');

    ctx.clearRect(0, 0, w, h);

    var textColor = cssVar('--text-muted', '#475569');
    var strongColor = cssVar('--text-main', '#0f172a');
    var lineColor = cssVar('--border-color', '#e2e8f0');
    var surfaceColor = cssVar('--bg-surface', '#ffffff');
    var accent = cssVar('--accent', '#4f46e5');

    var padL = 54;
    var padR = 20;
    var padT = 22;
    var padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    var maxH = MENZ_MAX_ML / MENZ_AREA_CM2; // 30 см
    var maxV = MENZ_MAX_ML;                 // 3000 мл

    function xOf(hcm) { return padL + (hcm / maxH) * plotW; }
    function yOf(vml) { return padT + plotH - (vml / maxV) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    // Горизонтальная сетка и подписи V, мл
    var i;
    for (i = 0; i <= 6; i++) {
      var v = i * 500;
      var y = yOf(v);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(v), padL - 8, y);
    }

    // Вертикальная сетка и подписи h, см
    for (i = 0; i <= 6; i++) {
      var hc = i * 5;
      var x = xOf(hc);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(hc), x, padT + plotH + 8);
    }

    // Оси
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Подписи осей
    ctx.fillStyle = strongColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('уровень жидкости h, см', padL + plotW / 2, h - 2);

    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('V, мл', padL + plotW, 2);

    // Прямая V = S · h
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(maxH), yOf(maxV));
    ctx.stroke();

    // Текущая точка
    var hNow = Math.min(maxH, state.volumeMl / MENZ_AREA_CM2);
    var vNow = state.volumeMl;
    var px = xOf(hNow);
    var py = yOf(vNow);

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

    // Подпись текущей точки
    var label = 'h = ' + fmt(hNow, 2) + ' см, V = ' + fmt(vNow, 0) + ' мл';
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

    // Формула зависимости
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('V = 100 · h', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var lengthRange = $('lengthRange');
    var volumeRange = $('volumeRange');
    var massRange = $('massRange');
    var lengthUnit = $('lengthUnit');
    var volumeUnit = $('volumeUnit');
    var massUnit = $('massUnit');

    if (lengthRange) {
      lengthRange.addEventListener('input', function () {
        state.lengthMm = Number(lengthRange.value);
        updateReadouts();
      });
    }
    if (volumeRange) {
      volumeRange.addEventListener('input', function () {
        state.volumeMl = Number(volumeRange.value);
        updateReadouts();
      });
    }
    if (massRange) {
      massRange.addEventListener('input', function () {
        state.massG = Number(massRange.value);
        updateReadouts();
      });
    }
    if (lengthUnit) {
      lengthUnit.addEventListener('change', function () {
        state.lengthUnit = lengthUnit.value;
        updateReadouts();
      });
    }
    if (volumeUnit) {
      volumeUnit.addEventListener('change', function () {
        state.volumeUnit = volumeUnit.value;
        updateReadouts();
      });
    }
    if (massUnit) {
      massUnit.addEventListener('change', function () {
        state.massUnit = massUnit.value;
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

  function watchTheme() {
    if (!window.MutationObserver) return;
    var observer = new MutationObserver(function () {
      drawGraph();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  function init() {
    graphCanvas = $('measureGraph');
    graphWrap = graphCanvas ? graphCanvas.parentElement : null;

    if (graphCanvas && graphWrap) {
      resizeGraphCanvas();
      if (window.ResizeObserver) {
        new ResizeObserver(function () {
          resizeGraphCanvas();
          drawGraph();
        }).observe(graphWrap);
      }
      window.addEventListener('resize', function () {
        resizeGraphCanvas();
        drawGraph();
      });
    }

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
