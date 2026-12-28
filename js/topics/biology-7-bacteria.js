/* Биология 7 — Бактерии: строение и жизнедеятельность. Деление надвое и рост колонии. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;
  var state = { shape: 'bacilli', temp: 37, nutr: 70, running: true, t: 0, spawnT: 0, cells: [], maxCells: 8 };
  var lab = null, parts = { label: {}, ready: false };
  var graph = null;

  // Рост возможен в диапазоне температур с оптимумом около 37 °C.
  function growthAt(T) {
    var g = B.bell(T, 37, 6);
    if (T > 45) g *= Math.max(0, (50 - T) / 5);
    if (T < 5) g *= Math.max(0, (T - 2) / 3);
    return B.clamp(g, 0, 1);
  }

  function rate() { return growthAt(state.temp) * Math.sqrt(state.nutr / 100); }

  // Время генерации: 20 мин при оптимальных условиях, больше — при неблагоприятных.
  function genTime() { return 20 / Math.max(rate(), 0.05); }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('rNutrOut')) $('rNutrOut').textContent = fmt(state.nutr, 0) + ' %';
    if ($('lvOpt')) $('lvOpt').textContent = '37 °C';
    if ($('lvRate')) $('lvRate').textContent = fmt(rate() * 100, 0) + ' %';

    var gen = genTime();
    if ($('lvGen')) $('lvGen').textContent = rate() < 0.03 ? 'рост停止' : fmt(gen, 0) + ' мин';
    if ($('lvCells')) {
      if (rate() < 0.03) { $('lvCells').textContent = '1'; }
      else {
        var n = 60 / gen;
        var N = Math.pow(2, n);
        $('lvCells').textContent = N < 1e6 ? fmt(N, 0) : N.toExponential(1).replace('.', ',') + ' (≈2^' + fmt(n, 1) + ')';
      }
    }
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 5, xMax: 50, xStep: 5, yMin: 0, yMax: 100, xLabel: 't, °C', yLabel: '%' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 5, 50, function (T) { return growthAt(T) * 100; }, c.accent, 2.6);
    var yv = growthAt(state.temp) * 100;
    B.point(ctx, g, g.xOf(state.temp), g.yOf(yv), fmt(state.temp, 0) + ' °C: ' + fmt(yv, 0) + '%', c.accent);
    B.formula(ctx, g, 'Оптимум роста 37 °C', c.strong);
  }

  function addCell(x, y, z) {
    var mesh;
    if (state.shape === 'cocci') {
      mesh = lab.addSphere({ radius: 0.26, color: 0x22c55e, x: x, y: y, z: z, opacity: 0.92 });
    } else if (state.shape === 'spirilla') {
      mesh = lab.addTorus({ radius: 0.2, tube: 0.06, color: 0x22c55e, x: x, y: y, z: z, opacity: 0.95, rx: Math.PI / 2 });
    } else {
      mesh = lab.addCylinder({ radius: 0.15, height: 0.56, color: 0x22c55e, x: x, y: y, z: z, opacity: 0.95, rz: Math.PI / 2 });
    }
    mesh.userData = { vx: (Math.random() - 0.5) * 0.5, vz: (Math.random() - 0.5) * 0.5, spin: (Math.random() - 0.5) * 2 };
    state.cells.push(mesh);
    return mesh;
  }

  function clearCells() {
    for (var i = 0; i < state.cells.length; i++) lab.remove(state.cells[i]);
    state.cells = [];
  }

  function rebuild() {
    if (!lab) return;
    clearCells();
    addCell(0, 0.4, 0);
    updateScene();
  }

  function updateLabel() {
    if (!lab || !parts.ready) return;
    B.setLabel(lab, parts.label, 'Клеток: ' + state.cells.length, 0, 2.0, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    // Деление ускоряется при благоприятных условиях (выше скорость роста).
    state.spawnT += dt * Math.max(rate(), 0.08);
    if (state.spawnT >= 2.6) {
      state.spawnT = 0;
      if (state.cells.length < state.maxCells) {
        var p = state.cells[Math.floor(Math.random() * state.cells.length)];
        addCell(
          B.clamp(p.position.x + (Math.random() - 0.5) * 0.9, -1.7, 1.7),
          B.clamp(p.position.y + (Math.random() - 0.5) * 0.6, 0.18, 1.3),
          B.clamp(p.position.z + (Math.random() - 0.5) * 0.9, -1.7, 1.7)
        );
      } else {
        clearCells();
        addCell(0, 0.4, 0);
      }
      updateLabel();
    }
    for (var i = 0; i < state.cells.length; i++) {
      var m = state.cells[i], u = m.userData;
      m.position.x += u.vx * dt * 0.6;
      m.position.z += u.vz * dt * 0.6;
      if (m.position.x < -1.8 || m.position.x > 1.8) u.vx *= -1;
      if (m.position.z < -1.8 || m.position.z > 1.8) u.vz *= -1;
      if (state.shape === 'spirilla') m.rotation.z += u.spin * dt * 3;
      else m.rotation.y += u.spin * dt * 1.6;
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 0.6, 0] });
    if (!lab) return;
    parts.ready = true;
    rebuild();
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.t += dt;
      animate(dt);
      B.animTime(state.t, 'animTime');
    });
    updateScene();
  }

  B.init(function () {
    graph = B.makeGraph('graph1', drawGraph);
    B.chosen('rShape', function (v) { state.shape = v; rebuild(); update(); });
    B.range('rTemp', function (v) { state.temp = v; update(); });
    B.range('rNutr', function (v) { state.nutr = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
