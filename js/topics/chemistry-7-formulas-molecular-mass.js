/* Химия 7 — Химические формулы. Относительная молекулярная масса. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var AR = { H: 1, C: 12, O: 16, S: 32 };
  var MOLS = {
    H2O: { formula: 'H₂O', atoms: [{ el: 'H', n: 2, pos: [[-0.6, 0.1, 0.2], [0.6, 0.1, 0.2]] }, { el: 'O', n: 1, pos: [[0, 0.6, 0]] }] },
    CO2: { formula: 'CO₂', atoms: [{ el: 'C', n: 1, pos: [[0, 0.5, 0]] }, { el: 'O', n: 2, pos: [[-1.0, 0.5, 0], [1.0, 0.5, 0]] }] },
    O2: { formula: 'O₂', atoms: [{ el: 'O', n: 2, pos: [[-0.5, 0.5, 0], [0.5, 0.5, 0]] }] },
    H2SO4: { formula: 'H₂SO₄', atoms: [{ el: 'H', n: 2, pos: [[-1.2, 0.2, 0.3], [1.2, 0.2, 0.3]] }, { el: 'S', n: 1, pos: [[0, 0.6, 0]] }, { el: 'O', n: 4, pos: [[-0.6, 1.1, 0], [0.6, 1.1, 0], [-0.6, 0.1, -0.6], [0.6, 0.1, -0.6]] }] }
  };
  var COL = { H: 0x3b82f6, C: 0x22c55e, O: 0xef4444, S: 0xf59e0b };
  var RAD = { H: 0.2, C: 0.3, O: 0.3, S: 0.35 };
  var state = { sub: 'H2O', running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, meshes: [] };
  var graph = null;

  function mr() {
    var m = MOLS[state.sub];
    var total = 0, calc = '';
    for (var i = 0; i < m.atoms.length; i++) {
      var a = m.atoms[i];
      total += AR[a.el] * a.n;
      calc += (i ? ' + ' : '') + a.n + '·' + AR[a.el] + '(' + a.el + ')';
    }
    return { total: total, calc: calc };
  }

  function update() {
    var m = MOLS[state.sub], r = mr();
    if ($('lvFormula')) $('lvFormula').textContent = m.formula;
    if ($('lvCalc')) $('lvCalc').textContent = r.calc + ' = ' + r.total;
    if ($('lvMr')) $('lvMr').textContent = fmt(r.total, 0);
    if ($('lvShare')) $('lvShare').textContent = m.atoms.map(function (a) { return a.el + ' ' + fmt(AR[a.el] * a.n / r.total * 100, 0) + '%'; }).join(', ');
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var m = MOLS[state.sub], r = mr();
    var n = m.atoms.length;
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: n + 1, xStep: 1, yMin: 0, yMax: r.total, xLabel: 'элемент', yLabel: 'вклад в Mr' });
    if (g.plotW <= 10) return;
    for (var i = 0; i < n; i++) {
      var a = m.atoms[i];
      var val = AR[a.el] * a.n;
      var x = i + 1;
      ctx.fillStyle = c.accent;
      ctx.fillRect(g.xOf(x) - 12, g.yOf(val), 24, g.yOf(0) - g.yOf(val));
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(a.el, g.xOf(x), g.yOf(0) + 6);
    }
    C.formula(ctx, g, 'Mr = ' + r.total, c.strong);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.5, 0] });
    if (!lab) return;
    for (var key in MOLS) {
      var m = MOLS[key];
      var grp = [];
      for (var i = 0; i < m.atoms.length; i++) {
        var a = m.atoms[i];
        for (var j = 0; j < a.pos.length; j++) {
          var p = a.pos[j];
          var mesh = lab.addSphere({ radius: RAD[a.el], color: COL[a.el], x: p[0], y: p[1], z: p[2] });
          grp.push(mesh);
        }
      }
      parts.meshes[key] = grp;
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
    var g = parts.meshes[state.sub];
    for (var i = 0; i < g.length; i++) {
      g[i].rotation.y += 0.012;
      var j = 0.02 * Math.sin(state.animT * 2.5 + i);
      g[i].position.y += j * 0.05;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    for (var key in parts.meshes) {
      var show = key === state.sub;
      for (var i = 0; i < parts.meshes[key].length; i++) parts.meshes[key][i].visible = show;
    }
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, MOLS[state.sub].formula, 0, 2.0, 0, 0.28);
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
