/* Биология 7 — Ткани растений: виды тканей, строение из клеток и деление меристемы. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var TISSUES = {
    meristem: { name: 'Образовательная', func: 'деление и рост', color: 0x9fd36a },
    cover: { name: 'Покровная', func: 'защита от повреждений', color: 0x7fb7d8 },
    main: { name: 'Основная', func: 'фотосинтез и запас', color: 0x6fbf5f },
    conduct: { name: 'Проводящая', func: 'проведение воды и веществ', color: 0xe0b25a },
    mech: { name: 'Механическая', func: 'прочность и опора', color: 0xb08ad0 }
  };

  var state = { tissue: 'meristem', layers: 3, cells: 8, running: true, t: 0 };
  var lab = null, group = null, meshCells = [], parts = { label: {}, ready: false };
  var graph = null, phase = 0;

  function cur() { return TISSUES[state.tissue]; }
  function total() { return state.layers * state.cells; }
  // Кратность увеличения числа клеток за t суток при делении каждые 2 суток.
  function fold(t) { return Math.pow(2, t / 2); }

  function update() {
    if ($('rLayersOut')) $('rLayersOut').textContent = fmt(state.layers, 0);
    if ($('rCellsOut')) $('rCellsOut').textContent = fmt(state.cells, 0);
    if ($('lvTissue')) $('lvTissue').textContent = cur().name;
    if ($('lvFunc')) $('lvFunc').textContent = cur().func;
    if ($('lvCells')) $('lvCells').textContent = fmt(total(), 0);
    if ($('lvDivide')) $('lvDivide').textContent = '×' + fmt(fold(8), 0) + ' = ' + fmt(total() * fold(8), 0);
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 0, xMax: 8, xStep: 2, yMin: 0, yMax: 20, xLabel: 'сутки', yLabel: 'N / N₀' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 0, 8, function (t) { return fold(t); }, c.accent, 2.6);
    B.point(ctx, g, g.xOf(8), g.yOf(fold(8)), '8 сут → ×' + fmt(fold(8), 0), c.accent);
    B.formula(ctx, g, 'N = N₀ · 2^(t/2)', c.strong);
  }

  function clearModel() { if (group) { lab.remove(group); group = null; meshCells = []; } }

  function rebuild() {
    if (!lab) return;
    clearModel();
    group = new lab.THREE.Group();
    lab.scene.add(group);
    var color = cur().color;
    var step = 0.55;
    var y0 = 0.3;
    for (var j = 0; j < state.layers; j++) {
      for (var i = 0; i < state.cells; i++) {
        var m = lab.addSphere({
          radius: 0.24, color: color,
          x: (i - (state.cells - 1) / 2) * step,
          y: y0 + j * step, z: 0,
          parent: group, opacity: 0.95, roughness: 0.5
        });
        m.userData = { phase: (i + j) * 0.4 };
        meshCells.push(m);
      }
    }
    // Подпись ткани над слоем
    group.position.y = (state.layers - 1) * step / 2 - 0.2;
    updateScene();
  }

  function updateLabel() {
    if (!lab || !parts.ready) return;
    B.setLabel(lab, parts.label, cur().name + ' ткань', 0, 2.1, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    phase += dt;
    for (var i = 0; i < meshCells.length; i++) {
      var m = meshCells[i], s = 1 + 0.06 * Math.sin(phase * 2 + m.userData.phase);
      m.scale.setScalar(s);
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.45, phi: 1.1, target: [0, 0.6, 0] });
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
    B.chosen('rTissue', function (v) { state.tissue = v; rebuild(); update(); });
    B.range('rLayers', function (v) { state.layers = v; rebuild(); update(); });
    B.range('rCells', function (v) { state.cells = v; rebuild(); update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
