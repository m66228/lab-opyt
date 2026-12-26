/* Физика 11 — Формула тонкой линзы. 1/d + 1/f = 1/F. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { d: 30, F: 10, c: 5, mode: 'собирающая', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function Feff() { return state.mode === 'рассеивающая' ? -state.F : state.F; }
  function imgDist(d) { var F = Feff(); return d * F / (d - F); }
  function mag(d) { var f = imgDist(d); return -f / d; }
  function objX() { return -1.6; }

  function drawGraph(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 60, xStep: 10, yMin: -60, yMax: 60, yStep: 20, xLabel: 'd, см', yLabel: 'f, см' });
    if (g.plotW <= 10) return;
    var F = Feff();
    var fn = function (d) { var v = d * F / (d - F); return P.clamp(v, -60, 60); };
    if (F > 0 && F < 60) {
      P.curve(ctx, g, 0.2, F - 0.4, fn, c.accent, 2.5, 100);
      P.curve(ctx, g, F + 0.4, 60, fn, c.accent, 2.5, 140);
      P.seg(ctx, g, F, -60, F, 60, '#ef4444', 1.2);
    } else {
      P.curve(ctx, g, 0.2, 60, fn, c.accent, 2.5, 160);
    }
    var f = imgDist(state.d);
    P.point(ctx, g, g.xOf(state.d), g.yOf(P.clamp(f, -60, 60)), 'f = ' + fmt(f, 1) + ' см', c.accent);
    P.formula(ctx, g, '1/d + 1/f = 1/F', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.d, 1);
    if ($('bOut')) $('bOut').textContent = fmt(state.F, 1);
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 1);
    if ($('result')) {
      var f = imgDist(state.d), G = mag(state.d);
      var kind = f > 0 ? (state.d > state.F ? 'действительное, перевёрнутое' : 'действительное') : 'мнимое, прямое';
      $('result').textContent = 'F = ' + fmt(Feff(), 1) + ' см; f = dF/(d−F) = ' + fmt(state.d, 1) + '·' +
        fmt(Feff(), 1) + '/(' + fmt(state.d, 1) + '−' + fmt(Feff(), 1) + ') = ' + fmt(f, 2) +
        ' см; Γ = −f/d = ' + fmt(G, 2) + ' → ' + kind;
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.4, phi: 1.15, target: [0, 0, 0] });
    if (!lab) return;
    parts.axis = lab.addLine([[-2.6, 0, 0], [2.6, 0, 0]], { color: 0x94a3b8, opacity: 0.6 });
    parts.lens = lab.addSphere({ radius: 1, color: 0x60a5fa, opacity: 0.35, transparent: true, roughness: 0.2, metalness: 0.0 });
    parts.f1 = lab.addSphere({ radius: 0.07, color: 0xef4444, x: -0.5, y: 0, z: 0 });
    parts.f2 = lab.addSphere({ radius: 0.07, color: 0xef4444, x: 0.5, y: 0, z: 0 });
    parts.obj = lab.addBox({ width: 0.28, height: 0.5, depth: 0.14, color: 0x22c55e, x: -1.6, y: 0.35, z: 0 });
    parts.img = lab.addBox({ width: 0.22, height: 0.4, depth: 0.14, color: 0xef4444, x: 0.8, y: -0.3, z: 0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      parts.obj.position.y = 0.35 + 0.03 * Math.sin(state.animT * 3);
    });
    applyScene();
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var f = imgDist(state.d), G = mag(state.d);
    var r = 0.55 + state.c * 0.09;
    parts.lens.scale.set(0.22, r, r);
    if (parts.lens.material) {
      parts.lens.material.color.setHex(state.mode === 'рассеивающая' ? 0xf59e0b : 0x60a5fa);
    }
    var fd = 1.6 * (Feff() / state.d);
    parts.f1.position.set(-fd, 0, 0);
    parts.f2.position.set(fd, 0, 0);
    var imgX = 1.6 * (f / state.d);
    parts.img.position.set(imgX, f > 0 ? -0.35 : 0.35, 0);
    parts.img.scale.set(1, P.clamp(Math.abs(G), 0.15, 2.5), 1);
    P.setLabel(lab, parts.label, state.mode + ': d = ' + fmt(state.d, 1) + ' см, f = ' + fmt(f, 1) + ' см, Γ = ' + fmt(G, 2), 0, 2.4, 0, 0.28);
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.d = v; update(); });
    P.range('bRange', function (v) { state.F = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
