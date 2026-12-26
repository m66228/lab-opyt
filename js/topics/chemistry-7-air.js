/* Химия 7 — Воздух как смесь газов. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { o2: 21, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, particles: [] };
  var graph = null;

  function n2() { return 100 - state.o2; }

  function update() {
    if ($('rO2Out')) $('rO2Out').textContent = fmt(state.o2, 0) + ' %';
    if ($('lvO2')) $('lvO2').textContent = fmt(state.o2, 0) + ' %';
    if ($('lvN2')) $('lvN2').textContent = fmt(n2(), 0) + ' %';
    if ($('lvVol')) $('lvVol').textContent = fmt(state.o2, 0) + ' л';
    if ($('lvVolN')) $('lvVolN').textContent = fmt(n2(), 0) + ' л';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 3, xStep: 1, yMin: 0, yMax: 100, xLabel: 'газ', yLabel: '%', xFmt: function (v) { return v === 1 ? 'O₂' : v === 2 ? 'N₂' : v === 3 ? 'др.' : ''; } });
    if (g.plotW <= 10) return;
    var vals = [state.o2, n2(), 1];
    // normalize to 100? keep simple: other = 1
    vals[1] = n2() - 1;
    if (vals[1] < 0) vals[1] = 0;
    var cols = [0xef4444, 0x3b82f6, 0x94a3b8];
    for (var i = 0; i < 3; i++) {
      var x = i + 1;
      ctx.fillStyle = '#' + cols[i].toString(16).padStart(6, '0');
      ctx.fillRect(g.xOf(x) - 14, g.yOf(vals[i]), 28, g.yOf(0) - g.yOf(vals[i]));
    }
    C.formula(ctx, g, 'O₂ ' + fmt(state.o2, 0) + '%, N₂ ' + fmt(n2() - 1, 0) + '%', c.strong);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.box = lab.addBox({ width: 2.4, height: 1.8, depth: 1.8, color: 0x94a3b8, y: 0.9, opacity: 0.15, transparent: true });
    for (var i = 0; i < 50; i++) {
      var isO2 = i < Math.round(50 * state.o2 / 100);
      parts.particles.push({ mesh: lab.addSphere({ radius: 0.06, color: isO2 ? 0xef4444 : 0x3b82f6, x: 0, y: 0, z: 0, opacity: 0.85, transparent: true }), vx: (Math.random() - 0.5), vy: (Math.random() - 0.5), vz: (Math.random() - 0.5), o2: isO2 });
    }
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i].mesh;
      p.position.set((Math.random() - 0.5) * 1.8, 0.2 + Math.random() * 1.4, (Math.random() - 0.5) * 1.4);
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate(dt);
      C.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var speed = 1.2;
    for (var i = 0; i < parts.particles.length; i++) {
      var pp = parts.particles[i];
      pp.mesh.visible = pp.o2 ? (i < Math.round(parts.particles.length * state.o2 / 100)) : true;
      // recompute o2 membership
      pp.o2 = i < Math.round(parts.particles.length * state.o2 / 100);
      pp.mesh.material.color.setHex(pp.o2 ? 0xef4444 : 0x3b82f6);
      pp.mesh.position.x += pp.vx * speed * dt;
      pp.mesh.position.y += pp.vy * speed * dt;
      pp.mesh.position.z += pp.vz * speed * dt;
      if (Math.abs(pp.mesh.position.x) > 1.0) pp.vx *= -1;
      if (pp.mesh.position.y < 0.15 || pp.mesh.position.y > 1.6) pp.vy *= -1;
      if (Math.abs(pp.mesh.position.z) > 0.8) pp.vz *= -1;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate(0);
    C.setLabel(lab, parts.label, 'O₂ ' + fmt(state.o2, 0) + '%', 0, 2.2, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rO2', function (v) { state.o2 = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
