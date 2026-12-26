/* Химия 7 — Чистые вещества и смеси. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { type: 'homo', amount: 40, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, particles: [] };
  var graph = null;

  function update() {
    if ($('rAmountOut')) $('rAmountOut').textContent = fmt(state.amount, 0) + ' %';
    if ($('lvType')) $('lvType').textContent = state.type === 'homo' ? 'однородная' : 'неоднородная';
    if ($('lvComp')) $('lvComp').textContent = state.type === 'homo' ? 'вода + соль' : 'вода + песок';
    if ($('lvVisible')) $('lvVisible').textContent = state.type === 'homo' ? 'нет' : 'да';
    if ($('lvEx')) $('lvEx').textContent = state.type === 'homo' ? 'раствор соли' : 'песок с водой';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 100, xStep: 25, yMin: 0, yMax: 100, xLabel: 'количество компонента, %', yLabel: 'доля в смеси, %' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, 100, function (x) { return x; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(state.amount), g.yOf(state.amount), state.type === 'homo' ? 'однородная' : 'неоднородная', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.beaker = lab.addCylinder({ radius: 1.0, height: 2.0, color: 0x94a3b8, y: 1.0, opacity: 0.2, transparent: true, openEnded: true });
    parts.liquid = lab.addCylinder({ radius: 0.9, height: 1.2, color: 0x60a5fa, y: 0.6, opacity: 0.5, transparent: true });
    var n = 40;
    for (var i = 0; i < n; i++) {
      var p = lab.addSphere({ radius: 0.06, color: 0xfbbf24, x: 0, y: 0.5, z: 0 });
      parts.particles.push(p);
    }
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
    var nShow = Math.round(parts.particles.length * state.amount / 100);
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i];
      p.visible = i < nShow;
      if (!p.visible) continue;
      if (state.type === 'homo') {
        var a = state.animT * 0.8 + i;
        p.position.x = 0.6 * Math.sin(a * 1.3 + i);
        p.position.y = 0.3 + 0.9 * (0.5 + 0.5 * Math.sin(a * 0.9 + i * 2));
        p.position.z = 0.6 * Math.cos(a * 1.1 + i);
      } else {
        var t = state.animT;
        p.position.x = 0.7 * Math.sin(i * 1.7);
        p.position.z = 0.7 * Math.cos(i * 1.7);
        // settle to bottom with slight jitter
        var settle = Math.min(1, t * 0.5);
        p.position.y = 0.15 + (1 - settle) * (0.5 + 0.5 * Math.sin(t * 2 + i)) * 0.8;
      }
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.liquid.material.color.setHex(state.type === 'homo' ? 0x60a5fa : 0x93c5fd);
    for (var i = 0; i < parts.particles.length; i++) {
      parts.particles[i].material.color.setHex(state.type === 'homo' ? 0xfbbf24 : 0x9ca3af);
    }
    C.setLabel(lab, parts.label, state.type === 'homo' ? 'однородная смесь' : 'неоднородная смесь', 0, 2.4, 0, 0.28);
    animate();
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selType', function (v) { state.type = v; update(); });
    C.range('rAmount', function (v) { state.amount = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
