/* Биология 7 — Корень: зоны корня, корневые волоски и всасывание воды. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var ZONES = {
    division: { name: 'Зона деления', func: 'клетки активно делятся', y: -3.4, color: 0xf2c14e },
    elongation: { name: 'Зона растяжения', func: 'клетки вытягиваются', y: -2.5, color: 0x9bd37b },
    absorption: { name: 'Зона всасывания', func: 'корневые волоски поглощают воду', y: -1.4, color: 0xe08a4e },
    conduction: { name: 'Зона проведения', func: 'вода идёт к стеблю', y: 0.3, color: 0x8fb7e0 }
  };

  var ROOT_TOP = 1.2, ROOT_LEN = 5, ROOT_BOT = -3.8;

  var state = { zone: 'division', len: 12, water: 60, running: true, t: 0 };
  var lab = null, group = null, hairs = [], rings = {}, drops = [];
  var parts = { label: {}, ready: false }, graph = null, phase = 0;

  function cur() { return ZONES[state.zone]; }
  function rootRadius(y) { return 0.06 + (y - ROOT_BOT) / ROOT_LEN * 0.16; }
  // Всасывание воды растёт с влажностью почвы и выходит на насыщение.
  function absorb() { return 100 * (1 - Math.exp(-state.water / 35)); }
  function hairCount() { return state.len * 150; }

  function update() {
    if ($('rLenOut')) $('rLenOut').textContent = fmt(state.len, 0) + ' см';
    if ($('rWaterOut')) $('rWaterOut').textContent = fmt(state.water, 0) + ' %';
    if ($('lvZone')) $('lvZone').textContent = cur().name;
    if ($('lvFunc')) $('lvFunc').textContent = cur().func;
    if ($('lvHairs')) $('lvHairs').textContent = fmt(hairCount(), 0);
    if ($('lvAbs')) $('lvAbs').textContent = fmt(absorb(), 0) + ' %';
    if (group) group.scale.set(1, 0.7 + state.len / 20 * 0.7, 1);
    applyHighlight();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 0, xMax: 100, xStep: 10, yMin: 0, yMax: 100, xLabel: 'влажность почвы, %', yLabel: 'всасывание, %' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 0, 100, function (H) { return 100 * (1 - Math.exp(-H / 35)); }, c.accent, 2.6);
    B.point(ctx, g, g.xOf(state.water), g.yOf(absorb()), fmt(state.water, 0) + '% → ' + fmt(absorb(), 0) + '%', c.accent);
    B.formula(ctx, g, 'Всасывание ~ влажность', c.strong);
  }

  function addHairs() {
    for (var i = 0; i < 44; i++) {
      var a = Math.random() * Math.PI * 2;
      var y = -0.6 - Math.random() * 2.4;
      var r = rootRadius(y);
      var dx = -Math.cos(a), dz = Math.sin(a);
      var m = lab.addCylinder({
        radius: 0.02, height: 0.34, color: 0xe8d7b0,
        x: dx * (r + 0.17), y: y, z: dz * (r + 0.17),
        rz: Math.PI / 2, ry: a, opacity: 0.95, parent: group
      });
      m.userData = { ph: Math.random() * 6.28 };
      hairs.push(m);
    }
  }

  function addDrops() {
    for (var i = 0; i < 6; i++) {
      var d = lab.addSphere({ radius: 0.05, color: 0x66b8e8, opacity: 0.95, x: 0, y: -1.4, z: 0, parent: group });
      d.userData = { off: i / 6 };
      drops.push(d);
    }
  }

  function clearModel() {
    if (group) { lab.remove(group); group = null; }
    hairs = []; rings = {}; drops = [];
  }

  function rebuild() {
    if (!lab) return;
    clearModel();
    group = new lab.THREE.Group();
    lab.scene.add(group);
    lab.addCylinder({ radiusTop: 0.22, radiusBottom: 0.06, height: ROOT_LEN, color: 0xc9a06a, y: (ROOT_TOP + ROOT_BOT) / 2, z: 0, parent: group, roughness: 0.9 });
    for (var key in ZONES) {
      var z = ZONES[key];
      var ring = lab.addTorus({ radius: rootRadius(z.y) + 0.03, tube: 0.035, color: z.color, x: 0, y: z.y, z: 0, rx: Math.PI / 2, parent: group, opacity: 0.95 });
      rings[key] = ring;
    }
    addHairs();
    addDrops();
    group.scale.set(1, 0.7 + state.len / 20 * 0.7, 1);
    updateScene();
  }

  function applyHighlight() {
    for (var key in rings) {
      var r = rings[key];
      if (!r || !r.material) continue;
      var sel = key === state.zone;
      if (r.material.emissive) r.material.emissive.setHex(sel ? 0x444422 : 0x000000);
      r.scale.setScalar(sel ? 1.25 : 1);
    }
  }

  function updateLabel() {
    if (!lab || !parts.ready) return;
    B.setLabel(lab, parts.label, cur().name, 0, 2.0, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    phase += dt;
    var i;
    for (i = 0; i < hairs.length; i++) {
      hairs[i].scale.y = 1 + 0.2 * Math.sin(phase * 2 + hairs[i].userData.ph);
    }
    for (i = 0; i < drops.length; i++) {
      var d = drops[i];
      var p = (state.t * 0.25 + d.userData.off) % 1;
      var y = -2.6 + p * 3.4;
      var ang = d.userData.off * 6.28 + phase * 0.5;
      d.position.set(Math.cos(ang) * 0.5, y, Math.sin(ang) * 0.5);
      d.material.opacity = p < 0.1 || p > 0.9 ? 0.25 : 0.95;
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.6, phi: 1.15, target: [0, -1.2, 0] });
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
    B.chosen('rZone', function (v) { state.zone = v; update(); });
    B.range('rLen', function (v) { state.len = v; update(); });
    B.range('rWater', function (v) { state.water = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
