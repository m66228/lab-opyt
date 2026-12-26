/* Химия 7 — Вода: физические свойства. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { temp: 25, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, particles: [] };
  var graph = null;

  function stateOf(t) {
    if (t < 0) return 'твёрдое (лёд)';
    if (t < 100) return 'жидкое (вода)';
    return 'газообразное (пар)';
  }
  function rho(t) {
    if (t < 0) return 0.917;
    if (t < 100) return 1.0;
    return 0.0006;
  }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('lvState')) $('lvState').textContent = stateOf(state.temp);
    if ($('lvRho')) $('lvRho').textContent = fmt(rho(state.temp), 4) + ' г/см³';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: -30, xMax: 150, xStep: 30, yMin: 0, yMax: 1.2, xLabel: 'T, °C', yLabel: 'ρ, г/см³' });
    if (g.plotW <= 10) return;
    // piecewise
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(-30), g.yOf(0.917)); ctx.lineTo(g.xOf(0), g.yOf(0.917));
    ctx.lineTo(g.xOf(0), g.yOf(1.0)); ctx.lineTo(g.xOf(100), g.yOf(1.0));
    ctx.lineTo(g.xOf(100), g.yOf(0.0006)); ctx.lineTo(g.xOf(150), g.yOf(0.0006));
    ctx.stroke();
    C.point(ctx, g, g.xOf(state.temp), g.yOf(rho(state.temp)), stateOf(state.temp), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.ice = lab.addBox({ width: 1.4, height: 1.4, depth: 1.4, color: 0x93c5fd, y: 0.7 });
    parts.liquid = lab.addCylinder({ radius: 0.9, height: 1.2, color: 0x60a5fa, y: 0.6, opacity: 0.6, transparent: true });
    parts.beaker = lab.addCylinder({ radius: 1.0, height: 2.0, color: 0x94a3b8, y: 1.0, opacity: 0.2, transparent: true, openEnded: true });
    for (var i = 0; i < 16; i++) parts.particles.push(lab.addSphere({ radius: 0.06, color: 0xe2e8f0, x: 0, y: 0.5, z: 0, opacity: 0.7, transparent: true }));
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      C.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var t = state.temp;
    var isSolid = t < 0, isGas = t >= 100;
    parts.ice.visible = isSolid;
    parts.liquid.visible = !isSolid && !isGas;
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i];
      p.visible = isGas;
      if (!p.visible) continue;
      var a = state.animT * 1.5 + i;
      p.position.x = 0.8 * Math.sin(a);
      p.position.z = 0.8 * Math.cos(a);
      p.position.y = 0.4 + 1.8 * ((state.animT * 0.4 + i * 0.06) % 1);
    }
    if (isSolid) {
      parts.ice.rotation.y += 0.005;
      parts.ice.position.y = 0.7 + 0.03 * Math.sin(state.animT * 2);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, stateOf(state.temp), 0, 2.4, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rTemp', function (v) { state.temp = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
