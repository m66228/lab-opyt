/* Биология 7 — Протисты: одноклеточные организмы и скорость их движения. */
(function () {
  'use strict';
  var B = window.Bio, $ = B.$, fmt = B.fmt;
  var state = { org: 'paramecium', temp: 25, running: true, t: 0 };
  var lab = null, grp = null, parts = { label: {}, cilia: [], pseudo: [], flag: null, ready: false };
  var graph = null;

  var ORG = {
    paramecium: { name: 'Инфузория-туфелька', vMax: 1200, factor: 1.0, color: 0x38bdf8 },
    euglena: { name: 'Эвглена зелёная', vMax: 800, factor: 0.7, color: 0x22c55e },
    amoeba: { name: 'Амёба обыкновенная', vMax: 300, factor: 0.25, color: 0x84cc16 }
  };

  function tempFactor(T) {
    var tf = B.bell(T, 25, 5.5);
    if (T > 32) tf *= Math.max(0, (35 - T) / 3);
    if (T < 12) tf *= Math.max(0, (T - 8) / 4);
    return B.clamp(tf, 0, 1);
  }

  function speed() { return ORG[state.org].vMax * ORG[state.org].factor * tempFactor(state.temp); }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('lvOrg')) $('lvOrg').textContent = ORG[state.org].name;
    if ($('lvOpt')) $('lvOpt').textContent = '25 °C';
    if ($('lvSpeed')) $('lvSpeed').textContent = fmt(speed(), 0) + ' мкм/с';
    if ($('lvPath')) {
      var mm = speed() * 60 / 1000;
      $('lvPath').textContent = fmt(mm, 1) + ' мм';
    }
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = B.frame(ctx, w, h, { c: c, xMin: 10, xMax: 35, xStep: 5, yMin: 0, yMax: 100, xLabel: 't, °C', yLabel: '%' });
    if (g.plotW <= 10) return;
    var base = ORG[state.org].vMax * ORG[state.org].factor;
    B.curve(ctx, g, 10, 35, function (T) { return tempFactor(T) * 100; }, c.accent, 2.6);
    var yv = tempFactor(state.temp) * 100;
    B.point(ctx, g, g.xOf(state.temp), g.yOf(yv), fmt(state.temp, 0) + ' °C', c.accent);
    B.formula(ctx, g, 'v max = ' + fmt(base, 0) + ' мкм/с', c.strong);
  }

  function clearOrganism() {
    if (grp) { lab.remove(grp); grp = null; }
    parts.cilia = []; parts.pseudo = []; parts.flag = null;
  }

  function buildOrganism() {
    if (!lab) return;
    clearOrganism();
    var o = ORG[state.org];
    grp = new lab.THREE.Group();
    grp.position.set(0, 0.8, 0);
    grp.userData = { dx: 1, dz: 0.6 };
    lab.scene.add(grp);

    var body;
    if (state.org === 'amoeba') {
      body = lab.addSphere({ radius: 0.55, color: o.color, x: 0, y: 0, z: 0, opacity: 0.92, parent: grp });
      for (var k = 0; k < 6; k++) {
        var ang = k / 6 * Math.PI * 2;
        var cone = lab.addCone({
          radius: 0.16, height: 0.32, color: o.color, opacity: 0.92, parent: grp,
          x: Math.cos(ang) * 0.6, y: 0, z: Math.sin(ang) * 0.6,
          rz: Math.cos(ang) * 1.2, rx: Math.sin(ang) * 1.2
        });
        cone.userData.phase = ang;
        parts.pseudo.push(cone);
      }
    } else if (state.org === 'euglena') {
      body = lab.addSphere({ radius: 0.4, color: o.color, x: 0, y: 0, z: 0, opacity: 0.92, parent: grp });
      body.scale.set(1.9, 1.0, 1.0);
      parts.flag = lab.addCylinder({ radius: 0.03, height: 0.9, color: o.color, x: 0.9, y: 0, z: 0, opacity: 0.9, parent: grp, rz: Math.PI / 2 });
      for (var ci = 0; ci < 5; ci++) {
        lab.addSphere({ radius: 0.08, color: 0x14532d, x: -0.3 + ci * 0.15, y: 0.06, z: (ci % 2 ? 0.1 : -0.1), opacity: 0.9, parent: grp });
      }
    } else {
      body = lab.addSphere({ radius: 0.5, color: o.color, x: 0, y: 0, z: 0, opacity: 0.9, parent: grp });
      body.scale.set(1.6, 1.0, 1.0);
      for (var i = 0; i < 20; i++) {
        var a = i / 20 * Math.PI * 2;
        var cil = lab.addCylinder({
          radius: 0.025, height: 0.2, color: o.color, opacity: 0.85, parent: grp,
          x: Math.cos(a) * 0.82, y: 0.06, z: Math.sin(a) * 0.52
        });
        cil.userData.phase = a;
        parts.cilia.push(cil);
      }
    }
    // Ядро внутри клетки
    lab.addSphere({ radius: 0.1, color: 0x4c1d95, x: 0, y: 0, z: 0, opacity: 0.85, parent: grp });
    B.setLabel(lab, parts.label, o.name, 0, 2.1, 0, 0.3);
  }

  function animate(dt) {
    if (!lab || !grp || !parts.ready) return;
    var vis = 0.3 + 1.8 * Math.min(speed() / 1200, 1);
    var u = grp.userData;
    grp.position.x += u.dx * vis * dt;
    grp.position.z += u.dz * vis * dt;
    if (grp.position.x < -2.3 || grp.position.x > 2.3) { u.dx *= -1; grp.position.x = B.clamp(grp.position.x, -2.3, 2.3); }
    if (grp.position.z < -2.0 || grp.position.z > 2.0) { u.dz *= -1; grp.position.z = B.clamp(grp.position.z, -2.0, 2.0); }
    grp.rotation.y = Math.atan2(u.dx, u.dz);
    grp.position.y = 0.8 + Math.sin(state.t * 2) * 0.08;

    var i;
    for (i = 0; i < parts.cilia.length; i++) {
      parts.cilia[i].rotation.x = Math.sin(state.t * 9 + parts.cilia[i].userData.phase) * 0.6;
    }
    for (i = 0; i < parts.pseudo.length; i++) {
      parts.pseudo[i].scale.y = 0.8 + 0.45 * Math.sin(state.t * 1.6 + parts.pseudo[i].userData.phase);
    }
    if (parts.flag) parts.flag.rotation.z = Math.PI / 2 + Math.sin(state.t * 12) * 0.4;
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.ready = true;
    buildOrganism();
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.t += dt;
      animate(dt);
      B.animTime(state.t, 'animTime');
    });
  }

  B.init(function () {
    graph = B.makeGraph('graph1', drawGraph);
    B.chosen('rOrg', function (v) { state.org = v; buildOrganism(); update(); });
    B.range('rTemp', function (v) { state.temp = v; update(); });
    buildScene();
    B.pause(state);
    B.solution();
    update();
  });
})();
