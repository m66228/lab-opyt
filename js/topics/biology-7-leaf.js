/* Биология 7 — Лист: строение, устьица, фотосинтез и дыхание. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var PARTS = {
    blade: { name: 'Листовая пластинка', func: 'здесь идёт фотосинтез' },
    veins: { name: 'Жилки', func: 'проводят воду и питательные вещества' },
    stoma: { name: 'Устьице', func: 'газообмен и испарение воды' },
    cross: { name: 'Поперечный срез', func: 'кожица и мякоть листа' }
  };

  var AREA = 96; // см² — лист 12 × 8 см

  var state = { part: 'blade', light: 60, co2: 60, running: true, t: 0 };
  var lab = null, group = null, meshes = {}, bubbles = [], stoma = null;
  var parts = { label: {}, ready: false }, graph = null, phase = 0;

  function cur() { return PARTS[state.part]; }

  // Скорость фотосинтеза (% от максимума): растёт с освещённостью и CO₂, выходит на плато.
  function photo(L, C) { return 100 * (1 - Math.exp(-L / 30)) * (1 - Math.exp(-C / 30)); }
  function photoNow() { return photo(state.light, state.co2); }
  function o2PerHour() { return photoNow() / 100 * AREA * 0.02; } // мл/ч при полном свете

  function update() {
    if ($('rLightOut')) $('rLightOut').textContent = fmt(state.light, 0) + ' %';
    if ($('rCO2Out')) $('rCO2Out').textContent = fmt(state.co2, 0) + ' %';
    if ($('lvPart')) $('lvPart').textContent = cur().name;
    if ($('lvArea')) $('lvArea').textContent = fmt(AREA, 0) + ' см²';
    if ($('lvPhoto')) $('lvPhoto').textContent = fmt(photoNow(), 0) + ' %';
    if ($('lvO2')) $('lvO2').textContent = fmt(o2PerHour(), 2) + ' мл/ч';
    applyHighlight();
    if (group) group.scale.setScalar(0.85 + state.light / 100 * 0.3);
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 0, xMax: 100, xStep: 10, yMin: 0, yMax: 100, xLabel: 'освещённость, %', yLabel: 'фотосинтез, %' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 0, 100, function (L) { return photo(L, state.co2); }, c.accent, 2.6);
    B.point(ctx, g, g.xOf(state.light), g.yOf(photoNow()), fmt(state.light, 0) + '% → ' + fmt(photoNow(), 0) + '%', c.accent);
    B.formula(ctx, g, 'CO₂ = ' + fmt(state.co2, 0) + '% · при ярком свете выход на плато', c.strong);
  }

  function addVeins() {
    var mid = lab.addCylinder({ radius: 0.018, height: 1.7, color: 0x2e7d32, x: 0, y: 0.03, z: 0, rz: Math.PI / 2, parent: group });
    meshes.veins.push(mid);
    for (var i = -3; i <= 3; i++) {
      if (i === 0) continue;
      var v = lab.addCylinder({ radius: 0.012, height: 0.55, color: 0x388e3c, x: i * 0.22, y: 0.03, z: 0, ry: Math.PI / 2, rz: Math.PI / 2, parent: group });
      meshes.veins.push(v);
    }
  }

  function buildModel() {
    meshes = { blade: [], veins: [], stoma: [], cross: [] };
    group = new lab.THREE.Group();
    lab.scene.add(group);

    // Листовая пластинка — плоский овал.
    var blade = lab.addSphere({ radius: 0.9, color: 0x4caf50, x: 0, y: 0, z: 0, parent: group, roughness: 0.6, opacity: 0.92, transparent: true });
    blade.scale.set(1.45, 0.12, 1.0);
    meshes.blade.push(blade);

    // Черешок.
    lab.addCylinder({ radius: 0.03, height: 0.42, color: 0x558b2f, x: -1.2, y: 0, z: 0, rz: Math.PI / 2, parent: group });

    addVeins();

    // Устьице на нижней стороне — колечко замыкающих клеток.
    stoma = lab.addTorus({ radius: 0.1, tube: 0.035, color: 0x1b5e20, x: 0.3, y: -0.12, z: 0.25, rx: Math.PI / 2, parent: group });
    meshes.stoma.push(stoma);

    // Поперечный срез — тонкая пластинка, показывающая слои тканей.
    var slice = lab.addBox({ width: 1.0, height: 0.22, depth: 0.06, color: 0x81c784, x: 0, y: 0, z: 0.62, parent: group, opacity: 0.85 });
    meshes.cross.push(slice);

    // Пузырьки кислорода, выделяемые при фотосинтезе.
    for (var i = 0; i < 8; i++) {
      var b = lab.addSphere({ radius: 0.05, color: 0x9fe8ff, opacity: 0.9, x: (Math.random() - 0.5) * 1.6, y: 0, z: (Math.random() - 0.5) * 0.8, parent: group });
      b.userData = { off: i / 8, x: b.position.x, z: b.position.z };
      bubbles.push(b);
    }
  }

  function rebuild() {
    if (!lab) return;
    if (group) { lab.remove(group); group = null; }
    bubbles = [];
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
    B.setLabel(lab, parts.label, cur().name, 0, 1.15, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    phase += dt;
    for (var i = 0; i < bubbles.length; i++) {
      var b = bubbles[i];
      var p = (state.t * 0.22 * (0.4 + photoNow() / 100) + b.userData.off) % 1;
      b.position.set(b.userData.x, -0.6 + p * 1.4, b.userData.z);
      b.material.opacity = (p < 0.1 || p > 0.9 ? 0.15 : 0.9) * (0.3 + photoNow() / 140);
    }
    if (stoma) stoma.scale.setScalar(1 + 0.12 * Math.sin(phase * 3) * (0.4 + photoNow() / 160));
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 5.5, theta: 0.5, phi: 1.0, target: [0, 0, 0] });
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
    B.range('rLight', function (v) { state.light = v; update(); });
    B.range('rCO2', function (v) { state.co2 = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
