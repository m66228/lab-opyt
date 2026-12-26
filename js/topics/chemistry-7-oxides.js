/* Химия 7 — Оксиды. Переменная валентность. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var NAMES = { C: 'углерода', S: 'серы', Cu: 'меди', Ca: 'кальция' };
  var COL = { C: 0x22c55e, S: 0xfbbf24, Cu: 0xef4444, Ca: 0x94a3b8 };
  var state = { el: 'C', val: 4, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, oxygens: [] };
  var graph = null;

  function oCount() { return state.val / 2; }
  function formula() {
    var n = oCount();
    return state.el + (n > 1 ? 'O' + (n > 1 ? n : '') : 'O');
  }
  function name() {
    return 'оксид ' + NAMES[state.el] + '(' + fmt(state.val, 0) + ')';
  }

  function update() {
    if ($('rValOut')) $('rValOut').textContent = fmt(state.val, 0);
    if ($('lvFormula')) $('lvFormula').textContent = formula();
    if ($('lvName')) $('lvName').textContent = name();
    if ($('lvOVal')) $('lvOVal').textContent = 'II';
    if ($('lvRule')) $('lvRule').textContent = 'валентность элемента ' + fmt(state.val, 0) + ', кислорода II';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: 1, xMax: 4, xStep: 1, yMin: 0, yMax: 6, xLabel: 'число атомов O', yLabel: 'валентность' });
    if (g.plotW <= 10) return;
    C.curve(ctx, g, 1, 3, function (x) { return x * 2; }, c.accent, 2.5);
    C.point(ctx, g, g.xOf(oCount()), g.yOf(state.val), 'V=' + fmt(state.val, 0), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.5, 0] });
    if (!lab) return;
    parts.central = lab.addSphere({ radius: 0.5, color: COL[state.el] || 0x94a3b8, x: 0, y: 0.5 });
    for (var i = 0; i < 3; i++) {
      var ang = (i / 3) * Math.PI * 2;
      var mesh = lab.addSphere({ radius: 0.3, color: 0xef4444, x: Math.cos(ang) * 1.4, y: 0.5, z: Math.sin(ang) * 1.4 });
      var line = lab.addLine([[0, 0.5, 0], [Math.cos(ang) * 1.4, 0.5, Math.sin(ang) * 1.4]], { color: 0x94a3b8 });
      parts.oxygens.push({ mesh: mesh, line: line, ang: ang });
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
    var n = oCount();
    for (var i = 0; i < parts.oxygens.length; i++) {
      var o = parts.oxygens[i];
      o.mesh.visible = i < n;
      o.line.visible = i < n;
      if (o.mesh.visible) {
        var pulse = 1 + 0.06 * Math.sin(state.animT * 2 + i);
        o.mesh.scale.setScalar(pulse);
        o.mesh.position.x = Math.cos(o.ang) * (1.4 + 0.05 * Math.sin(state.animT * 1.5 + i));
        o.mesh.position.z = Math.sin(o.ang) * (1.4 + 0.05 * Math.sin(state.animT * 1.5 + i));
      }
    }
    parts.central.material.color.setHex(COL[state.el] || 0x94a3b8);
    parts.central.rotation.y += 0.01;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, formula(), 0, 2.2, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selEl', function (v) { state.el = v; update(); });
    C.range('rVal', function (v) { state.val = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
