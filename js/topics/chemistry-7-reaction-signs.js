/* Химия 7 — Признаки химических реакций. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var INFO = {
    color: { ex: 'CuSO₄ + Fe → FeSO₄ + Cu', obs: 'синий раствор становится зелёным', sign: 'изменение цвета' },
    gas: { ex: 'Zn + 2HCl → ZnCl₂ + H₂', obs: 'пузырьки газа', sign: 'выделение газа' },
    precip: { ex: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃', obs: 'белый осадок', sign: 'выпадение осадка' },
    heat: { ex: 'CaO + H₂O → Ca(OH)₂', obs: 'сосуд нагревается', sign: 'выделение тепла' }
  };
  var state = { sign: 'color', time: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, bubbles: [], precip: [] };
  var graph = null;

  function progress() { var dur = Math.max(0.5, state.time); return Math.min(1, state.animT / dur); }

  function update() {
    if ($('rTimeOut')) $('rTimeOut').textContent = fmt(state.time, 1) + ' с';
    var info = INFO[state.sign];
    if ($('lvSign')) $('lvSign').textContent = info.sign;
    if ($('lvEx')) $('lvEx').textContent = info.ex;
    if ($('lvObs')) $('lvObs').textContent = info.obs;
    if ($('lvOut')) $('lvOut').textContent = 'химическая реакция';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var dur = Math.max(0.5, state.time);
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: dur / 4 || 1, yMin: 0, yMax: 1, xLabel: 't, с', yLabel: 'признак' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, dur, function (t) { return t / dur; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(progress()), 'p=' + fmt(progress(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.tube = lab.addCylinder({ radius: 0.6, height: 2.2, color: 0x94a3b8, y: 1.1, opacity: 0.2, transparent: true, openEnded: true });
    parts.liquid = lab.addCylinder({ radius: 0.5, height: 1.2, color: 0x3b82f6, y: 0.6, opacity: 0.6, transparent: true });
    parts.glow = lab.addSphere({ radius: 0.9, color: 0xf97316, y: 0.6, opacity: 0.0, transparent: true });
    for (var i = 0; i < 20; i++) parts.bubbles.push(lab.addSphere({ radius: 0.06, color: 0xffffff, x: 0, y: 0.4, z: 0, opacity: 0.7, transparent: true }));
    for (var j = 0; j < 16; j++) parts.precip.push(lab.addSphere({ radius: 0.07, color: 0xf8fafc, x: 0, y: 1.0, z: 0 }));
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      C.animTime(state.animT, 'animTime');
      if (graph) graph.redraw();
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var p = progress();
    var sign = state.sign;
    // visibility
    for (var i = 0; i < parts.bubbles.length; i++) parts.bubbles[i].visible = (sign === 'gas');
    for (var i = 0; i < parts.precip.length; i++) parts.precip[i].visible = (sign === 'precip');
    parts.glow.visible = (sign === 'heat');
    // color change
    if (sign === 'color') {
      var col = p < 0.5 ? 0x3b82f6 : 0x22c55e;
      parts.liquid.material.color.setHex(col);
    } else if (sign === 'gas') {
      parts.liquid.material.color.setHex(0x3b82f6);
      for (var i = 0; i < parts.bubbles.length; i++) {
        var b = parts.bubbles[i];
        var a = state.animT * 1.5 + i;
        b.position.x = 0.3 * Math.sin(a);
        b.position.z = 0.3 * Math.cos(a);
        b.position.y = 0.2 + 1.5 * ((state.animT * 0.6 + i * 0.07) % 1);
      }
    } else if (sign === 'precip') {
      parts.liquid.material.color.setHex(0xf8fafc);
      for (var i = 0; i < parts.precip.length; i++) {
        var pp = parts.precip[i];
        var settle = Math.min(1, p * 1.2);
        pp.position.x = 0.4 * Math.sin(i * 1.3);
        pp.position.z = 0.4 * Math.cos(i * 1.3);
        pp.position.y = 1.2 - 1.0 * settle + 0.05 * Math.sin(state.animT * 2 + i);
      }
    } else if (sign === 'heat') {
      parts.liquid.material.color.setHex(0x60a5fa);
      parts.glow.material.opacity = 0.15 + 0.25 * Math.abs(Math.sin(state.animT * 3));
      parts.glow.scale.setScalar(1 + 0.2 * Math.sin(state.animT * 3));
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, INFO[state.sign].sign, 0, 2.4, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selSign', function (v) { state.sign = v; update(); });
    C.range('rTime', function (v) { state.time = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
