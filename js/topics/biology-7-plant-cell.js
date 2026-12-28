/* Биология 7 — Строение растительной клетки: органоиды, вакуоль, тургор и циклоз. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var PARTS = {
    wall: { name: 'Клеточная стенка' },
    nucleus: { name: 'Ядро' },
    vacuole: { name: 'Вакуоль' },
    chloroplast: { name: 'Хлоропласты' }
  };

  var state = { part: 'wall', vac: 60, chloro: 8, running: true, t: 0 };
  var lab = null, group = null, wallMesh = null, nucleus = null, vac = null, chloro = [];
  var parts = { ready: false }, graph = null, phase = 0;

  function vacRadius() { return 0.45 + state.vac / 100 * 0.95; }
  // Тургор растёт с объёмом вакуоли и выходит на насыщение.
  function turgor() { return 100 * (1 - Math.exp(-state.vac / 35)); }

  function update() {
    if ($('rVacuoleOut')) $('rVacuoleOut').textContent = fmt(state.vac, 0) + ' %';
    if ($('rChloroOut')) $('rChloroOut').textContent = fmt(state.chloro, 0);
    if ($('lvPart')) $('lvPart').textContent = PARTS[state.part].name;
    if ($('lvVac')) $('lvVac').textContent = fmt(state.vac, 0) + ' %';
    if ($('lvTur')) $('lvTur').textContent = fmt(turgor(), 0) + ' %';
    if ($('lvChloro')) $('lvChloro').textContent = fmt(state.chloro, 0) + ' шт.';
    if (vac) vac.scale.setScalar(vacRadius());
    applyHighlight();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 0, xMax: 100, xStep: 10, yMin: 0, yMax: 100, xLabel: 'объём вакуоли, %', yLabel: 'тургор, %' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 0, 100, function (V) { return 100 * (1 - Math.exp(-V / 35)); }, c.accent, 2.6);
    B.point(ctx, g, g.xOf(state.vac), g.yOf(turgor()), fmt(state.vac, 0) + '% → ' + fmt(turgor(), 0) + '%', c.accent);
    B.formula(ctx, g, 'Тургор ~ объём вакуоли', c.strong);
  }

  function boxEdges(w, h, d, color) {
    var x = w / 2, y = h / 2, z = d / 2;
    var v = [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]];
    var e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (var i = 0; i < e.length; i++) {
      lab.addLine([v[e[i][0]], v[e[i][1]]], { color: color, opacity: 0.55, parent: group });
    }
  }

  function buildChloro() {
    for (var i = 0; i < chloro.length; i++) lab.remove(chloro[i]);
    chloro = [];
    for (var k = 0; k < state.chloro; k++) {
      var m = lab.addSphere({ radius: 0.13, color: 0x4ea03c, opacity: 0.95, parent: group, roughness: 0.5 });
      m.scale.set(1.5, 0.8, 1);
      m.userData = { a: k / state.chloro * Math.PI * 2, r: 1.05 + (k % 3) * 0.13, baseOp: 0.95 };
      chloro.push(m);
    }
  }

  function applyHighlight() {
    var map = [['wall', wallMesh], ['nucleus', nucleus], ['vacuole', vac]];
    for (var i = 0; i < map.length; i++) {
      var m = map[i][1];
      if (!m || !m.material) continue;
      var sel = map[i][0] === state.part;
      m.material.opacity = sel ? Math.min(1, m.userData.baseOp + 0.35) : m.userData.baseOp * 0.55;
      if (m.material.emissive) m.material.emissive.setHex(sel ? 0x333311 : 0x000000);
    }
    for (var j = 0; j < chloro.length; j++) {
      var cc = chloro[j], selc = state.part === 'chloroplast';
      cc.material.opacity = selc ? 1 : 0.5;
      if (cc.material.emissive) cc.material.emissive.setHex(selc ? 0x224411 : 0x000000);
    }
  }

  function clearModel() { if (group) { lab.remove(group); group = null; } }

  function rebuild() {
    if (!lab) return;
    clearModel();
    group = new lab.THREE.Group();
    group.position.y = 1.3;
    lab.scene.add(group);
    wallMesh = lab.addBox({ width: 3.4, height: 2.6, depth: 2.6, color: 0x8fbf5f, opacity: 0.18, parent: group, roughness: 0.9 });
    wallMesh.userData.baseOp = 0.18;
    boxEdges(3.4, 2.6, 2.6, 0x6f9e46);
    nucleus = lab.addSphere({ radius: 0.42, color: 0x6d5bb8, x: -0.95, y: 0.5, z: 0.15, opacity: 0.95, parent: group });
    nucleus.userData.baseOp = 0.95;
    vac = lab.addSphere({ radius: 1, color: 0x7fd0e8, x: 0.3, y: -0.1, z: 0, opacity: 0.35, parent: group, roughness: 0.3 });
    vac.userData.baseOp = 0.35;
    vac.scale.setScalar(vacRadius());
    buildChloro();
    update();
  }

  function animate(dt) {
    phase += dt * 0.6;
    for (var i = 0; i < chloro.length; i++) {
      var c = chloro[i], u = c.userData, a = u.a + phase;
      c.position.set(Math.cos(a) * u.r, Math.sin(a * 1.7) * 0.45 - 0.1, Math.sin(a) * u.r * 0.7);
      c.rotation.y = a;
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.6, phi: 1.05, target: [0, 1.3, 0] });
    if (!lab) return;
    parts.ready = true;
    rebuild();
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.t += dt;
      animate(dt);
      B.animTime(state.t, 'animTime');
    });
  }

  B.init(function () {
    graph = B.makeGraph('graph1', drawGraph);
    B.chosen('rPart', function (v) { state.part = v; update(); });
    B.range('rVacuole', function (v) { state.vac = v; update(); });
    B.range('rChloro', function (v) { state.chloro = v; buildChloro(); update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
