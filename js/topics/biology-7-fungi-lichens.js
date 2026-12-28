/* Биология 7 — Грибы и лишайники: строение, рост мицелия и условия жизни. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var ORG = {
    white: { name: 'Шляпочный гриб (белый)', opt: 22, sigma: 7, maxGrowth: 8, humNeed: 60, stem: 0xefe6cf, cap: 0xd9c8a0, kind: 'mushroom' },
    mucor: { name: 'Плесень мукор', opt: 26, sigma: 8, maxGrowth: 14, humNeed: 65, stem: 0x9fb6c8, cap: 0xc7d8e6, kind: 'mold' },
    yeast: { name: 'Дрожжи', opt: 30, sigma: 9, maxGrowth: 20, humNeed: 70, stem: 0xe7d9b3, cap: 0xe7d9b3, kind: 'yeast' },
    lichen: { name: 'Лишайник', opt: 15, sigma: 10, maxGrowth: 1.5, humNeed: 50, stem: 0x6f8f56, cap: 0x86a86a, kind: 'lichen' }
  };

  var state = { species: 'white', temp: 22, hum: 70, running: true, t: 0, grow: 0.22, hold: 0 };
  var lab = null, group = null, parts = { label: {}, ready: false };
  var graph = null;

  function cur() { return ORG[state.species]; }

  // Температурная кривая роста: колокол с оптимумом конкретного организма.
  function growthAt(T) { return B.bell(T, cur().opt, cur().sigma); }

  // Влажность ниже порога резко тормозит рост, выше порога — не ограничивает.
  function humFactor(H) {
    var need = cur().humNeed;
    if (H <= need) return B.clamp((H - 20) / (need - 20), 0, 1);
    return 1;
  }

  function rate() { return growthAt(state.temp) * humFactor(state.hum); }
  function dayGrowth() { return cur().maxGrowth * rate(); }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('rHumOut')) $('rHumOut').textContent = fmt(state.hum, 0) + ' %';
    if ($('lvOrg')) $('lvOrg').textContent = cur().name;
    if ($('lvOpt')) $('lvOpt').textContent = fmt(cur().opt, 0) + ' °C';
    if ($('lvRate')) $('lvRate').textContent = fmt(rate() * 100, 0) + ' %';
    if ($('lvGrowth')) {
      $('lvGrowth').textContent = rate() < 0.03 ? 'рост почти остановлен' : fmt(dayGrowth(), 1) + ' мм/сут';
    }
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 5, xMax: 35, xStep: 5, yMin: 0, yMax: 100, xLabel: 't, °C', yLabel: '%' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 5, 35, function (T) { return growthAt(T) * 100; }, c.accent, 2.6);
    var yv = growthAt(state.temp) * 100;
    B.point(ctx, g, g.xOf(state.temp), g.yOf(yv), fmt(state.temp, 0) + ' °C: ' + fmt(yv, 0) + '%', c.accent);
    B.formula(ctx, g, 'Оптимум температуры: ' + fmt(cur().opt, 0) + ' °C', c.strong);
  }

  function buildMushroom(o) {
    lab.addCylinder({ radius: 0.13, height: 0.9, color: o.stem, x: 0, y: 0.45, z: 0, parent: group, roughness: 0.85 });
    var cap = lab.addSphere({ radius: 0.5, color: o.cap, x: 0, y: 1.02, z: 0, parent: group, roughness: 0.7 });
    cap.scale.set(1, 0.6, 1);
    lab.addTorus({ radius: 0.2, tube: 0.05, color: o.stem, x: 0, y: 0.72, z: 0, rx: Math.PI / 2, parent: group, opacity: 0.9 });
  }

  function buildMold(o) {
    for (var i = 0; i < 3; i++) {
      var a = i * (Math.PI * 2 / 3) + 0.4;
      var x = Math.cos(a) * 0.22, z = Math.sin(a) * 0.22;
      lab.addCylinder({ radius: 0.035, height: 1.0, color: o.stem, x: x, y: 0.5, z: z, parent: group, roughness: 0.8 });
      lab.addSphere({ radius: 0.17, color: o.cap, x: x, y: 1.05, z: z, parent: group, roughness: 0.6 });
    }
  }

  function buildYeast(o) {
    var pts = [[0, 0.28, 0, 0.22], [0.3, 0.2, 0.1, 0.14], [-0.25, 0.35, -0.15, 0.16], [0.1, 0.5, -0.2, 0.12], [-0.15, 0.16, 0.28, 0.13]];
    for (var i = 0; i < pts.length; i++) {
      var s = lab.addSphere({ radius: pts[i][3], color: o.cap, x: pts[i][0], y: pts[i][1], z: pts[i][2], parent: group, roughness: 0.5 });
      s.scale.set(1.25, 0.85, 1.25);
    }
  }

  function buildLichen(o) {
    for (var i = 0; i < 10; i++) {
      var a = i * 2.399963;
      var r = 0.15 + 0.5 * Math.sqrt(i / 10);
      var s = lab.addSphere({
        radius: 0.12 + (i % 3) * 0.02,
        color: i % 3 === 0 ? o.stem : o.cap,
        x: Math.cos(a) * r, y: 0.12, z: Math.sin(a) * r,
        parent: group, roughness: 0.9
      });
      s.scale.set(1, 0.4, 1);
    }
  }

  // Тонкие нити грибницы, расходящиеся от центра по субстрату.
  function addHyphae(count) {
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 + 0.2;
      var len = 0.6 + (i % 3) * 0.25;
      var dx = -Math.cos(a), dz = Math.sin(a);
      lab.addCylinder({
        radius: 0.028, height: len, color: 0xd7cfbf,
        x: dx * len / 2, y: 0.05, z: dz * len / 2, parent: group,
        rz: Math.PI / 2, ry: a, opacity: 0.9, roughness: 0.95
      });
    }
  }

  function clearModel() {
    if (group) { lab.remove(group); group = null; }
  }

  function buildOrganism() {
    var o = cur();
    group = new lab.THREE.Group();
    lab.scene.add(group);
    if (o.kind === 'yeast') buildYeast(o);
    else if (o.kind === 'lichen') buildLichen(o);
    else if (o.kind === 'mold') buildMold(o);
    else buildMushroom(o);
    addHyphae(8);
  }

  function rebuild() {
    if (!lab) return;
    clearModel();
    state.grow = 0.22;
    state.hold = 0;
    buildOrganism();
    group.scale.setScalar(state.grow);
    updateScene();
  }

  function updateLabel() {
    if (!lab || !parts.ready || !group) return;
    var txt = cur().name + ' · ' + fmt(rate() * 100, 0) + '%';
    B.setLabel(lab, parts.label, txt, 0, 1.9, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    if (!group) return;
    var r = Math.max(rate(), 0.02);
    if (state.grow < 1) {
      state.grow = B.clamp(state.grow + dt * r * 0.35, 0.22, 1);
    } else {
      state.hold += dt;
      if (state.hold > 1.6) { state.grow = 0.22; state.hold = 0; }
    }
    group.scale.setScalar(state.grow);
    group.rotation.y += dt * 0.12;
    updateLabel();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 6, theta: 0.6, phi: 1.05, target: [0, 0.6, 0] });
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
    B.chosen('rSpecies', function (v) { state.species = v; rebuild(); update(); });
    B.range('rTemp', function (v) { state.temp = v; update(); });
    B.range('rHum', function (v) { state.hum = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
