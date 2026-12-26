/* Химия 7 — Превращения веществ. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { type: 'physical', time: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false };
  var graph = null;

  function progress() {
    var dur = Math.max(0.5, state.time);
    return Math.min(1, state.animT / dur);
  }

  function update() {
    if ($('rTimeOut')) $('rTimeOut').textContent = fmt(state.time, 1) + ' с';
    if ($('lvType')) $('lvType').textContent = state.type === 'physical' ? 'физическое' : 'химическое';
    if ($('lvWhat')) $('lvWhat').textContent = state.type === 'physical' ? 'плавление льда' : 'горение свечи';
    if ($('lvNew')) $('lvNew').textContent = state.type === 'physical' ? 'нет (вода)' : 'CO₂, H₂O';
    if ($('lvSign')) $('lvSign').textContent = state.type === 'physical' ? 'изменение агрегатного состояния' : 'тепло, свет, дым';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var dur = Math.max(0.5, state.time);
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: dur / 4 || 1, yMin: 0, yMax: 1, xLabel: 't, с', yLabel: 'доля', yFmt: function (v) { return fmt(v, 2); } });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, dur, function (t) { return 1 - t / dur; }, c.accent, 2.5);
    C.curve(ctx, g, 0, dur, function (t) { return t / dur; }, 0xf59e0b, 2.5);
    C.formula(ctx, g, state.type === 'physical' ? 'лёд → вода' : 'свеча → продукты', c.strong);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(progress()), 'p=' + fmt(progress(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.ice = lab.addBox({ width: 1.4, height: 1.4, depth: 1.4, color: 0x93c5fd, x: 0, y: 0.7 });
    parts.puddle = lab.addCylinder({ radius: 1.3, height: 0.15, color: 0x60a5fa, y: 0.08, opacity: 0.7, transparent: true });
    parts.candle = lab.addCylinder({ radius: 0.35, height: 1.4, color: 0xfef3c7, x: 0, y: 0.7 });
    parts.flame = lab.addCone({ radius: 0.25, height: 0.6, color: 0xf97316, x: 0, y: 1.7 });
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
    if (state.type === 'physical') {
      parts.ice.visible = true; parts.puddle.visible = true;
      parts.candle.visible = false; parts.flame.visible = false;
      parts.ice.scale.setScalar(1 - 0.7 * p);
      parts.ice.position.y = 0.7 + 0.3 * p;
      parts.puddle.scale.x = 0.6 + 1.2 * p;
      parts.puddle.scale.z = 0.6 + 1.2 * p;
      parts.puddle.material.opacity = 0.4 + 0.3 * p;
    } else {
      parts.ice.visible = false; parts.puddle.visible = false;
      parts.candle.visible = true; parts.flame.visible = true;
      parts.candle.scale.y = 1 - 0.6 * p;
      parts.candle.position.y = 0.7 - 0.4 * p;
      var flick = 1 + 0.15 * Math.sin(state.animT * 20);
      parts.flame.scale.setScalar(flick);
      parts.flame.position.y = parts.candle.position.y + parts.candle.scale.y * 0.7 + 0.3;
      parts.flame.material.color.setHex(Math.random() > 0.7 ? 0xffedd5 : 0xf97316);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, state.type === 'physical' ? 'лёд → вода' : 'горение свечи', 0, 2.5, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selType', function (v) { state.type = v; update(); });
    C.range('rTime', function (v) { state.time = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
