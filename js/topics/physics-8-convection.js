/* Физика 8 — §4 Конвекция. Нагрев снизу, потоки жидкости. График T(t). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var T0 = 20;
  var MED = {
    water: { name: 'Вода', rho: 1000, beta: 0.00021, tau: 20 },
    air: { name: 'Воздух', rho: 1.29, beta: 0.0034, tau: 8 },
    oil: { name: 'Масло', rho: 900, beta: 0.0007, tau: 40 }
  };
  var state = { med: 'water', Th: 80, t: 40, running: true };
  var lab = null, parts = { flow: [], label: {} };
  var graph = null;

  function med() { return MED[state.med] || MED.water; }
  function tempTop(t) {
    return T0 + (state.Th - T0) * (1 - Math.exp(-t / med().tau));
  }
  function rhoHot() { return med().rho * (1 - med().beta * (state.Th - T0)); }

  function update() {
    var o = P8.$('tempOut'); if (o) o.textContent = P8.fmt(state.Th, 0) + ' °C';
    o = P8.$('timeOut'); if (o) o.textContent = P8.fmt(state.t, 0) + ' с';
    var T = tempTop(state.t), r = rhoHot(), dr = med().rho - r;
    P8.$('f1').textContent = 'T = ' + T0 + ' + (' + P8.fmt(state.Th, 0) + ' − ' + T0 + ') · (1 − e^(−' +
      P8.fmt(state.t, 0) + '/' + med().tau + ')) = ' + P8.fmt(T, 1) + ' °C';
    P8.$('f2').textContent = 'ρ = ' + P8.fmt(med().rho, 2) + ' · (1 − ' + med().beta + ' · ' +
      P8.fmt(state.Th - T0, 0) + ') = ' + P8.fmt(r, 3) + ' кг/м³';
    P8.$('f3').textContent = 'Δρ = ' + P8.fmt(med().rho, 2) + ' − ' + P8.fmt(r, 3) + ' = ' + P8.fmt(dr, 3) + ' кг/м³';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.02, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;

    lab.addBox({ width: 2.6, height: 0.12, depth: 2.6, color: 0x475569, x: 0, y: 0.06, z: 0, metalness: 0.3 });
    parts.heater = lab.addBox({
      width: 1.8, height: 0.12, depth: 1.8, color: 0xf97316, emissive: 0x7c2d12,
      x: 0, y: 0.3, z: 0, roughness: 0.5
    });
    // Стенки сосуда
    parts.wall = lab.addCylinder({
      radius: 1.25, height: 2.2, color: 0xbfdbfe, opacity: 0.14, transparent: true,
      x: 0, y: 1.5, z: 0, roughness: 0.2, depthWrite: false
    });
    // Жидкость
    parts.liquid = lab.addCylinder({
      radius: 1.15, height: 1.9, color: 0x38bdf8, opacity: 0.25, transparent: true,
      x: 0, y: 1.45, z: 0, roughness: 0.3, depthWrite: false
    });
    // Частицы конвекционного потока
    var n = 14, i;
    for (i = 0; i < n; i++) {
      var p = lab.addSphere({ radius: 0.1, color: 0xef4444, emissive: 0x7f1d1d, x: 0, y: 1, z: 0, roughness: 0.4 });
      parts.flow.push({ mesh: p, phase: i / n, dir: 1, r: 0.45 + (i % 3) * 0.22 });
    }
    lab.addLabel('Нагреватель', { x: 0, y: 0.02, z: 1.5, height: 0.24 });
    parts.t = 0;
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    // Петля: вверх по центру, вниз у стенок
    var speed = 0.2 + (state.Th - 40) / 300 + (state.med === 'air' ? 0.12 : 0);
    for (var i = 0; i < parts.flow.length; i++) {
      var f = parts.flow[i];
      var u = ((parts.t * speed + f.phase) % 1 + 1) % 1;
      var y, x;
      if (u < 0.45) { // подъём по центру
        var k = u / 0.45;
        y = 0.6 + k * 1.75;
        x = Math.sin(k * Math.PI) * f.r * 0.5;
      } else { // спуск у стенок
        var k2 = (u - 0.45) / 0.55;
        y = 2.35 - k2 * 1.75;
        var side = (f.phase * 100 % 2 < 1) ? 1 : -1;
        x = side * (0.35 + f.r) * (0.4 + 0.6 * Math.sin(k2 * Math.PI));
      }
      var z = Math.sin(f.phase * 40 + parts.t * 0.7) * 0.25;
      f.mesh.position.set(x, y, z);
      // Цвет: внизу горячо, вверху холоднее
      var hot = 1 - (y - 0.6) / 1.75;
      f.mesh.material.color.setRGB(0.2 + 0.75 * hot, 0.35 + 0.35 * hot, 0.95 - 0.6 * hot);
      if (f.mesh.material.emissive) f.mesh.material.emissive.setRGB(hot * 0.4, 0.08, 0);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var m = med();
    var T = tempTop(state.t);
    // Цвет жидкости зависит от температуры
    var k = Math.min(1, Math.max(0, (T - T0) / 80));
    parts.liquid.material.color.setRGB(0.22 + 0.6 * k, 0.5 - 0.2 * k, 0.97 - 0.8 * k);
    parts.heater.material.emissiveIntensity = 0.5 + 0.5 * (state.Th - 40) / 60;
    P8.setLabel(lab, parts.label,
      m.name + ': T верха = ' + P8.fmt(T, 1) + ' °C, Δρ = ' + P8.fmt(m.rho - rhoHot(), 2) + ' кг/м³',
      0, 2.9, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 120, xStep: 30, yMin: T0, yMax: 110, yStep: 20,
      xLabel: 'время t, с', yLabel: 'T, °C', colors: c
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 120, tempTop, c, 80);
    P8.point(ctx, g, g.xOf(state.t), g.yOf(tempTop(state.t)),
      't = ' + P8.fmt(state.t, 0) + ' с, T = ' + P8.fmt(tempTop(state.t), 1) + ' °C', c);
    P8.formula(ctx, g, 'T(t) = T₀ + (Tн − T₀)·(1 − e^(−t/τ)),  τ = ' + med().tau + ' с', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('mediumSelect', function (v) { state.med = v; update(); });
    P8.range('tempRange', function (v) { state.Th = v; update(); });
    P8.range('timeRange', function (v) { state.t = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
