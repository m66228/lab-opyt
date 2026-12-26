/* Физика 11 — Переменный ток. i = I_m·sin(ωt) */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 10.0, b: 50.0, c: 220.0, mode: 'синус', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function omega() { return 2 * Math.PI * Math.max(0.1, state.b); }
  function period() { return 1 / Math.max(0.1, state.b); }
  function iRms() { return state.a / Math.SQRT2; }
  function uRms() { return state.c / Math.SQRT2; }

  function drawGraph(ctx, w, h, c) {
    var T = period(), tMax = T * 3, yM = Math.max(0.1, state.a) * 1.15;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tMax, yMin: -yM, yMax: yM,
      xStep: P.niceStep(tMax / 4), yStep: P.niceStep(2 * yM / 4),
      xLabel: 't, с', yLabel: 'i, А',
      xFmt: function (v) { return fmt(v, 3); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    P.seg(ctx, g, 0, 0, tMax, 0, c.line, 1);
    P.curve(ctx, g, 0, tMax, function (t) { return state.a * Math.sin(omega() * t); }, c.accent, 2.5, 240);
    P.formula(ctx, g, 'i = I_m·sin(ωt), I_m = ' + fmt(state.a, 1) + ' А, ω = ' + fmt(omega(), 1) + ' рад/с', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 1) + ' А';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 1) + ' Гц';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 1) + ' В';
    if ($('result')) $('result').textContent =
      'i = ' + fmt(state.a, 1) + '·sin(' + fmt(omega(), 1) + 't) А; ' +
      'I = I_m/√2 = ' + fmt(iRms(), 2) + ' А; U_д = U/√2 = ' + fmt(uRms(), 1) + ' В';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.0, target: [0, 1.6, 0] });
    if (!lab) return;
    parts.poleN = lab.addBox({ width: 0.8, height: 3.0, depth: 3.0, color: 0xef4444, x: -2.8, y: 1.6, z: 0 });
    parts.poleS = lab.addBox({ width: 0.8, height: 3.0, depth: 3.0, color: 0x3b82f6, x: 2.8, y: 1.6, z: 0 });
    parts.coil = lab.addTorus({ radius: 1.2, tube: 0.14, color: 0xf59e0b, x: 0, y: 1.6, z: 0, ry: Math.PI / 2 });
    parts.needle = lab.addSphere({ radius: 0.3, color: 0x22c55e, x: 0, y: 1.6, z: 3.4 });
    parts.track = lab.addLine([[0, 0.2, 3.4], [0, 3.0, 3.4]], { color: 0x64748b, opacity: 0.6 });
    parts.lamp = lab.addSphere({ radius: 0.45, color: 0xfde047, emissive: 0xfde047, x: 0, y: 0.3, z: 0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      P.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var wS = 0.4 + Math.max(0.1, state.b) * 0.02;
    var s = Math.sin(wS * state.animT);
    parts.needle.position.y = 1.6 + s * 1.4;
    var col = s >= 0 ? 0xef4444 : 0x3b82f6;
    parts.needle.material.color.setHex(col);
    var m = parts.needle.material;
    if (m.emissive) { m.emissive.setHex(col); m.emissiveIntensity = 0.3 + 1.0 * Math.abs(s); }
    var lp = 0.6 + 0.4 * Math.sin(wS * 4 * state.animT);
    parts.lamp.material.emissiveIntensity = lp;
    parts.coil.rotation.z += wS * 0.03;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var ampR = P.clamp(Math.max(0.1, state.a) / 20, 0, 1);
    parts.coil.scale.setScalar(0.6 + 0.8 * ampR);
    parts.lamp.scale.setScalar(0.7 + 0.9 * P.clamp(state.c / 440, 0, 1));
    var hue = ((state.mode.length * 41) % 360) / 360;
    parts.poleN.material.color.setHSL(hue, 0.7, 0.5);
    parts.poleS.material.color.setHSL((hue + 0.5) % 1, 0.7, 0.5);
    P.setLabel(lab, parts.label,
      state.mode + ': I_m=' + fmt(state.a, 1) + ' А, f=' + fmt(state.b, 1) + ' Гц', 0, 3.7, 0, 0.3);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
