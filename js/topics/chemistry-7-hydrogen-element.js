/* Химия 7 — Водород: элемент и простое вещество. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { type: 'element', temp: -200, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, electron: null };
  var graph = null;

  function stateOf(t) {
    if (t < -259) return 'твёрдое';
    if (t < -253) return 'жидкость';
    return 'газ';
  }
  function stateNum(t) {
    if (t < -259) return 0;
    if (t < -253) return 1;
    return 2;
  }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('lvWhat')) $('lvWhat').textContent = state.type === 'element' ? 'атом H (Z=1)' : 'молекула H₂';
    if ($('lvFormula')) $('lvFormula').textContent = state.type === 'element' ? 'H' : 'H₂';
    if ($('lvState')) $('lvState').textContent = stateOf(state.temp);
    if ($('lvProp')) $('lvProp').textContent = state.type === 'element' ? 'Ar = 1' : 'самый лёгкий газ';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: -260, xMax: 0, xStep: 50, yMin: 0, yMax: 2, xLabel: 'T, °C', yLabel: 'состояние H₂', yFmt: function (v) { return v === 0 ? 'тв.' : v === 1 ? 'жидк.' : 'газ'; } });
    if (g.plotW <= 10) return;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(-260), g.yOf(0));
    ctx.lineTo(g.xOf(-259), g.yOf(0));
    ctx.lineTo(g.xOf(-259), g.yOf(1));
    ctx.lineTo(g.xOf(-253), g.yOf(1));
    ctx.lineTo(g.xOf(-253), g.yOf(2));
    ctx.lineTo(g.xOf(0), g.yOf(2));
    ctx.stroke();
    C.point(ctx, g, g.xOf(state.temp), g.yOf(stateNum(state.temp)), stateOf(state.temp), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.5, 0] });
    if (!lab) return;
    // atom
    parts.nucleus = lab.addSphere({ radius: 0.25, color: 0xef4444, x: -1.5, y: 0.5 });
    parts.electron = lab.addSphere({ radius: 0.1, color: 0x3b82f6, x: -0.6, y: 0.5 });
    var pts = [];
    for (var i = 0; i <= 40; i++) { var a = i / 40 * Math.PI * 2; pts.push([-1.5 + Math.cos(a) * 0.9, 0.5, Math.sin(a) * 0.9]); }
    lab.addLine(pts, { color: 0x94a3b8, opacity: 0.4 });
    // molecule H2
    parts.h2a = lab.addSphere({ radius: 0.25, color: 0x3b82f6, x: 1.2, y: 0.5 });
    parts.h2b = lab.addSphere({ radius: 0.25, color: 0x3b82f6, x: 2.0, y: 0.5 });
    parts.h2bond = lab.addCylinder({ radius: 0.07, height: 0.8, color: 0x94a3b8, x: 1.6, y: 0.5, rz: 1.57 });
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
    if (parts.electron) {
      var a = state.animT * 2;
      parts.electron.position.x = -1.5 + Math.cos(a) * 0.9;
      parts.electron.position.z = Math.sin(a) * 0.9;
    }
    if (state.type === 'substance') {
      parts.h2a.rotation.y += 0.01;
      parts.h2b.rotation.y += 0.01;
      parts.h2a.position.y = 0.5 + 0.05 * Math.sin(state.animT * 2);
      parts.h2b.position.y = 0.5 + 0.05 * Math.sin(state.animT * 2 + 1);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var showAtom = state.type === 'element';
    parts.nucleus.visible = showAtom;
    parts.electron.visible = showAtom;
    parts.h2a.visible = !showAtom;
    parts.h2b.visible = !showAtom;
    parts.h2bond.visible = !showAtom;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, state.type === 'element' ? 'атом H' : 'молекула H₂', 0, 2.0, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selType', function (v) { state.type = v; update(); });
    C.range('rTemp', function (v) { state.temp = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
