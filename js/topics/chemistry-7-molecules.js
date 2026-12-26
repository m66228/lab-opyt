/* Химия 7 — Молекулы. Простые и сложные вещества. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var DATA = {
    O2: { formula: 'O₂', cls: 'простое', comp: '2 атома O', count: 2, atoms: [{ el: 'O', n: 2 }] },
    H2O: { formula: 'H₂O', cls: 'сложное', comp: '2 H + 1 O', count: 3, atoms: [{ el: 'H', n: 2 }, { el: 'O', n: 1 }] },
    CO2: { formula: 'CO₂', cls: 'сложное', comp: '1 C + 2 O', count: 3, atoms: [{ el: 'C', n: 1 }, { el: 'O', n: 2 }] }
  };
  var state = { sub: 'O2', running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, groups: {} };
  var graph = null;

  function cur() { return DATA[state.sub]; }

  function update() {
    var d = cur();
    if ($('lvFormula')) $('lvFormula').textContent = d.formula;
    if ($('lvClass')) $('lvClass').textContent = d.cls;
    if ($('lvComp')) $('lvComp').textContent = d.comp;
    if ($('lvCount')) $('lvCount').textContent = fmt(d.count, 0);
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var d = cur();
    var n = d.atoms.length;
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: n + 1, xStep: 1, yMin: 0, yMax: 3, xLabel: 'элемент', yLabel: 'атомов' });
    if (g.plotW <= 10) return;
    for (var i = 0; i < n; i++) {
      var x = i + 1;
      ctx.fillStyle = c.accent;
      ctx.fillRect(g.xOf(x) - 12, g.yOf(d.atoms[i].n), 24, g.yOf(0) - g.yOf(d.atoms[i].n));
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(d.atoms[i].el, g.xOf(x), g.yOf(0) + 6);
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.5, 0] });
    if (!lab) return;
    // O2
    var gO2 = lab.addSphere({ radius: 0.35, color: 0xef4444, x: -0.5, y: 0.5 });
    var gO2b = lab.addSphere({ radius: 0.35, color: 0xef4444, x: 0.5, y: 0.5 });
    var bondO2 = lab.addCylinder({ radius: 0.08, height: 1.0, color: 0x94a3b8, x: 0, y: 0.5, rz: 1.57 });
    parts.groups.O2 = [gO2, gO2b, bondO2];
    // H2O
    var o = lab.addSphere({ radius: 0.38, color: 0xef4444, x: 0, y: 0.6 });
    var h1 = lab.addSphere({ radius: 0.22, color: 0x3b82f6, x: -0.7, y: 0.1, z: 0.2 });
    var h2 = lab.addSphere({ radius: 0.22, color: 0x3b82f6, x: 0.7, y: 0.1, z: 0.2 });
    parts.groups.H2O = [o, h1, h2];
    // CO2
    var c = lab.addSphere({ radius: 0.3, color: 0x22c55e, x: 0, y: 0.5 });
    var oL = lab.addSphere({ radius: 0.3, color: 0xef4444, x: -1.0, y: 0.5 });
    var oR = lab.addSphere({ radius: 0.3, color: 0xef4444, x: 1.0, y: 0.5 });
    parts.groups.CO2 = [c, oL, oR];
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
    var g = parts.groups[state.sub];
    for (var i = 0; i < g.length; i++) {
      g[i].rotation.y += 0.01;
      var j = 0.03 * Math.sin(state.animT * 3 + i);
      g[i].position.y += j * 0.1;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    for (var k in parts.groups) {
      var show = k === state.sub;
      for (var i = 0; i < parts.groups[k].length; i++) parts.groups[k][i].visible = show;
    }
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, cur().formula + ' · ' + cur().cls, 0, 1.8, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selSub', function (v) { state.sub = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
