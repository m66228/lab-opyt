/* Биология 7 — Однодольные и двудольные растения: признаки классов. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var CLASSES = {
    monocot: { name: 'Однодольные', coty: '1 семядоля', vein: 'параллельное жилкование', root: 'мочковатая корневая система', parts: 3 },
    dicot: { name: 'Двудольные', coty: '2 семядоли', vein: 'сетчатое жилкование', root: 'стержневая корневая система', parts: 5 }
  };

  // Доля двудольных среди цветковых растений ≈ 75 %.
  var SHARE = { dicot: 75, monocot: 25 };

  var state = { type: 'dicot', coty: 2, parts: 5, running: true, t: 0 };
  var lab = null, group = null, meshes = {};
  var parts = { label: {}, ready: false }, graph = null, phase = 0;

  function cur() { return CLASSES[state.type]; }

  // Определение класса по числу семядолей: 1 — однодольное, 2 и более — двудольное.
  function byCoty() { return state.coty === 1 ? CLASSES.monocot : CLASSES.dicot; }
  // У однодольных число частей цветка кратно 3, у двудольных — 4 или 5.
  function partsMatch() {
    if (state.type === 'monocot') return state.parts % 3 === 0;
    return state.parts % 4 === 0 || state.parts % 5 === 0;
  }

  function update() {
    if ($('rCotyOut')) $('rCotyOut').textContent = fmt(state.coty, 0);
    if ($('rPartsOut')) $('rPartsOut').textContent = fmt(state.parts, 0);
    if ($('lvType')) $('lvType').textContent = cur().name;
    if ($('lvCoty')) $('lvCoty').textContent = cur().coty;
    if ($('lvVein')) $('lvVein').textContent = cur().vein;
    if ($('lvRoot')) $('lvRoot').textContent = cur().root;
    if ($('lvMatch')) $('lvMatch').textContent = byCoty().name + ' · части цветка ' + (partsMatch() ? 'совпадают' : 'не совпадают');
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 0.5, xMax: 2.5, yMin: 0, yMax: 100, xStep: 1, yStep: 25, xFmt: function () { return ''; }, yFmt: function (v) { return fmt(v, 0) + '%'; }, xLabel: 'класс растений', yLabel: 'доля видов, %' });
    if (g.plotW <= 10) return;
    B.bar(ctx, g, 1, SHARE.dicot, g.plotW / 3, state.type === 'dicot' ? c.accent : c.line);
    B.bar(ctx, g, 2, SHARE.monocot, g.plotW / 3, state.type === 'monocot' ? c.accent : c.line);
    B.point(ctx, g, g.xOf(1), g.yOf(SHARE.dicot), 'Двудольные ' + fmt(SHARE.dicot, 0) + '%', c.strong);
    B.point(ctx, g, g.xOf(2), g.yOf(SHARE.monocot), 'Однодольные ' + fmt(SHARE.monocot, 0) + '%', c.strong);
  }

  function addLeaves() {
    var n = state.type === 'monocot' ? 3 : 2;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var leaf = lab.addSphere({ radius: 0.5, color: 0x4caf50, x: Math.cos(a) * 0.35, y: 1.3 + i * 0.25, z: Math.sin(a) * 0.35, parent: group, opacity: 0.92 });
      if (state.type === 'monocot') leaf.scale.set(0.16, 0.9, 0.5); else leaf.scale.set(0.5, 0.5, 0.55);
      leaf.rotation.y = -a;
      meshes.leaf.push(leaf);
      var veinColor = 0x2e7d32;
      var v = lab.addCylinder({ radius: 0.012, height: state.type === 'monocot' ? 1.4 : 0.9, color: veinColor, x: Math.cos(a) * 0.42, y: 1.4 + i * 0.25, z: Math.sin(a) * 0.42, parent: group, ry: -a });
      meshes.leaf.push(v);
    }
  }

  function addRoots() {
    if (state.type === 'monocot') {
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2;
        var r = lab.addCylinder({ radius: 0.02, height: 1.0, color: 0xc9a06a, x: Math.cos(a) * 0.08, y: -0.45, z: Math.sin(a) * 0.08, parent: group, rx: Math.cos(a) * 0.3, rz: -Math.sin(a) * 0.3 });
        meshes.root.push(r);
      }
    } else {
      meshes.root.push(lab.addCylinder({ radius: 0.05, height: 1.2, color: 0xc9a06a, x: 0, y: -0.5, z: 0, parent: group }));
      for (var j = 0; j < 6; j++) {
        var ang = (j / 6) * Math.PI * 2;
        meshes.root.push(lab.addCylinder({ radius: 0.02, height: 0.5, color: 0xc9a06a, x: Math.cos(ang) * 0.12, y: -0.7, z: Math.sin(ang) * 0.12, parent: group, rx: Math.cos(ang) * 0.6, rz: -Math.sin(ang) * 0.6 }));
      }
    }
  }

  function addFlower() {
    var n = cur().parts;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var pet = lab.addSphere({ radius: 0.2, color: state.type === 'monocot' ? 0xf6c445 : 0xe35d8a, x: Math.cos(a) * 0.22, y: 2.0, z: Math.sin(a) * 0.22, parent: group, opacity: 0.92 });
      pet.scale.set(0.5, 0.18, 0.9);
      pet.rotation.y = -a;
      meshes.flower.push(pet);
    }
    meshes.flower.push(lab.addSphere({ radius: 0.08, color: 0xfff3c4, x: 0, y: 2.0, z: 0, parent: group }));
  }

  function addCoty() {
    var n = cur().coty === '1 семядоля' ? 1 : 2;
    for (var i = 0; i < n; i++) {
      var c = lab.addSphere({ radius: 0.16, color: 0xf5ecd8, x: -0.5, y: -0.05, z: (i - (n - 1) / 2) * 0.16, parent: group });
      c.scale.set(0.7, 0.9, 0.4);
      meshes.coty.push(c);
    }
  }

  function buildModel() {
    meshes = { leaf: [], root: [], flower: [], coty: [] };
    group = new lab.THREE.Group();
    lab.scene.add(group);
    lab.addCylinder({ radius: 0.05, height: 1.8, color: 0x6d9e3a, x: 0, y: 0.8, z: 0, parent: group });
    addLeaves();
    addRoots();
    addFlower();
    addCoty();
  }

  function clearModel() { if (group) { lab.remove(group); group = null; } }

  function rebuild() { if (!lab) return; clearModel(); buildModel(); updateScene(); }

  function updateLabel() {
    if (!lab || !parts.ready) return;
    B.setLabel(lab, parts.label, state.type === 'monocot' ? 'Однодольное' : 'Двудольное', 0, 2.5, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    phase += dt;
    if (group) group.rotation.y += dt * 0.2;
    for (var i = 0; i < meshes.leaf.length; i++) {
      meshes.leaf[i].rotation.z = Math.sin(phase * 1.5 + i) * 0.05;
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 7, theta: 0.5, phi: 1.1, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.ready = true;
    rebuild();
    lab.onFrame(function (dt) { if (!state.running) return; state.t += dt; animate(dt); B.animTime(state.t, 'animTime'); });
    updateScene();
  }

  B.init(function () {
    graph = B.makeGraph('graph1', drawGraph);
    B.chosen('rType', function (v) { state.type = v; state.parts = cur().parts; if ($('rParts')) $('rParts').value = state.parts; rebuild(); update(); });
    B.range('rCoty', function (v) { state.coty = v; update(); });
    B.range('rParts', function (v) { state.parts = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
