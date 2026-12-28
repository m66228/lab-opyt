/* Биология 7 — Дикорастущие и культурные растения Беларуси и их охрана. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;

  var GROUPS = {
    wild: { name: 'Дикорастущие растения', examples: 'дуб, берёза, сосна, земляника, ландыш', color: 0x4caf50, form: 'tree' },
    cultivated: { name: 'Культурные растения', examples: 'рожь, картофель, лён, сахарная свёкла, яблоня', color: 0xd4b24a, form: 'field' },
    protected: { name: 'Редкие и охраняемые растения', examples: 'венерин башмачок, прострел, купальница, ветреница', color: 0xc0608a, form: 'flower' }
  };

  var COUNTRY_AREA = 207.6; // тыс. км² — площадь Беларуси

  var state = { group: 'wild', area: 9, running: true, t: 0 };
  var lab = null, group = null, rings = [], plants = [];
  var parts = { label: {}, ready: false }, graph = null, phase = 0;

  function cur() { return GROUPS[state.group]; }
  function share() { return state.area / COUNTRY_AREA * 100; }

  function update() {
    if ($('rAreaOut')) $('rAreaOut').textContent = fmt(state.area, 0) + ' тыс. км²';
    if ($('lvGroup')) $('lvGroup').textContent = cur().name;
    if ($('lvExamples')) $('lvExamples').textContent = cur().examples;
    if ($('lvArea')) $('lvArea').textContent = fmt(state.area, 0) + ' тыс. км²';
    if ($('lvShare')) $('lvShare').textContent = fmt(share(), 1) + ' %';
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 0, xMax: 30, xStep: 5, yMin: 0, yMax: 15, xLabel: 'охраняемые территории, тыс. км²', yLabel: 'доля страны, %' });
    if (g.plotW <= 10) return;
    B.curve(ctx, g, 0, 30, function (A) { return A / COUNTRY_AREA * 100; }, c.accent, 2.6);
    B.point(ctx, g, g.xOf(state.area), g.yOf(share()), fmt(state.area, 0) + ' тыс. км² → ' + fmt(share(), 1) + '%', c.accent);
    B.formula(ctx, g, 'Площадь Беларуси 207,6 тыс. км²', c.strong);
  }

  function addPlant(x, z, kind, color) {
    var stem = lab.addCylinder({ radius: 0.03, height: 0.7, color: 0x6d9e3a, x: x, y: 0.35, z: z, parent: group });
    plants.push(stem);
    var top;
    if (kind === 'tree') {
      top = lab.addSphere({ radius: 0.32, color: color, x: x, y: 0.95, z: z, parent: group, roughness: 0.7 });
    } else if (kind === 'field') {
      top = lab.addCone({ radius: 0.12, height: 0.4, color: color, x: x, y: 0.9, z: z, parent: group });
    } else {
      top = lab.addSphere({ radius: 0.18, color: color, x: x, y: 0.95, z: z, parent: group, opacity: 0.92 });
      top.scale.set(0.6, 0.9, 0.6);
    }
    top.userData = { ph: Math.random() * 6.28, y: top.position.y };
    plants.push(top);
  }

  function buildModel() {
    rings = [];
    plants = [];
    group = new lab.THREE.Group();
    lab.scene.add(group);
    lab.addBox({ width: 3.2, height: 0.1, depth: 2.2, color: 0x7a5a3a, x: 0, y: 0, z: 0, parent: group, roughness: 0.95 });

    var cols = [-1.0, 0, 1.0], i, x, z;
    var kind = cur().form, color = cur().color;
    for (i = 0; i < 3; i++) {
      addPlant(cols[i], -0.5, kind, color);
      addPlant(cols[i], 0.5, kind, color);
    }

    if (state.group === 'protected') {
      for (i = 0; i < 6; i++) {
        var t = i / 6 * Math.PI * 2;
        var ring = lab.addTorus({ radius: 1.9, tube: 0.03, color: 0x2fa36a, x: 0, y: 0.35 + Math.sin(t) * 0.1, z: 0, rx: Math.PI / 2, parent: group, opacity: 0.8 });
        ring.rotation.z = t;
        rings.push(ring);
      }
    }
  }

  function rebuild() {
    if (!lab) return;
    if (group) { lab.remove(group); group = null; }
    buildModel();
    updateScene();
  }

  function updateLabel() {
    if (!lab || !parts.ready) return;
    B.setLabel(lab, parts.label, cur().name, 0, 1.7, 0, 0.3);
  }

  function updateScene() { if (lab && parts.ready) updateLabel(); }

  function animate(dt) {
    phase += dt;
    var i;
    for (i = 0; i < plants.length; i++) {
      if (plants[i].userData && plants[i].userData.y != null) {
        plants[i].rotation.z = Math.sin(phase * 1.6 + plants[i].userData.ph) * 0.06;
      }
    }
    for (i = 0; i < rings.length; i++) {
      rings[i].rotation.z += dt * 0.5;
      rings[i].material.opacity = 0.5 + 0.4 * Math.sin(phase * 2 + i);
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 5.5, theta: 0.5, phi: 1.05, target: [0, 0.6, 0] });
    if (!lab) return;
    parts.ready = true;
    rebuild();
    lab.onFrame(function (dt) { if (!state.running) return; state.t += dt; animate(dt); B.animTime(state.t, 'animTime'); });
    updateScene();
  }

  B.init(function () {
    graph = B.makeGraph('graph1', drawGraph);
    B.chosen('rGroup', function (v) { state.group = v; rebuild(); update(); });
    B.range('rArea', function (v) { state.area = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
