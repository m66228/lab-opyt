/* Химия 7 — Методы разделения смесей. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { method: 'settling', time: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, particles: [], steam: [], drops: [] };
  var graph = null;

  function progress() {
    var dur = Math.max(0.5, state.time);
    return Math.min(1, state.animT / dur);
  }

  var INFO = {
    settling: { what: 'смесь песка и воды', basis: 'разная плотность', result: 'осадок на дне' },
    filtering: { what: 'смесь песка и воды', basis: 'разный размер частиц', result: 'фильтрат и осадок' },
    evaporating: { what: 'раствор соли в воде', basis: 'разная летучесть', result: 'соль на дне' },
    distillation: { what: 'смесь спирта и воды', basis: 'разная t кипения', result: 'разделённые жидкости' }
  };

  function update() {
    if ($('rTimeOut')) $('rTimeOut').textContent = fmt(state.time, 1) + ' с';
    var info = INFO[state.method];
    if ($('lvMethod')) $('lvMethod').textContent = state.method;
    if ($('lvWhat')) $('lvWhat').textContent = info.what;
    if ($('lvBasis')) $('lvBasis').textContent = info.basis;
    if ($('lvResult')) $('lvResult').textContent = info.result;
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var dur = Math.max(0.5, state.time);
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: dur, xStep: dur / 4 || 1, yMin: 0, yMax: 1, xLabel: 't, с', yLabel: 'доля выделенного' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 0, dur, function (t) { return t / dur; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(Math.min(state.animT, dur)), g.yOf(progress()), 'p=' + fmt(progress(), 2), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    // settling
    parts.settleBeaker = lab.addCylinder({ radius: 1.0, height: 2.0, color: 0x94a3b8, y: 1.0, opacity: 0.2, transparent: true, openEnded: true });
    parts.settleLiquid = lab.addCylinder({ radius: 0.9, height: 1.2, color: 0x60a5fa, y: 0.6, opacity: 0.45, transparent: true });
    for (var i = 0; i < 25; i++) parts.particles.push(lab.addSphere({ radius: 0.07, color: 0x9ca3af, x: 0, y: 1.0, z: 0 }));
    // filtering
    parts.funnel = lab.addCone({ radius: 1.1, height: 1.2, color: 0x94a3b8, y: 1.6, opacity: 0.25, transparent: true, openEnded: true });
    parts.filterPaper = lab.addCylinder({ radius: 0.95, height: 0.05, color: 0xfef3c7, y: 1.0 });
    parts.filtBeaker = lab.addCylinder({ radius: 0.9, height: 1.6, color: 0x94a3b8, y: -0.2, opacity: 0.2, transparent: true, openEnded: true });
    parts.filtLiquid = lab.addCylinder({ radius: 0.8, height: 0.6, color: 0x60a5fa, y: -0.6, opacity: 0.45, transparent: true });
    // evaporating
    parts.dish = lab.addCylinder({ radius: 1.2, height: 0.25, color: 0x94a3b8, y: 0.12 });
    parts.dishLiquid = lab.addCylinder({ radius: 1.0, height: 0.3, color: 0x60a5fa, y: 0.35, opacity: 0.5, transparent: true });
    parts.salt = lab.addCylinder({ radius: 0.9, height: 0.08, color: 0xf8fafc, y: 0.2 });
    for (var j = 0; j < 18; j++) parts.steam.push(lab.addSphere({ radius: 0.05, color: 0xe2e8f0, x: 0, y: 0.5, z: 0, opacity: 0.6, transparent: true }));
    // distillation
    parts.flask = lab.addSphere({ radius: 0.8, color: 0x94a3b8, y: 0.8, opacity: 0.2, transparent: true });
    parts.neck = lab.addCylinder({ radius: 0.18, height: 1.0, color: 0x94a3b8, y: 1.7, opacity: 0.2, transparent: true });
    parts.tube = lab.addCylinder({ radius: 0.12, height: 2.4, color: 0x94a3b8, x: 1.4, y: 1.7, rz: 1.3, opacity: 0.2, transparent: true });
    parts.cond = lab.addCylinder({ radius: 0.35, height: 1.2, color: 0x94a3b8, x: 2.2, y: 1.4, opacity: 0.15, transparent: true });
    parts.distFlask = lab.addCylinder({ radius: 0.5, height: 0.8, color: 0x94a3b8, x: 2.2, y: 0.6, opacity: 0.2, transparent: true, openEnded: true });
    parts.distLiquid = lab.addCylinder({ radius: 0.42, height: 0.1, color: 0x60a5fa, x: 2.2, y: 0.25, opacity: 0.6, transparent: true });
    for (var d = 0; d < 12; d++) parts.drops.push(lab.addSphere({ radius: 0.05, color: 0x60a5fa, x: 2.2, y: 1.0, z: 0, opacity: 0.85, transparent: true }));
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
    // hide all method groups first
    var groups = {
      settling: [parts.settleBeaker, parts.settleLiquid].concat(parts.particles),
      filtering: [parts.funnel, parts.filterPaper, parts.filtBeaker, parts.filtLiquid],
      evaporating: [parts.dish, parts.dishLiquid, parts.salt].concat(parts.steam),
      distillation: [parts.flask, parts.neck, parts.tube, parts.cond, parts.distFlask, parts.distLiquid].concat(parts.drops)
    };
    for (var k in groups) {
      var show = k === state.method;
      for (var i = 0; i < groups[k].length; i++) if (groups[k][i]) groups[k][i].visible = show;
    }
    if (state.method === 'settling') {
      for (var i = 0; i < parts.particles.length; i++) {
        var pp = parts.particles[i];
        var ang = i * 0.8;
        pp.position.x = 0.6 * Math.sin(ang);
        pp.position.z = 0.6 * Math.cos(ang);
        pp.position.y = 1.3 - 1.0 * p + 0.05 * Math.sin(state.animT * 3 + i);
      }
    } else if (state.method === 'filtering') {
      parts.filtLiquid.scale.y = 0.4 + 0.8 * p;
      parts.filtLiquid.position.y = -0.8 + 0.4 * p;
    } else if (state.method === 'evaporating') {
      parts.dishLiquid.scale.y = Math.max(0.05, 1 - p);
      parts.dishLiquid.position.y = 0.2 + 0.15 * (1 - p);
      parts.salt.visible = p > 0.6;
      for (var i = 0; i < parts.steam.length; i++) {
        var s = parts.steam[i];
        s.visible = p > 0.1;
        var a = state.animT * 1.2 + i;
        s.position.x = 0.6 * Math.sin(a);
        s.position.z = 0.6 * Math.cos(a);
        s.position.y = 0.5 + 1.2 * ((state.animT * 0.4 + i * 0.1) % 1);
      }
    } else if (state.method === 'distillation') {
      parts.distLiquid.scale.y = 0.3 + 1.2 * p;
      for (var i = 0; i < parts.drops.length; i++) {
        var dr = parts.drops[i];
        dr.visible = p > 0.2;
        var t = (state.animT * 0.6 + i * 0.08) % 1;
        dr.position.x = 2.2;
        dr.position.z = 0;
        dr.position.y = 1.1 - 0.85 * t;
      }
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, state.method, 0, 2.5, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selMethod', function (v) { state.method = v; update(); });
    C.range('rTime', function (v) { state.time = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
