/* Биология 7 — Побег и стебель: узлы, междоузлия, листья и рост стебля. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var state = { type: 'herb', height: 60, nodes: 7, running: true, t: 0 };
  var lab = null, group = null, sway = [];
  var parts = { label: {}, ready: false }, graph = null, phase = 0;

  function stemRadius() { return state.type === 'woody' ? 0.14 : 0.08; }
  // S-образная (логистическая) кривая роста стебля за t суток.
  function growth(t) { return state.height / (1 + Math.exp(-0.32 * (t - 15))); }
  function avgSpeed() { return state.height / 30; }

  function update() {
    if ($('rHeightOut')) $('rHeightOut').textContent = fmt(state.height, 0) + ' см';
    if ($('rNodesOut')) $('rNodesOut').textContent = fmt(state.nodes, 0);
    if ($('lvType')) $('lvType').textContent = state.type === 'woody' ? 'Деревянистый' : 'Травянистый';
    if ($('lvNodes')) $('lvNodes').textContent = fmt(state.nodes, 0);
    if ($('lvLeaves')) $('lvLeaves').textContent = fmt(state.nodes, 0);
    if ($('lvSpeed')) $('lvSpeed').textContent = fmt(avgSpeed(), 1) + ' см/сут';
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 0, xMax: 30, xStep: 5, yMin: 0, yMax: state.height, xLabel: 'сутки', yLabel: 'высота, см' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 0, 30, growth, c.accent, 2.6);
    B.seg(ctx, g, 0, state.height, 30, state.height, c.line, 1.4);
    B.point(ctx, g, g.xOf(30), g.yOf(growth(30)), fmt(growth(30), 0) + ' см', c.accent);
    B.formula(ctx, g, 'Рост стебля во времени', c.strong);
  }

  function clearModel() { if (group) { lab.remove(group); group = null; sway = []; } }

  function rebuild() {
    if (!lab) return;
    clearModel();
    group = new lab.THREE.Group();
    lab.scene.add(group);
    var hVis = 1.0 + state.height / 200 * 4.0;
    var stemColor = state.type === 'woody' ? 0x8b6b45 : 0x5aa64a;
    lab.addCylinder({ radius: stemRadius(), height: hVis, color: stemColor, y: hVis / 2, z: 0, parent: group, roughness: 0.8 });

    var leafColor = 0x63b552;
    for (var j = 0; j < state.nodes; j++) {
      var y = 0.25 * hVis + (state.nodes > 1 ? j / (state.nodes - 1) : 0) * 0.7 * hVis;
      lab.addTorus({ radius: stemRadius() + 0.03, tube: 0.02, color: stemColor, x: 0, y: y, z: 0, rx: Math.PI / 2, parent: group, opacity: 0.95 });
      var side = j % 2 === 0 ? 1 : -1;
      var leaf = lab.addSphere({ radius: 0.34, color: leafColor, x: side * 0.5, y: y, z: 0, parent: group, opacity: 0.95, roughness: 0.6 });
      leaf.scale.set(0.55, 1.6, 0.12);
      leaf.rotation.z = side * 0.9;
      sway.push(leaf);
    }
    // Верхушечная почка
    var bud = lab.addCone({ radius: 0.09, height: 0.3, color: 0x8fd07a, x: 0, y: hVis + 0.15, z: 0, parent: group });
    sway.push(bud);
    updateScene();
  }

  function updateLabel() {
    if (!lab || !parts.ready) return;
    B.setLabel(lab, parts.label, state.type === 'woody' ? 'Деревянистый стебель' : 'Травянистый стебель', 0, 5.4, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    phase += dt;
    for (var i = 0; i < sway.length; i++) {
      sway[i].rotation.x = 0.08 * Math.sin(phase * 1.6 + i * 0.7);
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.1, target: [0, 2.2, 0] });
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
    B.chosen('rType', function (v) { state.type = v; rebuild(); update(); });
    B.range('rHeight', function (v) { state.height = v; rebuild(); update(); });
    B.range('rNodes', function (v) { state.nodes = v; rebuild(); update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
