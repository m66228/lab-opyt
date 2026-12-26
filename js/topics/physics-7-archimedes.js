/* ==========================================================================
   Физика 7 класс — тема «Сила Архимеда» (§ плавание тел)
   3D: тело в сосуде с жидкостью плавает, тонет или всплывает.
   Уровень жидкости поднимается при погружении тела.
   Показаны силы: F_A (вверх) и F_тяж (вниз).
   График: сила Архимеда от объёма погружённой части F_A(V).
   ========================================================================== */
(function () {
  'use strict';

  var LIQUIDS = {
    water: { name: 'Вода', rho: 1000, color: 0x3b82f6 },
    salt: { name: 'Солёная вода', rho: 1030, color: 0x0ea5e9 },
    oil: { name: 'Масло', rho: 900, color: 0xd97706 },
    spirit: { name: 'Спирт', rho: 800, color: 0xa78bfa }
  };
  var MATERIALS = {
    wood: { name: 'Дерево', rho: 500, color: 0xa16207, metalness: 0.05 },
    ice: { name: 'Лёд', rho: 900, color: 0x93c5fd, metalness: 0.05 },
    aluminum: { name: 'Алюминий', rho: 2700, color: 0xcbd5e1, metalness: 0.6 },
    iron: { name: 'Железо', rho: 7800, color: 0x475569, metalness: 0.7 }
  };

  var G = 10;                 // Н/кг
  var MAX_V = 500;            // см³, верхняя граница ползунка
  var FLOOR = 0.12;           // верх дна сосуда
  var TANK_W = 3.8;
  var TANK_D = 2.8;
  var TANK_H = 3.2;
  var BASE_LEVEL = 1.4;       // уровень жидкости без тела
  var RISE = 0.45;            // подъём уровня при V = 500 см³
  var ARROW_X = 1.25;
  var ARROW_Z = 0.1;
  var HEAD_H = 0.22;

  var state = { v: 200, liquid: 'water', material: 'wood', running: true };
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

  function fluid() { return LIQUIDS[state.liquid]; }
  function mat() { return MATERIALS[state.material]; }

  // Живая модель: объём V — это объём погружённой части.
  // Если тело легче жидкости, оно плавает: V_погр < V_тела, и F_A = F_тяж.
  // Если тело тяжелее или равно по плотности жидкости, оно погружено целиком.
  function calc() {
    var rhoL = fluid().rho;
    var rhoB = mat().rho;
    var vM3 = state.v / 1000000;
    var floats = rhoB < rhoL;
    var equal = rhoB === rhoL;
    var vBodyM3 = floats ? (vM3 * rhoL) / rhoB : vM3;
    var fa = rhoL * G * vM3;
    var fg = rhoB * G * vBodyM3;
    var frac = floats ? rhoB / rhoL : 1;
    return {
      rhoL: rhoL, rhoB: rhoB, vM3: vM3, vBodyM3: vBodyM3,
      fa: fa, fg: fg, frac: frac, floats: floats, equal: equal
    };
  }

  function statusText(c) {
    if (c.floats) return 'Плавает: под водой ' + fmt(c.frac * 100, 1) + '% тела';
    if (c.equal) return 'Плавает внутри: ρ тела = ρ жидкости';
    return 'Тонет: F_тяж больше F_A';
  }

  function level() { return BASE_LEVEL + RISE * (state.v / MAX_V); }

  // Размер куба тела в единицах сцены: 1 литр (1000 см³) → сторона 1.
  function bodySide(c) { return Math.pow(c.vBodyM3 * 1000, 1 / 3); }

  function targetY(c, side, lvl) {
    if (c.floats) return lvl - side / 2 + c.frac * side;
    if (c.equal) return lvl - side / 2 - 0.08;
    return FLOOR + side / 2 + 0.02;
  }

  function startY(c, side, lvl) {
    if (c.floats) return FLOOR + side / 2 + 0.03; // всплывает со дна
    return lvl + side / 2 + 0.35;                 // падает сверху и тонет
  }

  function setLabel(holder, text, x, y, z, height) {
    if (!lab) return;
    if (!holder.obj || holder.text !== text) {
      if (holder.obj) lab.remove(holder.obj);
      holder.text = text;
      holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: height || 0.3 });
    } else {
      holder.obj.position.set(x, y, z);
    }
  }

  function setArrow(shaft, head, x, y0, len, up, z) {
    var dir = up ? 1 : -1;
    var full = Math.max(len, HEAD_H + 0.04);
    var span = full - HEAD_H;
    shaft.scale.y = span;
    shaft.position.set(x, y0 + dir * (span / 2), z);
    shaft.visible = span > 0.01;
    head.rotation.x = up ? 0 : Math.PI;
    head.position.set(x, y0 + dir * (full - HEAD_H / 2), z);
    head.visible = true;
  }

  function updateAnimTime() {
    var el = $('animTime');
    if (el) el.textContent = 't = ' + fmt(parts.t || 0, 1) + ' с';
  }

  function resetBody() {
    if (!parts.ready) return;
    var c = calc();
    var side = bodySide(c);
    parts.t = 0;
    parts.y = startY(c, side, level());
  }

  // =========================================================================
  // Живой расчёт
  // =========================================================================
  function updateReadouts() {
    var c = calc();
    var l = fluid();
    var m = mat();

    var volumeOut = $('volumeOut');
    if (volumeOut) volumeOut.textContent = fmt(state.v, 0) + ' см³';

    $('fLiquid').textContent = l.name + ': ρ_ж = ' + fmt(l.rho, 0) + ' кг/м³';
    $('fBody').textContent = m.name + ': ρ_т = ' + fmt(m.rho, 0) + ' кг/м³';
    $('fVolume').textContent =
      'V_погр = ' + fmt(state.v, 0) + ' см³ = ' + fmt(c.vM3, 5) + ' м³; V_тела = ' + fmt(c.vBodyM3, 5) + ' м³';
    $('fForce').textContent =
      'F_A = ' + fmt(l.rho, 0) + ' · ' + G + ' · ' + fmt(c.vM3, 5) + ' = ' + fmt(c.fa, 2) + ' Н';
    $('fGravity').textContent =
      'F_тяж = ' + fmt(m.rho, 0) + ' · ' + G + ' · ' + fmt(c.vBodyM3, 5) + ' = ' + fmt(c.fg, 2) + ' Н';

    var cmp = 'равна';
    if (c.fa > c.fg + 1e-9) cmp = 'больше';
    else if (c.fa < c.fg - 1e-9) cmp = 'меньше';
    $('fStatus').textContent = statusText(c) + '; F_A ' + cmp + ' F_тяж';

    resetBody();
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
      radius: 11.5, theta: 0.35, phi: 1.05, target: [0, 1.4, 0], fov: 45
    });
    if (!lab) return;

    // Стол
    lab.addBox({
      width: 5.6, height: 0.12, depth: 4.4, color: 0x64748b,
      x: 0, y: 0.06, z: 0, metalness: 0.25, roughness: 0.55
    });

    // Стеклянный сосуд
    lab.addBox({
      width: TANK_W, height: TANK_H, depth: TANK_D, color: 0x93c5fd,
      opacity: 0.12, transparent: true, depthWrite: false, side: 'double',
      x: 0, y: FLOOR + TANK_H / 2, z: 0, roughness: 0.1
    });

    // Жидкость (единичный бокс, высота меняется через scale.y)
    parts.liquid = lab.addBox({
      width: TANK_W - 0.12, height: 1, depth: TANK_D - 0.12, color: 0x3b82f6,
      opacity: 0.55, transparent: true, depthWrite: false,
      x: 0, y: FLOOR + 0.6, z: 0, roughness: 0.25
    });

    // Тело (единичный куб, размер меняется через scale)
    parts.body = lab.addBox({
      width: 1, height: 1, depth: 1, color: 0xa16207,
      x: 0, y: 2, z: 0, roughness: 0.45, metalness: 0.05
    });

    // Стрелка силы Архимеда (вверх, зелёная)
    parts.shaftA = lab.addCylinder({
      radius: 0.04, height: 1, color: 0x16a34a, x: ARROW_X, y: 1, z: ARROW_Z
    });
    parts.headA = lab.addCone({
      radius: 0.1, height: HEAD_H, color: 0x16a34a, x: ARROW_X, y: 1.2, z: ARROW_Z
    });

    // Стрелка силы тяжести (вниз, красная)
    parts.shaftG = lab.addCylinder({
      radius: 0.04, height: 1, color: 0xdc2626, x: ARROW_X, y: 1, z: ARROW_Z
    });
    parts.headG = lab.addCone({
      radius: 0.1, height: HEAD_H, color: 0xdc2626, x: ARROW_X, y: 0.8, z: ARROW_Z, rx: Math.PI
    });

    lab.addLabel('Сила Архимеда', { x: 0, y: 3.8, z: 0, height: 0.36 });

    parts.statusLabel = {};
    parts.liquidLabel = {};
    parts.bodyLabel = {};
    parts.faLabel = {};
    parts.fgLabel = {};
    parts.t = 0;
    parts.y = 2;
    parts.ready = true;

    resetBody();
    updateScene();
    updateAnimTime();

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      var c = calc();
      var side = bodySide(c);
      var lvl = level();

      parts.t += dt;
      if (parts.t > 6) {
        parts.y = startY(c, side, lvl);
        parts.t = 0;
      }

      var ty = targetY(c, side, lvl);
      if (c.floats) {
        var settled = Math.min(1, Math.max(0, parts.t - 1.2));
        ty += Math.sin(parts.t * 3.2) * 0.022 * settled;
      }
      parts.y += (ty - parts.y) * Math.min(1, dt * 2.2);

      updateAnimTime();
      updateScene();
    });
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var c = calc();
    var l = fluid();
    var m = mat();
    var side = bodySide(c);
    var lvl = level();

    // Жидкость: уровень зависит от объёма погружённой части
    var lh = Math.max(0.02, lvl - FLOOR);
    parts.liquid.scale.y = lh;
    parts.liquid.position.y = FLOOR + lh / 2;
    parts.liquid.material.color.setHex(l.color);

    // Тело
    parts.body.scale.set(side, side, side);
    parts.body.position.set(0, parts.y, 0);
    parts.body.material.color.setHex(m.color);
    parts.body.material.metalness = m.metalness;

    // Стрелки сил: длины пропорциональны силам
    var cy = parts.y;
    var fmax = Math.max(c.fa, c.fg, 0.0001);
    var lenA = 0.85 * c.fa / fmax;
    if (lenA < HEAD_H + 0.06) lenA = HEAD_H + 0.06;
    var lenG = 0.85 * c.fg / fmax;
    var room = Math.max(HEAD_H + 0.06, cy - 0.2);
    if (lenG > room) lenG = room;
    if (lenG < HEAD_H + 0.06) lenG = HEAD_H + 0.06;

    setArrow(parts.shaftA, parts.headA, ARROW_X, cy, lenA, true, ARROW_Z);
    setArrow(parts.shaftG, parts.headG, ARROW_X, cy, lenG, false, ARROW_Z);

    // Подписи
    setLabel(parts.faLabel, 'F_A = ' + fmt(c.fa, 2) + ' Н', 1.05, cy + lenA + 0.28, 0.5, 0.27);
    setLabel(parts.fgLabel, 'F_тяж = ' + fmt(c.fg, 2) + ' Н', 1.05, cy - lenG - 0.28, 0.5, 0.27);
    setLabel(parts.liquidLabel, l.name + ', ρ_ж = ' + fmt(l.rho, 0) + ' кг/м³', 0, 2.95, 0, 0.28);
    setLabel(parts.statusLabel, statusText(c), 0, 3.4, 0, 0.3);
    setLabel(parts.bodyLabel, m.name + ', ρ_т = ' + fmt(m.rho, 0) + ' кг/м³', -1.0, lvl + 0.55, 0.3, 0.26);
  }

  // =========================================================================
  // График F_A(V)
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

    var l = fluid();
    var c = calc();
    var vMax = MAX_V;
    var faMaxRaw = (l.rho * G * vMax) / 1000000;
    var faMax = Math.ceil(faMaxRaw / 0.5) * 0.5;

    var padL = 54, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    function xOf(v) { return padL + (v / vMax) * plotW; }
    function yOf(f) { return padT + plotH - (f / faMax) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i, val, y, x;
    for (i = 0; i <= 4; i++) {
      val = (i * faMax) / 4;
      y = yOf(val);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(val, 2), padL - 8, y);
    }

    for (i = 0; i <= 5; i++) {
      val = (i * vMax) / 5;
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
    ctx.fillText('объём V, см³', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('F_A, Н', padL + plotW, 2);

    // Прямая F_A = ρ_ж · g · V (из начала координат)
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(0));
    ctx.lineTo(xOf(vMax), yOf(faMaxRaw));
    ctx.stroke();

    var px = xOf(state.v);
    var py = yOf(c.fa);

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

    var label = 'V = ' + fmt(state.v, 0) + ' см³, F_A = ' + fmt(c.fa, 2) + ' Н';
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
    ctx.fillText('F_A = ' + fmt(l.rho, 0) + ' · ' + G + ' · V (V в м³)', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var volumeRange = $('volumeRange');
    if (volumeRange) {
      volumeRange.addEventListener('input', function () {
        state.v = Number(volumeRange.value);
        updateReadouts();
      });
    }

    var liquidSelect = $('liquidSelect');
    if (liquidSelect) {
      liquidSelect.addEventListener('change', function () {
        state.liquid = liquidSelect.value;
        updateReadouts();
      });
    }

    var materialSelect = $('materialSelect');
    if (materialSelect) {
      materialSelect.addEventListener('change', function () {
        state.material = materialSelect.value;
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
    graph.canvas = $('graphArchimedes');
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
