/* Химия 7 — Физические свойства кислорода. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { temp: 20, press: 1, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, particles: [] };
  var graph = null;

  function rho() {
    // density g/L at T(K), P(atm): rho = 1.429 * (P/1) * (273.15 / (T+273.15))
    return 1.429 * state.press * (273.15 / (state.temp + 273.15));
  }
  function sol() {
    // solubility g/100g water ~ 0.0043 at 20C, decreases ~2.5%/K
    return 0.0043 * Math.exp(-0.025 * (state.temp - 20));
  }
  function stateOf(t) {
    if (t < -219) return 'твёрдое';
    if (t < -183) return 'жидкость';
    return 'газ';
  }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('rPressOut')) $('rPressOut').textContent = fmt(state.press, 1) + ' атм';
    if ($('lvState')) $('lvState').textContent = stateOf(state.temp);
    if ($('lvRho')) $('lvRho').textContent = fmt(rho(), 3) + ' г/л';
    if ($('lvSol')) $('lvSol').textContent = fmt(sol(), 4) + ' г/100 г воды';
    if ($('lvMass')) $('lvMass').textContent = fmt(rho(), 3) + ' г';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: -200, xMax: 100, xStep: 50, yMin: 0, yMax: 2.4, xLabel: 'T, °C', yLabel: 'ρ, г/л' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, -200, 100, function (t) { return 1.429 * state.press * (273.15 / (t + 273.15)); }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(state.temp), g.yOf(rho()), 'ρ=' + fmt(rho(), 3), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 1.0, 0] });
    if (!lab) return;
    parts.vessel = lab.addCylinder({ radius: 1.3, height: 2.4, color: 0x94a3b8, y: 1.2, opacity: 0.18, transparent: true, openEnded: true });
    for (var i = 0; i < 40; i++) {
      parts.particles.push({ mesh: lab.addSphere({ radius: 0.07, color: 0xbfdbfe, x: 0, y: 0, z: 0, opacity: 0.8, transparent: true }), vx: 0.5 + Math.random(), vy: 0.5 + Math.random(), vz: 0.5 + Math.random() });
    }
    // seed positions
    for (var i = 0; i < parts.particles.length; i++) {
      parts.particles[i].mesh.position.set((Math.random() - 0.5) * 1.8, 0.2 + Math.random() * 2.0, (Math.random() - 0.5) * 1.8);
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
    var speed = 0.5 + Math.max(0, state.temp + 200) / 60;
    var nShow = Math.round(parts.particles.length * Math.min(1, state.press / 2));
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i];
      p.mesh.visible = i < nShow;
      if (!p.mesh.visible) continue;
      p.mesh.position.x += p.vx * speed * dt;
      p.mesh.position.y += p.vy * speed * dt;
      p.mesh.position.z += p.vz * speed * dt;
      if (p.mesh.position.x > 1.0) p.mesh.position.x = -1.0;
      if (p.mesh.position.x < -1.0) p.mesh.position.x = 1.0;
      if (p.mesh.position.y > 2.2) p.mesh.position.y = 0.15;
      if (p.mesh.position.y < 0.15) p.mesh.position.y = 2.2;
      if (p.mesh.position.z > 1.0) p.mesh.position.z = -1.0;
      if (p.mesh.position.z < -1.0) p.mesh.position.z = 1.0;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate(0);
    C.setLabel(lab, parts.label, 'O₂ · ' + fmt(rho(), 3) + ' г/л', 0, 2.8, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rTemp', function (v) { state.temp = v; update(); });
    C.range('rPress', function (v) { state.press = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
