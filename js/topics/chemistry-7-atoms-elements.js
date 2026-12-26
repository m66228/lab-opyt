/* Химия 7 — Атомы. Химические элементы. Символы. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var ELEMS = {
    H: { name: 'водород', sym: 'H', z: 1 },
    O: { name: 'кислород', sym: 'O', z: 8 },
    C: { name: 'углерод', sym: 'C', z: 6 },
    Na: { name: 'натрий', sym: 'Na', z: 11 },
    Fe: { name: 'железо', sym: 'Fe', z: 26 }
  };
  var state = { el: 'H', z: 1, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, electrons: [] };
  var graph = null;

  function shells(z) {
    var caps = [2, 8, 8, 8];
    var res = [], rem = z;
    for (var i = 0; i < caps.length && rem > 0; i++) {
      var n = Math.min(caps[i], rem);
      res.push(n); rem -= n;
    }
    if (rem > 0) res.push(rem);
    return res;
  }

  function update() {
    if ($('rZOut')) $('rZOut').textContent = fmt(state.z, 0);
    var e = ELEMS[state.el];
    if (e && e.z === state.z) {
      if ($('lvEl')) $('lvEl').textContent = e.name;
      if ($('lvSym')) $('lvSym').textContent = e.sym;
    } else {
      if ($('lvEl')) $('lvEl').textContent = 'элемент Z=' + state.z;
      if ($('lvSym')) $('lvSym').textContent = '—';
    }
    if ($('lvP')) $('lvP').textContent = fmt(state.z, 0);
    if ($('lvE')) $('lvE').textContent = fmt(state.z, 0);
    if ($('lvShells')) $('lvShells').textContent = shells(state.z).join(', ');
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var sh = shells(state.z);
    var g = C.frame(ctx, w, h, { c: c, xMin: 0, xMax: 4, xStep: 1, yMin: 0, yMax: 8, xLabel: 'оболочка', yLabel: 'электронов', xFmt: function (v) { return v === 1 ? 'K' : v === 2 ? 'L' : v === 3 ? 'M' : v === 4 ? 'N' : ''; } });
    if (g.plotW <= 10) return;
    for (var i = 0; i < sh.length; i++) {
      var x = i + 1;
      var bw = 0.6;
      ctx.fillStyle = c.accent;
      ctx.fillRect(g.xOf(x) - bw * g.plotW / 8, g.yOf(sh[i]), bw * g.plotW / 4, g.yOf(0) - g.yOf(sh[i]));
    }
    C.formula(ctx, g, 'Z = ' + state.z, c.strong);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0, 0] });
    if (!lab) return;
    parts.nucleus = lab.addSphere({ radius: 0.35, color: 0xef4444, x: 0, y: 0, z: 0 });
    // electron orbits: create up to 26 electrons with ring radii
    var caps = [2, 8, 8, 8];
    var ringR = [1.0, 1.7, 2.4, 3.1];
    var ei = 0;
    for (var shell = 0; shell < caps.length; shell++) {
      for (var k = 0; k < caps[shell]; k++) {
        if (ei >= 26) break;
        var ang = (k / caps[shell]) * Math.PI * 2;
        var r = ringR[shell];
        var e = lab.addSphere({ radius: 0.12, color: 0x3b82f6, x: Math.cos(ang) * r, y: 0, z: Math.sin(ang) * r });
        parts.electrons.push({ mesh: e, shell: shell, baseAng: ang, r: r, speed: 1.2 - shell * 0.2 });
        ei++;
      }
    }
    // orbit rings
    for (var s = 0; s < 4; s++) {
      var rr = ringR[s];
      var segs = 48;
      var pts = [];
      for (var i = 0; i <= segs; i++) {
        var a = i / segs * Math.PI * 2;
        pts.push([Math.cos(a) * rr, 0, Math.sin(a) * rr]);
      }
      lab.addLine(pts, { color: 0x94a3b8, opacity: 0.4 });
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
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      e.mesh.visible = i < state.z;
      if (!e.mesh.visible) continue;
      var a = e.baseAng + state.animT * e.speed;
      e.mesh.position.x = Math.cos(a) * e.r;
      e.mesh.position.z = Math.sin(a) * e.r;
      e.mesh.position.y = 0.15 * Math.sin(a * 2 + i);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
    C.setLabel(lab, parts.label, 'Z = ' + state.z, 0, 3.6, 0, 0.28);
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selEl', function (v) {
      state.el = v;
      var e = ELEMS[v];
      if (e) { state.z = e.z; if ($('rZ')) $('rZ').value = e.z; }
      update();
    });
    C.range('rZ', function (v) { state.z = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
