/* Физика 11 — Интерференция. Двухщелевая схема, Δx = λL/d. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { lam: 500, d: 0.5, L: 1.0, mode: 'двухщелевая', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, fringes: [] };
  var graph = null;
  var NFR = 51;

  function dxmm() { return state.lam * state.L / state.d * 1e-3; } // ширина полосы, мм

  function drawGraph(ctx, w, h, c) {
    var dx = dxmm();
    var xMax = 3 * dx;
    var g = P.frame(ctx, w, h, { c: c, xMin: -xMax, xMax: xMax, xStep: dx, yMin: 0, yMax: 1, yStep: 0.25, xLabel: 'x, мм', yLabel: 'I', xFmt: function (v) { return fmt(v, dx < 1 ? 1 : 0); }, yFmt: function (v) { return fmt(v, 1); } });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, -xMax, xMax, function (x) {
      var ph = Math.PI * x / dx;
      var co = Math.cos(ph);
      return co * co;
    }, c.accent, 2.5, 260);
    P.formula(ctx, g, 'Δx = λL/d = ' + fmt(dx, 3) + ' мм', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.lam, 0);
    if ($('bOut')) $('bOut').textContent = fmt(state.d, 2);
    if ($('cOut')) $('cOut').textContent = fmt(state.L, 2);
    if ($('result')) {
      var dx = dxmm();
      $('result').textContent = 'Δx = λL/d = ' + fmt(state.lam, 0) + ' нм · ' + fmt(state.L, 2) +
        ' м / ' + fmt(state.d, 2) + ' мм = ' + fmt(dx, 3) + ' мм = ' + fmt(dx * 1e-3, 6) + ' м';
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.25, phi: 1.25, target: [0, 0, 0] });
    if (!lab) return;
    parts.src = lab.addSphere({ radius: 0.18, color: 0xfbbf24, emissive: 0xf59e0b, x: 0, y: 0, z: -3 });
    parts.plate = lab.addBox({ width: 1.8, height: 1.8, depth: 0.06, color: 0x64748b, x: 0, y: 0, z: -1, opacity: 0.3, transparent: true });
    parts.slit1 = lab.addBox({ width: 0.05, height: 0.5, depth: 0.15, color: 0x0f172a, x: -0.2, y: 0, z: -1 });
    parts.slit2 = lab.addBox({ width: 0.05, height: 0.5, depth: 0.15, color: 0x0f172a, x: 0.2, y: 0, z: -1 });
    parts.screen = lab.addBox({ width: 3, height: 2.4, depth: 0.08, color: 0xe2e8f0, x: 0, y: 0, z: 3, opacity: 0.8 });
    var i;
    for (i = 0; i < NFR; i++) {
      parts.fringes.push(lab.addBox({ width: 0.05, height: 2.1, depth: 0.04, color: 0xef4444, emissive: 0x991b1b, x: 0, y: 0, z: 3.05 }));
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate();
    });
    applyScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var p = 0.5 + 0.5 * Math.sin(state.animT * 4);
    if (parts.src.material) parts.src.material.emissiveIntensity = 0.6 + p;
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var dx = dxmm();
    var spacing = P.clamp(dx * 0.5, 0.05, 1.2);
    var i, n, pos;
    for (i = 0; i < NFR; i++) {
      n = i - Math.floor(NFR / 2);
      pos = n * spacing;
      var b = parts.fringes[i];
      b.position.set(pos, 0, 3.05);
      b.visible = Math.abs(pos) <= 1.45;
    }
    P.setLabel(lab, parts.label, 'λ = ' + fmt(state.lam, 0) + ' нм, d = ' + fmt(state.d, 2) + ' мм, Δx = ' + fmt(dx, 3) + ' мм', 0, 1.8, 0, 0.28);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.lam = v; update(); });
    P.range('bRange', function (v) { state.d = v; update(); });
    P.range('cRange', function (v) { state.L = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
