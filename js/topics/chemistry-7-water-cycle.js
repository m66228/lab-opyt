/* Химия 7 — Круговорот воды в природе. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { temp: 25, time: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, drops: [], cloud: [] };
  var graph = null;

  function rate() { return 0.05 + state.temp * 0.01; }
  function stage() {
    var phase = state.animT % 6;
    if (phase < 2) return 'испарение';
    if (phase < 4) return 'конденсация';
    return 'осадки';
  }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('rTimeOut')) $('rTimeOut').textContent = fmt(state.time, 1) + ' с';
    if ($('lvStage')) $('lvStage').textContent = stage();
    if ($('lvRate')) $('lvRate').textContent = fmt(rate(), 2) + ' усл. ед.';
    if ($('lvState')) $('lvState').textContent = 'жидкость → пар → жидкость';
    if ($('lvMeaning')) $('lvMeaning').textContent = 'вода перемещается в природе';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 60, xStep: 15, yMin: 0, yMax: 0.8, xLabel: 'T, °C', yLabel: 'скорость испарения' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, 60, function (t) { return 0.05 + t * 0.01; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(state.temp), g.yOf(rate()), 'v=' + fmt(rate(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.05, target: [0, 0.8, 0] });
    if (!lab) return;
    // water surface
    lab.addBox({ width: 3.0, height: 0.2, depth: 2.0, color: 0x60a5fa, y: 0.1, opacity: 0.7, transparent: true });
    // land
    lab.addBox({ width: 3.0, height: 0.4, depth: 2.0, color: 0x84cc16, y: -0.2 });
    // sun
    parts.sun = lab.addSphere({ radius: 0.5, color: 0xfbbf24, x: -2.5, y: 2.5, z: -1.0, emissive: 0xf59e0b });
    // cloud
    for (var i = 0; i < 6; i++) parts.cloud.push(lab.addSphere({ radius: 0.25, color: 0xe2e8f0, x: -0.5 + i * 0.3, y: 2.3, z: 0.2, opacity: 0.85, transparent: true }));
    // water particles cycling
    for (var i = 0; i < 24; i++) parts.drops.push(lab.addSphere({ radius: 0.05, color: 0x60a5fa, x: 0, y: 0.2, z: 0, opacity: 0.8, transparent: true }));
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt * (0.5 + state.temp / 60);
      animate();
      C.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    parts.sun.rotation.y += 0.01;
    var phase = state.animT % 6;
    for (var i = 0; i < parts.drops.length; i++) {
      var d = parts.drops[i];
      var t = (state.animT * 0.4 + i * 0.25) % 6;
      if (t < 2) {
        // evaporation: rise from surface to cloud
        var u = t / 2;
        d.position.x = -1.0 + 2.0 * u;
        d.position.y = 0.2 + 2.1 * u;
        d.position.z = 0.3 * Math.sin(u * Math.PI);
        d.material.color.setHex(0x93c5fd);
      } else if (t < 4) {
        // condensation: stay in cloud
        var u = (t - 2) / 2;
        d.position.x = -1.0 + 2.0 * (0.5 + 0.2 * Math.sin(u * Math.PI));
        d.position.y = 2.3 + 0.1 * Math.sin(u * Math.PI * 2);
        d.position.z = 0.3 * Math.cos(u * Math.PI);
        d.material.color.setHex(0xe2e8f0);
      } else {
        // precipitation: fall
        var u = (t - 4) / 2;
        d.position.x = -1.0 + 2.0 * (0.8 - 0.8 * u);
        d.position.y = 2.3 - 2.1 * u;
        d.position.z = 0.3 * Math.sin(u * Math.PI);
        d.material.color.setHex(0x3b82f6);
      }
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
    C.setLabel(lab, parts.label, stage(), -0.5, 2.8, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rTemp', function (v) { state.temp = v; update(); });
    C.range('rTime', function (v) { state.time = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
