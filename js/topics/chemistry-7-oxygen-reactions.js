/* Химия 7 — Химические свойства кислорода. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var DATA = {
    C: { eq: 'C + O₂ → CO₂', oxide: 'CO₂', sign: 'яркое пламя', col: 0x22c55e, prodCol: 0x94a3b8 },
    S: { eq: 'S + O₂ → SO₂', oxide: 'SO₂', sign: 'синее пламя', col: 0xfbbf24, prodCol: 0xfef3c7 },
    Cu: { eq: '2Cu + O₂ → 2CuO', oxide: 'CuO', sign: 'чёрный налёт', col: 0xef4444, prodCol: 0x1f2937 },
    Ca: { eq: '2Ca + O₂ → 2CaO', oxide: 'CaO', sign: 'яркое белое пламя', col: 0x94a3b8, prodCol: 0xf8fafc }
  };
  var state = { sub: 'C', time: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, products: [] };
  var graph = null;

  function progress() { var dur = Math.max(0.5, state.time); return Math.min(1, state.animT / dur); }

  function update() {
    if ($('rTimeOut')) $('rTimeOut').textContent = fmt(state.time, 1) + ' с';
    var d = DATA[state.sub];
    if ($('lvEq')) $('lvEq').textContent = d.eq;
    if ($('lvOxide')) $('lvOxide').textContent = d.oxide;
    if ($('lvSign')) $('lvSign').textContent = d.sign;
    if ($('lvType')) $('lvType').textContent = 'соединение';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var dur = Math.max(0.5, state.time);
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: dur / 4 || 1, yMin: 0, yMax: 1, xLabel: 't, с', yLabel: 'выход продукта' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, dur, function (t) { return t / dur; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(progress()), 'p=' + fmt(progress(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.sample = lab.addSphere({ radius: 0.6, color: 0x22c55e, y: 0.6 });
    parts.flame = lab.addCone({ radius: 0.3, height: 0.7, color: 0xf97316, y: 1.6 });
    for (var i = 0; i < 18; i++) parts.products.push(lab.addSphere({ radius: 0.07, color: 0x94a3b8, x: 0, y: 0.4, z: 0, opacity: 0.8, transparent: true }));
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
    var d = DATA[state.sub];
    parts.sample.material.color.setHex(d.col);
    parts.sample.scale.setScalar(1 - 0.3 * p);
    parts.flame.visible = p < 0.95;
    var flick = 1 + 0.2 * Math.sin(state.animT * 25);
    parts.flame.scale.setScalar(flick);
    parts.flame.material.color.setHex(Math.random() > 0.6 ? 0xffedd5 : 0xf97316);
    parts.flame.position.y = 1.5 + 0.1 * Math.sin(state.animT * 5);
    for (var i = 0; i < parts.products.length; i++) {
      var pp = parts.products[i];
      pp.visible = p > 0.1;
      pp.material.color.setHex(d.prodCol);
      var a = state.animT * 1.2 + i;
      pp.position.x = 0.7 * Math.sin(a);
      pp.position.z = 0.7 * Math.cos(a);
      pp.position.y = 0.3 + 1.0 * ((state.animT * 0.5 + i * 0.06) % 1);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, DATA[state.sub].oxide, 0, 2.4, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selSub', function (v) { state.sub = v; update(); });
    C.range('rTime', function (v) { state.time = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
