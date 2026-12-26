/* Химия 7 — Кислоты. Соли. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var AR = { H: 1, O: 16, S: 32, Na: 23, Ca: 40, Cl: 35.5 };
  var COL = { H: 0x3b82f6, O: 0xef4444, S: 0xf59e0b, Na: 0x8b5cf6, Ca: 0x94a3b8, Cl: 0x22c55e };
  var RAD = { H: 0.18, O: 0.28, S: 0.32, Na: 0.32, Ca: 0.36, Cl: 0.32 };
  var MOLS = {
    HCl: { formula: 'HCl', cls: 'кислота', comp: 'H + Cl (кислотный остаток)', mr: 36.5, atoms: [{ el: 'H', x: -0.6 }, { el: 'Cl', x: 0.6 }] },
    H2SO4: { formula: 'H₂SO₄', cls: 'кислота', comp: '2 H + SO₄ (остаток)', mr: 98, atoms: [{ el: 'S', x: 0 }, { el: 'O', x: -1.0, y: 0.7 }, { el: 'O', x: 1.0, y: 0.7 }, { el: 'O', x: -0.8, y: -0.5 }, { el: 'O', x: 0.8, y: -0.5 }, { el: 'H', x: -1.6, y: 0.3 }, { el: 'H', x: 1.6, y: 0.3 }] },
    NaCl: { formula: 'NaCl', cls: 'соль', comp: 'Na (металл) + Cl (остаток)', mr: 58.5, atoms: [{ el: 'Na', x: -0.6 }, { el: 'Cl', x: 0.6 }] },
    CaCl2: { formula: 'CaCl₂', cls: 'соль', comp: 'Ca (металл) + 2 Cl (остаток)', mr: 111, atoms: [{ el: 'Ca', x: 0 }, { el: 'Cl', x: -0.9, y: 0.3 }, { el: 'Cl', x: 0.9, y: 0.3 }] }
  };
  var state = { sub: 'HCl', running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, groups: {} };
  var graph = null;

  function cur() { return MOLS[state.sub]; }
  function elCounts(m) {
    var map = {};
    for (var i = 0; i < m.atoms.length; i++) map[m.atoms[i].el] = (map[m.atoms[i].el] || 0) + 1;
    return map;
  }

  function update() {
    var d = cur();
    if ($('lvFormula')) $('lvFormula').textContent = d.formula;
    if ($('lvClass')) $('lvClass').textContent = d.cls;
    if ($('lvComp')) $('lvComp').textContent = d.comp;
    if ($('lvMr')) $('lvMr').textContent = fmt(d.mr, 0);
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var d = cur();
    var counts = elCounts(d);
    var els = Object.keys(counts);
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: els.length + 1, xStep: 1, yMin: 0, yMax: 4, xLabel: 'элемент', yLabel: 'атомов' });
    if (g.plotW <= 10) return;
    for (var i = 0; i < els.length; i++) {
      var x = i + 1;
      ctx.fillStyle = c.accent;
      ctx.fillRect(g.xOf(x) - 12, g.yOf(counts[els[i]]), 24, g.yOf(0) - g.yOf(counts[els[i]]));
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(els[i], g.xOf(x), g.yOf(0) + 6);
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.5, 0] });
    if (!lab) return;
    for (var key in MOLS) {
      var d = MOLS[key];
      var grp = [];
      for (var i = 0; i < d.atoms.length; i++) {
        var a = d.atoms[i];
        var mesh = lab.addSphere({ radius: RAD[a.el], color: COL[a.el], x: a.x, y: a.y || 0.5, z: 0 });
        grp.push(mesh);
      }
      parts.groups[key] = grp;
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
    var g = parts.groups[state.sub];
    for (var i = 0; i < g.length; i++) {
      g[i].rotation.y += 0.01;
      g[i].position.y = (g[i].position.y || 0.5) + 0.0;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    for (var key in parts.groups) {
      var show = key === state.sub;
      for (var i = 0; i < parts.groups[key].length; i++) parts.groups[key][i].visible = show;
    }
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, cur().formula + ' · ' + cur().cls, 0, 2.0, 0, 0.28);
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
