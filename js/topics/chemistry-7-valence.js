/* Химия 7 — Валентность. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var COL = { H: 0x3b82f6, O: 0xef4444, C: 0x22c55e, N: 0x8b5cf6, Na: 0xf59e0b, Cl: 0x22c55e };
  var RAD = { H: 0.2, O: 0.32, C: 0.3, N: 0.3, Na: 0.35, Cl: 0.35 };
  var MOLS = {
    H2O: { formula: 'H₂O', val: 'H(I), O(II)', bonds: 2, els: [{ el: 'H', v: 1 }, { el: 'O', v: 2 }],
      atoms: [{ el: 'O', pos: [0, 0.6, 0] }, { el: 'H', pos: [-0.7, 0.1, 0.2] }, { el: 'H', pos: [0.7, 0.1, 0.2] }],
      bonds: [[0, 1], [0, 2]] },
    CH4: { formula: 'CH₄', val: 'C(IV), H(I)', bonds: 4, els: [{ el: 'C', v: 4 }, { el: 'H', v: 1 }],
      atoms: [{ el: 'C', pos: [0, 0.6, 0] }, { el: 'H', pos: [0.9, 0.1, 0.6] }, { el: 'H', pos: [-0.9, 0.1, 0.6] }, { el: 'H', pos: [0.9, 0.1, -0.6] }, { el: 'H', pos: [-0.9, 0.1, -0.6] }],
      bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
    NaCl: { formula: 'NaCl', val: 'Na(I), Cl(I)', bonds: 1, els: [{ el: 'Na', v: 1 }, { el: 'Cl', v: 1 }],
      atoms: [{ el: 'Na', pos: [-0.8, 0.5, 0] }, { el: 'Cl', pos: [0.8, 0.5, 0] }],
      bonds: [[0, 1]] },
    NH3: { formula: 'NH₃', val: 'N(III), H(I)', bonds: 3, els: [{ el: 'N', v: 3 }, { el: 'H', v: 1 }],
      atoms: [{ el: 'N', pos: [0, 0.6, 0] }, { el: 'H', pos: [0.8, 0.1, 0.6] }, { el: 'H', pos: [-0.8, 0.1, 0.6] }, { el: 'H', pos: [0, 0.1, -0.8] }],
      bonds: [[0, 1], [0, 2], [0, 3]] }
  };
  var state = { sub: 'H2O', running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, groups: {} };
  var graph = null;

  function cur() { return MOLS[state.sub]; }

  function update() {
    var d = cur();
    if ($('lvFormula')) $('lvFormula').textContent = d.formula;
    if ($('lvVal')) $('lvVal').textContent = d.val;
    if ($('lvBonds')) $('lvBonds').textContent = fmt(d.bonds, 0);
    if ($('lvRule')) $('lvRule').textContent = 'сумма валентностей H/O и др. уравновешена';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var d = cur();
    var n = d.els.length;
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: n + 1, xStep: 1, yMin: 0, yMax: 5, xLabel: 'элемент', yLabel: 'валентность' });
    if (g.plotW <= 10) return;
    for (var i = 0; i < n; i++) {
      var x = i + 1;
      ctx.fillStyle = c.accent;
      ctx.fillRect(g.xOf(x) - 12, g.yOf(d.els[i].v), 24, g.yOf(0) - g.yOf(d.els[i].v));
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(d.els[i].el, g.xOf(x), g.yOf(0) + 6);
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
        var mesh = lab.addSphere({ radius: RAD[a.el], color: COL[a.el], x: a.pos[0], y: a.pos[1], z: a.pos[2] });
        grp.push(mesh);
      }
      // bonds as lines
      for (var b = 0; b < d.bonds.length; b++) {
        var i1 = d.bonds[b][0], i2 = d.bonds[b][1];
        var p1 = d.atoms[i1].pos, p2 = d.atoms[i2].pos;
        var line = lab.addLine([[p1[0], p1[1], p1[2]], [p2[0], p2[1], p2[2]]], { color: 0x94a3b8 });
        grp.push(line);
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
      g[i].rotation.y += 0.008;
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
    C.setLabel(lab, parts.label, cur().formula, 0, 1.8, 0, 0.28);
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
