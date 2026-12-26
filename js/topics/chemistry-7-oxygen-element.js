/* Химия 7 — Кислород: элемент и простое вещество. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var state = { type: 'element', temp: 20, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, electrons: [] };
  var graph = null;

  function stateOf(t) {
    if (t < -219) return 'твёрдое';
    if (t < -183) return 'жидкость';
    return 'газ';
  }
  function stateNum(t) {
    if (t < -219) return 0;
    if (t < -183) return 1;
    return 2;
  }

  function update() {
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('lvWhat')) $('lvWhat').textContent = state.type === 'element' ? 'атом O (Z=8)' : 'молекула O₂';
    if ($('lvFormula')) $('lvFormula').textContent = state.type === 'element' ? 'O' : 'O₂';
    if ($('lvState')) $('lvState').textContent = stateOf(state.temp);
    if ($('lvUse')) $('lvUse').textContent = state.type === 'element' ? 'входит в состав веществ' : 'дыхание, горение';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var g = C.frame(ctx, w, h, { c: c, xMin: -250, xMax: 50, xStep: 50, yMin: 0, yMax: 2, xLabel: 'T, °C', yLabel: 'состояние O₂', yFmt: function (v) { return v === 0 ? 'тв.' : v === 1 ? 'жидк.' : 'газ'; } });
    if (g.plotW <= 10) return;
    // step at -219 and -183
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(-250), g.yOf(0));
    ctx.lineTo(g.xOf(-219), g.yOf(0));
    ctx.lineTo(g.xOf(-219), g.yOf(1));
    ctx.lineTo(g.xOf(-183), g.yOf(1));
    ctx.lineTo(g.xOf(-183), g.yOf(2));
    ctx.lineTo(g.xOf(50), g.yOf(2));
    ctx.stroke();
    C.point(ctx, g, g.xOf(state.temp), g.yOf(stateNum(state.temp)), stateOf(state.temp), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.5, 0] });
    if (!lab) return;
    // atom
    parts.nucleus = lab.addSphere({ radius: 0.3, color: 0xef4444, x: -1.5, y: 0.5 });
    var ringR = [0.9, 1.4];
    var caps = [2, 6];
    var ei = 0;
    for (var sh = 0; sh < 2; sh++) {
      for (var k = 0; k < caps[sh]; k++) {
        var ang = (k / caps[sh]) * Math.PI * 2;
        var r = ringR[sh];
        var e = lab.addSphere({ radius: 0.1, color: 0x3b82f6, x: -1.5 + Math.cos(ang) * r, y: 0.5, z: Math.sin(ang) * r });
        parts.electrons.push({ mesh: e, r: r, base: ang, cx: -1.5, speed: 1.0 - sh * 0.3 });
        ei++;
      }
      // ring
      var pts = [];
      for (var i = 0; i <= 40; i++) { var a = i / 40 * Math.PI * 2; pts.push([-1.5 + Math.cos(a) * r, 0.5, Math.sin(a) * r]); }
      lab.addLine(pts, { color: 0x94a3b8, opacity: 0.4 });
    }
    // molecule O2
    parts.o2a = lab.addSphere({ radius: 0.4, color: 0xef4444, x: 1.2, y: 0.5 });
    parts.o2b = lab.addSphere({ radius: 0.4, color: 0xef4444, x: 2.2, y: 0.5 });
    parts.o2bond = lab.addCylinder({ radius: 0.1, height: 1.0, color: 0x94a3b8, x: 1.7, y: 0.5, rz: 1.57 });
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
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      var a = e.base + state.animT * e.speed;
      e.mesh.position.x = e.cx + Math.cos(a) * e.r;
      e.mesh.position.z = Math.sin(a) * e.r;
    }
    if (state.type === 'substance') {
      parts.o2a.rotation.y += 0.01;
      parts.o2b.rotation.y += 0.01;
      parts.o2a.position.y = 0.5 + 0.05 * Math.sin(state.animT * 2);
      parts.o2b.position.y = 0.5 + 0.05 * Math.sin(state.animT * 2 + 1);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var showAtom = state.type === 'element';
    parts.nucleus.visible = showAtom;
    for (var i = 0; i < parts.electrons.length; i++) parts.electrons[i].mesh.visible = showAtom;
    parts.o2a.visible = !showAtom;
    parts.o2b.visible = !showAtom;
    parts.o2bond.visible = !showAtom;
    state.animT = 0;
    animate();
    C.setLabel(lab, parts.label, state.type === 'element' ? 'атом O' : 'молекула O₂', 0, 2.0, 0, 0.28);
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
