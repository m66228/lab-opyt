/* Биология 7 — Цветок: строение цветка и опыление. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var PARTS = {
    sepal: { name: 'Чашечка', func: 'защищает бутон' },
    petal: { name: 'Венчик', func: 'привлекает насекомых' },
    stamen: { name: 'Тычинки', func: 'созревает пыльца' },
    pistil: { name: 'Пестик', func: 'ловит пыльцу и образует плод' }
  };

  var state = { part: 'petal', petals: 5, bees: 12, running: true, t: 0 };
  var lab = null, group = null, meshes = {}, bees = [];
  var parts = { label: {}, ready: false }, graph = null, phase = 0;

  function cur() { return PARTS[state.part]; }
  function stamenCount() { return state.petals * 2; }
  // Вероятность опыления растёт с числом насекомых и выходит на плато.
  function pollin() { return 100 * (1 - Math.exp(-state.bees / 12)); }

  function update() {
    if ($('rPetalsOut')) $('rPetalsOut').textContent = fmt(state.petals, 0);
    if ($('rBeesOut')) $('rBeesOut').textContent = fmt(state.bees, 0);
    if ($('lvPart')) $('lvPart').textContent = cur().name;
    if ($('lvPetals')) $('lvPetals').textContent = fmt(state.petals, 0);
    if ($('lvStamens')) $('lvStamens').textContent = fmt(stamenCount(), 0);
    if ($('lvPollin')) $('lvPollin').textContent = fmt(pollin(), 0) + ' %';
    applyHighlight();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 0, xMax: 40, xStep: 5, yMin: 0, yMax: 100, xLabel: 'насекомых-опылителей', yLabel: 'опыление, %' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 0, 40, function (N) { return 100 * (1 - Math.exp(-N / 12)); }, c.accent, 2.6);
    B.point(ctx, g, g.xOf(state.bees), g.yOf(pollin()), fmt(state.bees, 0) + ' → ' + fmt(pollin(), 0) + '%', c.accent);
    B.formula(ctx, g, 'Больше опылителей — выше вероятность опыления', c.strong);
  }

  function addStamens(n) {
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var r = 0.26;
      var fil = lab.addCylinder({ radius: 0.012, height: 0.55, color: 0xfdd835, x: Math.cos(a) * r, y: 0.62, z: Math.sin(a) * r, parent: group, rx: 0.25 * Math.cos(a), rz: -0.25 * Math.sin(a) });
      meshes.stamen.push(fil);
      var anther = lab.addSphere({ radius: 0.045, color: 0xfbc02d, x: Math.cos(a) * (r + 0.07), y: 0.9, z: Math.sin(a) * (r + 0.07), parent: group });
      meshes.stamen.push(anther);
    }
  }

  function buildModel() {
    meshes = { sepal: [], petal: [], stamen: [], pistil: [] };
    bees = [];
    group = new lab.THREE.Group();
    lab.scene.add(group);

    // Цветоложе.
    lab.addSphere({ radius: 0.16, color: 0x6d9e3a, x: 0, y: 0.2, z: 0, parent: group, roughness: 0.8 });

    // Чашелистики.
    var i, a;
    for (i = 0; i < 5; i++) {
      a = (i / 5) * Math.PI * 2;
      var sep = lab.addSphere({ radius: 0.22, color: 0x558b2f, x: Math.cos(a) * 0.24, y: 0.24, z: Math.sin(a) * 0.24, parent: group, opacity: 0.95 });
      sep.scale.set(0.5, 0.16, 1.1);
      sep.rotation.y = -a;
      meshes.sepal.push(sep);
    }

    // Лепестки венчика.
    for (i = 0; i < state.petals; i++) {
      a = (i / state.petals) * Math.PI * 2;
      var pet = lab.addSphere({ radius: 0.3, color: 0xe35d8a, x: Math.cos(a) * 0.34, y: 0.42, z: Math.sin(a) * 0.34, parent: group, opacity: 0.9 });
      pet.scale.set(0.55, 0.18, 1.15);
      pet.rotation.y = -a;
      pet.rotation.z = -0.18;
      meshes.petal.push(pet);
    }

    addStamens(stamenCount());

    // Пестик — центральный столбик с рыльцем.
    var style = lab.addCylinder({ radius: 0.02, height: 0.5, color: 0x7e57c2, x: 0, y: 0.6, z: 0, parent: group });
    var stigma = lab.addSphere({ radius: 0.06, color: 0x9575cd, x: 0, y: 0.86, z: 0, parent: group });
    meshes.pistil.push(style, stigma);

    // Насекомые-опылители.
    for (i = 0; i < 40; i++) {
      var bee = lab.addSphere({ radius: 0.045, color: i < state.bees ? 0x3f3f46 : 0xcfcfcf, opacity: i < state.bees ? 0.95 : 0.0, x: 0, y: 0, z: 0, parent: group });
      bee.userData = { off: i / 40, r: 1.4 + (i % 5) * 0.18, h: 0.5 + (i % 7) * 0.12 };
      bees.push(bee);
    }
  }

  function clearModel() {
    if (group) { lab.remove(group); group = null; }
    bees = [];
  }

  function rebuild() {
    if (!lab) return;
    clearModel();
    buildModel();
    applyHighlight();
    updateScene();
  }

  function applyHighlight() {
    if (!group) return;
    for (var key in meshes) {
      var sel = key === state.part;
      var list = meshes[key];
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m && m.material && m.material.emissive) m.material.emissive.setHex(sel ? 0x333311 : 0x000000);
      }
    }
  }

  function updateLabel() {
    if (!lab || !parts.ready) return;
    B.setLabel(lab, parts.label, cur().name, 0, 1.35, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    phase += dt;
    for (var i = 0; i < bees.length; i++) {
      var b = bees[i];
      if (i >= state.bees) { b.material.opacity = 0; continue; }
      b.material.opacity = 0.95;
      var a = b.userData.off * 6.28 + phase * (0.8 + (i % 3) * 0.2);
      b.position.set(Math.cos(a) * b.userData.r, 0.7 + Math.sin(phase * 2 + i) * b.userData.h * 0.4, Math.sin(a) * b.userData.r);
    }
    if (group) group.rotation.y += dt * 0.15;
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 4.5, theta: 0.5, phi: 1.0, target: [0, 0.5, 0] });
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
    B.chosen('rPart', function (v) { state.part = v; applyHighlight(); updateScene(); update(); });
    B.range('rPetals', function (v) { state.petals = v; rebuild(); update(); });
    B.range('rBees', function (v) { state.bees = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
