/* Химия 7 — Массовая доля компонента в смеси. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { mComp: 20, mMix: 200, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, comp: [], other: [] };
  var graph = null;

  function w() {
    var mc = Math.min(state.mComp, state.mMix);
    return mc / state.mMix * 100;
  }

  function update() {
    if ($('rCompOut')) $('rCompOut').textContent = fmt(state.mComp, 0) + ' г';
    if ($('rMixOut')) $('rMixOut').textContent = fmt(state.mMix, 0) + ' г';
    if ($('lvComp')) $('lvComp').textContent = fmt(state.mComp, 0) + ' г';
    if ($('lvMix')) $('lvMix').textContent = fmt(state.mMix, 0) + ' г';
    if ($('lvW')) $('lvW').textContent = fmt(w(), 1) + ' %';
    if ($('lvFormula')) $('lvFormula').textContent = 'w = ' + fmt(state.mComp, 0) + '/' + fmt(state.mMix, 0) + '·100% = ' + fmt(w(), 1) + '%';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w0, h, c) {
    var g = C.frame(ctx, w0, h, { c: c, xMin: 0, xMax: state.mMix, xStep: state.mMix / 4, yMin: 0, yMax: 100, xLabel: 'm(компонента), г', yLabel: 'w, %' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, state.mMix, function (x) { return x / state.mMix * 100; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.mComp, state.mMix)), g.yOf(w()), 'w=' + fmt(w(), 1) + '%', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.box = lab.addBox({ width: 2.2, height: 1.6, depth: 1.6, color: 0x94a3b8, y: 0.8, opacity: 0.15, transparent: true });
    for (var i = 0; i < 60; i++) {
      parts.comp.push(lab.addSphere({ radius: 0.08, color: 0xf59e0b, x: 0, y: 0.8, z: 0 }));
      parts.other.push(lab.addSphere({ radius: 0.08, color: 0x94a3b8, x: 0, y: 0.8, z: 0 }));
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
    var total = 60;
    var nComp = Math.round(total * state.mComp / state.mMix);
    if (nComp > total) nComp = total;
    for (var i = 0; i < total; i++) {
      var isComp = i < nComp;
      var sp = isComp ? parts.comp[i] : parts.other[i - nComp + (isComp ? 0 : 0)];
      // simpler: use comp array for first nComp, other for rest
    }
    // reassign visibility
    for (var i = 0; i < parts.comp.length; i++) parts.comp[i].visible = i < nComp;
    for (var i = 0; i < parts.other.length; i++) parts.other[i].visible = i < (total - nComp);
    // positions
    var idx = 0;
    for (var i = 0; i < parts.comp.length; i++) {
      if (!parts.comp[i].visible) continue;
      var a = state.animT * 0.5 + idx * 1.7;
      parts.comp[i].position.x = 0.9 * Math.sin(a);
      parts.comp[i].position.y = 0.3 + 0.9 * (0.5 + 0.5 * Math.sin(a * 1.3 + idx));
      parts.comp[i].position.z = 0.9 * Math.cos(a);
      idx++;
    }
    idx = 0;
    for (var i = 0; i < parts.other.length; i++) {
      if (!parts.other[i].visible) continue;
      var a = state.animT * 0.5 + idx * 1.7 + 2;
      parts.other[i].position.x = 0.9 * Math.sin(a);
      parts.other[i].position.y = 0.3 + 0.9 * (0.5 + 0.5 * Math.sin(a * 1.3 + idx));
      parts.other[i].position.z = 0.9 * Math.cos(a);
      idx++;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    C.setLabel(lab, parts.label, 'w = ' + fmt(w(), 1) + '%', 0, 2.2, 0, 0.28);
    animate();
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.range('rComp', function (v) { state.mComp = v; update(); });
    C.range('rMix', function (v) { state.mMix = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
