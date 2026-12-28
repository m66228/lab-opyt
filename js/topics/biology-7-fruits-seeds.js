/* Биология 7 — Плоды и семена: типы плодов, строение семени и условия прорастания. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var FRUIT = {
    dry: { name: 'Сухой плод (коробочка)' },
    succulent: { name: 'Сочный плод (ягода)' },
    bean: { name: 'Семя фасоли' },
    wheat: { name: 'Семя пшеницы' }
  };

  var state = { fruit: 'dry', temp: 22, water: 60, running: true, t: 0 };
  var lab = null, group = null, parts = { label: {}, ready: false };
  var graph = null;

  function cur() { return FRUIT[state.fruit]; }

  // Доля всхожести от максимума: колокол по температуре и порог по влаге.
  function germRate() { return B.bell(state.temp, 22, 7) * B.clamp(state.water / 60, 0, 1); }
  function germPercent() { return germRate() * 100; }
  function dryDays() { return Math.round(5 + 10 * (1 - germRate())) + 1; }
  function seedCount() { return Math.round(200 * germRate()); }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('rWaterOut')) $('rWaterOut').textContent = fmt(state.water, 0) + ' %';
    if ($('lvFruit')) $('lvFruit').textContent = cur().name;
    if ($('lvGerm')) $('lvGerm').textContent = fmt(germPercent(), 0) + ' %';
    if ($('lvDays')) $('lvDays').textContent = germRate() < 0.03 ? 'не прорастут' : fmt(dryDays(), 0) + ' дн.';
    if ($('lvCount')) $('lvCount').textContent = fmt(seedCount(), 0) + ' из 200';
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 5, xMax: 40, xStep: 5, yMin: 0, yMax: 100, xLabel: 't, °C', yLabel: '%' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 5, 40, function (T) { return B.bell(T, 22, 7) * 100; }, c.accent, 2.6);
    var yv = B.bell(state.temp, 22, 7) * 100;
    B.point(ctx, g, g.xOf(state.temp), g.yOf(yv), fmt(state.temp, 0) + ' °C: ' + fmt(yv, 0) + '%', c.accent);
    B.formula(ctx, g, 'Оптимум прорастания 22 °C', c.strong);
  }

  // Семя фасоли: две крупные семядоли, зародыш и полупрозрачная кожура.
  function buildBean() {
    var coat = lab.addSphere({ radius: 0.52, color: 0xbb9a72, x: 0, y: 0.55, z: 0, parent: group, roughness: 0.85, opacity: 0.4, transparent: true });
    coat.scale.set(0.78, 0.55, 0.55);
    lab.addSphere({ radius: 0.4, color: 0xf5ecd8, x: 0, y: 0.55, z: 0.17, parent: group, roughness: 0.55 }).scale.set(0.66, 0.55, 0.32);
    lab.addSphere({ radius: 0.4, color: 0xece0c8, x: 0, y: 0.55, z: -0.17, parent: group, roughness: 0.55 }).scale.set(0.66, 0.55, 0.32);
    lab.addCylinder({ radius: 0.045, height: 0.5, color: 0x8bc34a, x: 0, y: 0.95, z: 0, parent: group, rz: Math.PI / 2, roughness: 0.6 });
  }

  // Семя пшеницы: зерно-овал с одной семядолей.
  function buildWheat() {
    var grain = lab.addSphere({ radius: 0.42, color: 0xe0b667, x: 0, y: 0.62, z: 0, parent: group, roughness: 0.75 });
    grain.scale.set(0.7, 1.25, 0.55);
    lab.addSphere({ radius: 0.26, color: 0xf6eccf, x: 0, y: 0.62, z: 0.08, parent: group, roughness: 0.6 }).scale.set(0.5, 1.05, 0.34);
    lab.addBox({ width: 0.05, height: 0.85, depth: 0.05, color: 0x9c7a3c, x: 0, y: 0.62, z: -0.06, parent: group, roughness: 0.9 });
  }

  // Сухой плод: коробочка со швом.
  function buildDry() {
    lab.addBox({ width: 0.9, height: 0.95, depth: 0.72, color: 0xb07a4f, x: 0, y: 0.6, z: 0, parent: group, roughness: 0.85 });
    lab.addBox({ width: 0.96, height: 0.1, depth: 0.78, color: 0x8a5a38, x: 0, y: 1.12, z: 0, parent: group, roughness: 0.85 });
    lab.addBox({ width: 0.06, height: 0.95, depth: 0.78, color: 0x8a5a38, x: 0, y: 0.6, z: 0, parent: group, roughness: 0.85 });
  }

  // Сочный плод: ягода с плодоножкой.
  function buildSucculent() {
    lab.addSphere({ radius: 0.62, color: 0xc0392b, x: 0, y: 0.65, z: 0, parent: group, roughness: 0.4 });
    lab.addSphere({ radius: 0.16, color: 0x3f7a34, x: 0, y: 1.28, z: 0, parent: group, roughness: 0.7 }).scale.set(1.4, 0.4, 1);
    lab.addCylinder({ radius: 0.04, height: 0.28, color: 0x5d4037, x: 0, y: 1.45, z: 0, parent: group, roughness: 0.85 });
  }

  function buildModel() {
    group = new lab.THREE.Group();
    lab.scene.add(group);
    if (state.fruit === 'bean') buildBean();
    else if (state.fruit === 'wheat') buildWheat();
    else if (state.fruit === 'succulent') buildSucculent();
    else buildDry();
  }

  function rebuild() {
    if (!lab) return;
    if (group) { lab.remove(group); group = null; }
    buildModel();
    updateScene();
  }

  function updateLabel() {
    if (!lab || !parts.ready || !group) return;
    var txt = cur().name + ' · всхожесть ' + fmt(germPercent(), 0) + '%';
    B.setLabel(lab, parts.label, txt, 0, 2.0, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    if (!group) return;
    group.rotation.y += dt * 0.35;
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 4.5, theta: 0.5, phi: 1.05, target: [0, 0.7, 0] });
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
    B.chosen('rFruit', function (v) { state.fruit = v; rebuild(); update(); });
    B.range('rTemp', function (v) { state.temp = v; update(); });
    B.range('rWater', function (v) { state.water = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
