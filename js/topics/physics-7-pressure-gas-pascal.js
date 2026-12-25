/* ==========================================================================
   Физика 7 класс — тема «Давление газа. Закон Паскаля» (§29–30)
   3D: газ под поршнем; молекулы бьются о поршень, давление зависит от V и T.
   График: давление газа p от объёма V.
   ========================================================================== */
(function () {
  'use strict';

  var P0 = 100;              // кПа при V0 = 5 л и T0 = 293 К
  var V0 = 5;                // л
  var T0 = 293;              // К
  var CYL_BASE = 0.12;       // низ цилиндра в сцене
  var CYL_HEIGHT = 2.4;      // высота на 10 л
  var COUNT = 24;

  var state = { vol: 5, temp: 20, running: true };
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

  function tempK() { return state.temp + 273; }
  function pressure() { return P0 * (V0 / state.vol) * (tempK() / T0); }   // кПа
  function pistonY() { return CYL_BASE + (state.vol / 10) * CYL_HEIGHT; }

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
    var p = pressure();
    var force = p * 1000 * 0.01;   // Н на поршень площадью 0,01 м²

    var volumeOut = $('volumeOut');
    if (volumeOut) volumeOut.textContent = fmt(state.vol, 1) + ' л';
    var tempOut = $('tempOut');
    if (tempOut) tempOut.textContent = fmt(state.temp, 0) + ' °C';

    $('fVolume').textContent = 'V = ' + fmt(state.vol, 1) + ' л';
    $('fTempK').textContent = 'T = ' + fmt(state.temp, 0) + ' + 273 = ' + fmt(tempK(), 0) + ' К';
    $('fPressure').textContent =
      'p = ' + P0 + ' · (' + V0 + ' / ' + fmt(state.vol, 1) + ') · (' + fmt(tempK(), 0) + ' / ' + T0 + ') = ' + fmt(p, 1) + ' кПа';
    $('fPistonForce').textContent =
      'F = ' + fmt(p * 1000, 0) + ' · 0,01 = ' + fmt(force, 0) + ' Н';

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
      radius: 10.5, theta: 0.4, phi: 1.1, target: [0, 1.6, 0], fov: 45
    });
    if (!lab) return;

    var i;

    // Основание и стенка цилиндра
    lab.addCylinder({
      radius: 1.18, height: 0.12, color: 0x64748b,
      x: 0, y: 0.06, z: 0, metalness: 0.35, roughness: 0.45
    });
    lab.addCylinder({
      radius: 1.0, height: 2.6, color: 0x93c5fd,
      opacity: 0.15, openEnded: true, side: 'double', depthWrite: false, roughness: 0.1,
      x: 0, y: 1.42, z: 0
    });

    // Поршень и шток
    parts.piston = lab.addCylinder({
      radius: 0.95, height: 0.12, color: 0x94a3b8,
      x: 0, y: 1.4, z: 0, metalness: 0.35, roughness: 0.4
    });
    parts.rod = lab.addCylinder({
      radius: 0.08, height: 0.8, color: 0x64748b,
      x: 0, y: 2.0, z: 0, metalness: 0.35, roughness: 0.4
    });

    // Молекулы газа
    parts.gas = [];
    for (i = 0; i < COUNT; i++) {
      var mesh = lab.addSphere({
        radius: 0.09, color: 0xfb923c,
        x: (Math.random() * 2 - 1) * 0.7,
        y: 0.3 + Math.random() * 0.9,
        z: (Math.random() * 2 - 1) * 0.7,
        roughness: 0.4
      });
      var vx = Math.random() * 2 - 1;
      var vy = Math.random() * 2 - 1;
      var vz = Math.random() * 2 - 1;
      var len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      parts.gas.push({ mesh: mesh, vx: vx / len, vy: vy / len, vz: vz / len });
    }

    lab.addLabel('Газ под поршнем', { x: 0, y: 4.0, z: 0, height: 0.34 });
    parts.valueLabel = {};

    parts.ready = true;

    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t = (parts.t || 0) + dt;
      updateAnimTime();
      var sp = 0.4 + (state.temp / 100) * 1.4;
      var top = pistonY() - 0.18;
      var i, g, pos;
      for (i = 0; i < parts.gas.length; i++) {
        g = parts.gas[i];
        pos = g.mesh.position;
        pos.x += g.vx * sp * dt;
        pos.y += g.vy * sp * dt;
        pos.z += g.vz * sp * dt;
        if (pos.x > 0.78) { pos.x = 0.78; g.vx = -Math.abs(g.vx); }
        if (pos.x < -0.78) { pos.x = -0.78; g.vx = Math.abs(g.vx); }
        if (pos.z > 0.78) { pos.z = 0.78; g.vz = -Math.abs(g.vz); }
        if (pos.z < -0.78) { pos.z = -0.78; g.vz = Math.abs(g.vz); }
        if (pos.y > top) { pos.y = top; g.vy = -Math.abs(g.vy); }
        if (pos.y < 0.24) { pos.y = 0.24; g.vy = Math.abs(g.vy); }
      }
    });

    updateScene();
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var py = pistonY();
    parts.piston.position.y = py;
    parts.rod.position.y = py + 0.06 + 0.4;
    setLabel(parts.valueLabel, 'p = ' + fmt(pressure(), 1) + ' кПа', 0, 3.65, 0, 0.34);
  }

  // =========================================================================
  // График p(V)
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

    var pNow = pressure();
    var pTop = P0 * V0 * (tempK() / T0);   // давление при V = 1 л
    var yStep = niceStep(pTop / 4);
    var yMax = yStep * Math.ceil(pTop / yStep);

    var padL = 54, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    var vMin = 1, vMax = 10;
    function xOf(v) { return padL + ((v - vMin) / (vMax - vMin)) * plotW; }
    function yOf(p) { return padT + plotH - (p / yMax) * plotH; }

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

    for (i = 0; i <= 4; i++) {
      val = 1 + i * 2;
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
    ctx.fillText('объём V, л', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('p, кПа', padL + plotW, 2);

    // Гипербола p ~ 1 / V при выбранной температуре
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (i = 0; i <= 60; i++) {
      val = vMin + ((vMax - vMin) * i) / 60;
      var px0 = xOf(val);
      var py0 = yOf(P0 * (V0 / val) * (tempK() / T0));
      if (i === 0) ctx.moveTo(px0, py0);
      else ctx.lineTo(px0, py0);
    }
    ctx.stroke();

    var px = xOf(state.vol);
    var py = yOf(pNow);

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

    var label = 'V = ' + fmt(state.vol, 1) + ' л, p = ' + fmt(pNow, 1) + ' кПа';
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
    ctx.fillText('p = ' + fmt(pTop, 0) + ' / V при T = ' + fmt(tempK(), 0) + ' К', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var volumeRange = $('volumeRange');
    if (volumeRange) {
      volumeRange.addEventListener('input', function () {
        state.vol = Number(volumeRange.value);
        updateReadouts();
      });
    }

    var tempRange = $('tempRange');
    if (tempRange) {
      tempRange.addEventListener('input', function () {
        state.temp = Number(tempRange.value);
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
    graph.canvas = $('graphGas');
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
