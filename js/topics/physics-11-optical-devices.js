/* Физика 11 — Оптические приборы. Микроскоп и телескоп. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { fob: 100, foc: 5, dia: 10, mode: 'микроскоп', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;
  var LTUBE = 25, DNEAR = 25; // длина тубуса и расстояние наилучшего зрения, см

  function gamma() {
    if (state.mode === 'телескоп') return state.fob / state.foc;
    return (LTUBE / state.fob) * (DNEAR / state.foc);
  }
  function gammaOf(fob) {
    if (state.mode === 'телескоп') return fob / state.foc;
    return (LTUBE / fob) * (DNEAR / state.foc);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = 60;
    var g = P.frame(ctx, w, h, { c: c, xMin: 1, xMax: 200, xStep: 40, yMin: 0, yMax: yMax, yStep: 10, xLabel: 'f_об, см', yLabel: 'Γ' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 1, 200, function (f) { return P.clamp(gammaOf(f), 0, yMax); }, c.accent, 2.5, 200);
    P.point(ctx, g, g.xOf(state.fob), g.yOf(P.clamp(gamma(), 0, yMax)), 'Γ = ' + fmt(gamma(), 1), c.accent);
    P.formula(ctx, g, state.mode === 'телескоп' ? 'Γ = f_об / f_ок' : 'Γ = (L/f_об)·(D/f_ок)', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.fob, 1);
    if ($('bOut')) $('bOut').textContent = fmt(state.foc, 1);
    if ($('cOut')) $('cOut').textContent = fmt(state.dia, 1);
    if ($('result')) {
      if (state.mode === 'телескоп') {
        $('result').textContent = 'Телескоп: Γ = f_об/f_ок = ' + fmt(state.fob, 1) + '/' + fmt(state.foc, 1) + ' = ' + fmt(gamma(), 2);
      } else {
        $('result').textContent = 'Микроскоп: Γ = (L/f_об)·(D/f_ок) = (' + LTUBE + '/' + fmt(state.fob, 1) + ')·(' + DNEAR + '/' + fmt(state.foc, 1) + ') = ' + fmt(gamma(), 2);
      }
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.15, target: [0, 0, 0.5] });
    if (!lab) return;
    parts.axis = lab.addLine([[0, 0, -2], [0, 0, 5.5]], { color: 0x94a3b8, opacity: 0.5 });
    parts.obj = lab.addSphere({ radius: 1, color: 0x3b82f6, opacity: 0.32, transparent: true, roughness: 0.2 });
    parts.oc = lab.addSphere({ radius: 1, color: 0x8b5cf6, opacity: 0.32, transparent: true, roughness: 0.2 });
    parts.item = lab.addBox({ width: 0.3, height: 0.4, depth: 0.3, color: 0x22c55e, x: 0, y: 0, z: -1.6 });
    parts.image = lab.addBox({ width: 0.3, height: 0.4, depth: 0.3, color: 0xef4444, x: 0, y: 0, z: 4 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      parts.item.rotation.y += 0.02;
    });
    applyScene();
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var r = 0.3 + state.dia * 0.06;
    var sep = state.mode === 'телескоп' ? 4 : 2;
    parts.obj.position.set(0, 0, 0);
    parts.obj.scale.set(0.22, r, r);
    parts.oc.position.set(0, 0, sep);
    parts.oc.scale.set(0.22, r, r);
    var G = P.clamp(gamma(), 0.3, 3);
    parts.image.position.set(0, 0, sep + 1.4);
    parts.image.scale.set(1, G, 1);
    P.setLabel(lab, parts.label, state.mode + ': Γ = ' + fmt(gamma(), 1) + '×', 0, 1.8, 0, 0.3);
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.fob = v; update(); });
    P.range('bRange', function (v) { state.foc = v; update(); });
    P.range('cRange', function (v) { state.dia = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
