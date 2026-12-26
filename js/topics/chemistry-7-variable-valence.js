/* Химия 7 — Элементы с переменной валентностью. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var ELS = {
    S: { name: 'сера', color: 0xf59e0b, vals: [2, 4, 6] },
    C: { name: 'углерод', color: 0x22c55e, vals: [2, 4] },
    Cu: { name: 'медь', color: 0xb45309, vals: [1, 2] },
    Fe: { name: 'железо', color: 0x9ca3af, vals: [2, 3] },
    N: { name: 'азот', color: 0x3b82f6, vals: [2, 4] }
  };
  var state = { el: 'S', val: 4, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, oxygens: [] };
  var graph = null;

  function curEl() { return ELS[state.el]; }
  function oCount() { return state.val / 2; } // simplified for these elements
  function formula() {
    var n = oCount();
    if (n === 1) return state.el + 'O';
    return state.el + 'O' + (n > 1 ? (n === 2 ? '₂' : n === 3 ? '₃' : n) : '');
  }
  function name() {
    var roman = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 6: 'VI' };
    return 'оксид ' + ELS[state.el].name + '(' + (roman[state.val] || state.val) + ')';
  }

  function update() {
    if ($('rValOut')) $('rValOut').textContent = fmt(state.val, 0);
    if ($('lvFormula')) $('lvFormula').textContent = formula();
    if ($('lvName')) $('lvName').textContent = name();
    if ($('lvVal')) $('lvVal').textContent = fmt(state.val, 0);
    if ($('lvOCount')) $('lvOCount').textContent = fmt(oCount(), 0) + ' атома O';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var d = curEl();
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 7, xStep: 1, yMin: 0, yMax: 4, xLabel: 'валентность', yLabel: 'атомов O' });
    if (g.plotW <= 10) return;
    // possible valences
    for (var i = 0; i < d.vals.length; i++) {
      var v = d.vals[i];
      ctx.fillStyle = c.accent;
      ctx.fillRect(g.xOf(v) - 10, g.yOf(v / 2), 20, g.yOf(0) - g.yOf(v / 2));
    }
    C.point(ctx, g, g.xOf(state.val), g.yOf(oCount()), 'O=' + fmt(oCount(), 0), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.6, 0] });
    if (!lab) return;
    parts.center = lab.addSphere({ radius: 0.35, color: curEl().color, x: 0, y: 0.6 });
    for (var i = 0; i < 3; i++) {
      var a = i * (Math.PI * 2 / 3);
      parts.oxygens.push(lab.addSphere({ radius: 0.22, color: 0xef4444, x: Math.cos(a) * 1.1, y: 0.6, z: Math.sin(a) * 1.1, opacity: 0.9, transparent: true }));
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
    parts.center.material.color.setHex(curEl().color);
    var n = oCount();
    for (var i = 0; i < parts.oxygens.length; i++) {
      parts.oxygens[i].visible = i < n;
      if (!parts.oxygens[i].visible) continue;
      var a = state.animT * 0.6 + i * (Math.PI * 2 / Math.max(1, n));
      var r = 1.1;
      parts.oxygens[i].position.x = Math.cos(a) * r;
      parts.oxygens[i].position.z = Math.sin(a) * r;
      parts.oxygens[i].position.y = 0.6 + 0.05 * Math.sin(state.animT * 2 + i);
    }
    parts.center.rotation.y += 0.01;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, formula(), 0, 2.0, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selEl', function (v) { state.el = v; state.val = ELS[v].vals[0]; if ($('rVal')) $('rVal').value = state.val; update(); });
    C.range('rVal', function (v) { var vals = curEl().vals; state.val = vals.reduce(function (a, b) { return Math.abs(b - v) < Math.abs(a - v) ? b : a; }); if ($('rVal')) $('rVal').value = state.val; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
