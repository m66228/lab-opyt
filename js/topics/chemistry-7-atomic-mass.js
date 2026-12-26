/* Химия 7 — Относительная атомная масса. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var DATA = [
    { sym: 'H', name: 'водород', ar: 1 },
    { sym: 'C', name: 'углерод', ar: 12 },
    { sym: 'N', name: 'азот', ar: 14 },
    { sym: 'O', name: 'кислород', ar: 16 },
    { sym: 'Na', name: 'натрий', ar: 23 },
    { sym: 'S', name: 'сера', ar: 32 },
    { sym: 'Fe', name: 'железо', ar: 56 },
    { sym: 'Cu', name: 'медь', ar: 64 }
  ];
  var state = { el: 'H', running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false };
  var graph = null;

  function cur() {
    for (var i = 0; i < DATA.length; i++) if (DATA[i].sym === state.el) return DATA[i];
    return DATA[0];
  }

  function update() {
    var d = cur();
    if ($('lvEl')) $('lvEl').textContent = d.name + ' (' + d.sym + ')';
    if ($('lvAr')) $('lvAr').textContent = fmt(d.ar, 0);
    if ($('lvTimes')) $('lvTimes').textContent = 'в ' + fmt(d.ar, 0) + ' раз';
    if ($('lvAbs')) $('lvAbs').textContent = 'm ≈ ' + fmt(d.ar * 1.66e-24, 2) + ' г';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: DATA.length + 1, xStep: 1, yMin: 0, yMax: 70, xLabel: 'элемент', yLabel: 'Ar' });
    if (g.plotW <= 10) return;
    for (var i = 0; i < DATA.length; i++) {
      var x = i + 1;
      var bw = 0.5;
      var col = DATA[i].sym === state.el ? c.accent : 0x94a3b8;
      ctx.fillStyle = typeof col === 'number' ? '#' + col.toString(16).padStart(6, '0') : col;
      ctx.fillRect(g.xOf(x) - bw * 12, g.yOf(DATA[i].ar), bw * 24, g.yOf(0) - g.yOf(DATA[i].ar));
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(DATA[i].sym, g.xOf(x), g.yOf(0) + 6);
    }
    C.formula(ctx, g, 'Ar(' + cur().sym + ') = ' + cur().ar, c.strong);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.8, 0] });
    if (!lab) return;
    parts.ref = lab.addSphere({ radius: 0.5, color: 0x9ca3af, x: -1.8, y: 0.8 });
    parts.sel = lab.addSphere({ radius: 0.5, color: 0x3b82f6, x: 1.8, y: 0.8 });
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
    parts.ref.rotation.y += 0.005;
    parts.sel.rotation.y += 0.008;
    var pulse = 1 + 0.05 * Math.sin(state.animT * 2);
    parts.sel.scale.x = parts.sel.scale.y = parts.sel.scale.z = (Math.pow(cur().ar / 12, 1 / 3)) * pulse;
    parts.ref.scale.setScalar(pulse);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var d = cur();
    parts.sel.material.color.setHex(0x3b82f6);
    parts.sel.scale.setScalar(Math.pow(d.ar / 12, 1 / 3));
    C.setLabel(lab, parts.label, 'Ar = ' + d.ar, 1.8, 2.2, 0, 0.28);
    C.setLabel(lab, parts.label2, 'C = 12', -1.8, 2.2, 0, 0.28);
    animate();
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selEl', function (v) { state.el = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
