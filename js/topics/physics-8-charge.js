/* Физика 8 — §15 Электрический заряд. q = N·e. График q(N). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var E = 1.6e-19;
  var state = { sign: 'plus', q: 16, running: true };
  var lab = null, parts = { electrons: [], label: {} };
  var graph = null;

  function count() { return state.q * 1e-9 / E; }

  function update() {
    var o = P8.$('qOut'); if (o) o.textContent = P8.fmt(state.q, 0) + ' нКл';
    var N = count();
    var signTxt = state.sign === 'plus' ? '+' : '−';
    P8.$('f1').textContent = 'N = ' + P8.fmt(state.q, 0) + '·10⁻⁹ / ' + P8.sci(E, 1) + ' = ' + P8.sci(N, 2) + ' электронов';
    P8.$('f2').textContent = 'q = ' + signTxt + P8.fmt(state.q, 0) + ' нКл = ' + signTxt + P8.sci(state.q * 1e-9, 2) + ' Кл';
    P8.$('f3').textContent = 'e = ' + P8.sci(E, 1) + ' Кл';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 1.5, 0], fov: 45 });
    if (!lab) return;
    parts.body = lab.addSphere({
      radius: 0.95, color: 0xef4444, opacity: 0.25, transparent: true,
      x: 0, y: 1.5, z: 0, roughness: 0.3, depthWrite: false
    });
    var i;
    for (i = 0; i < 24; i++) {
      var e = lab.addSphere({
        radius: 0.075, color: 0x60a5fa, emissive: 0x1d4ed8,
        x: 0, y: 1.5, z: 0, roughness: 0.3
      });
      parts.electrons.push({
        mesh: e,
        r: 1.1 + (i % 3) * 0.18,
        ph: i / 24 * Math.PI * 2,
        sp: 0.8 + (i % 3) * 0.25,
        tilt: 0.3 + (i % 4) * 0.12
      });
    }
    parts.t = 0;
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      if (!e.mesh.visible) continue;
      var a = parts.t * e.sp + e.ph;
      e.mesh.position.set(
        e.r * Math.cos(a),
        1.5 + e.r * Math.sin(a) * 0.85,
        0.45 * Math.sin(a * 2 + e.ph) * e.tilt
      );
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var plus = state.sign === 'plus';
    var cnt = Math.max(1, Math.round(state.q / 100 * 24));
    for (var i = 0; i < parts.electrons.length; i++) {
      parts.electrons[i].mesh.visible = i < cnt;
    }
    parts.body.material.color.setHex(plus ? 0xef4444 : 0x3b82f6);
    if (parts.body.material.emissive) parts.body.material.emissive.setHex(plus ? 0x450a0a : 0x0a1f45);
    P8.setLabel(lab, parts.label,
      (plus ? '+' : '−') + P8.fmt(state.q, 0) + ' нКл: N = ' + P8.sci(count(), 2) + ' электронов',
      0, 2.95, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 6.25, xStep: 1.25, yMin: 0, yMax: 100, yStep: 20,
      xLabel: 'N, 10¹¹ электронов', yLabel: 'q, нКл', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 6.25, function (x) { return 16 * x; }, c, 2);
    var nx = count() / 1e11;
    P8.point(ctx, g, g.xOf(nx), g.yOf(state.q),
      'N = ' + P8.sci(count(), 2) + ' электронов, q = ' + P8.fmt(state.q, 0) + ' нКл', c);
    P8.formula(ctx, g, 'q = N · e', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('signSelect', function (v) { state.sign = v; update(); });
    P8.range('qRange', function (v) { state.q = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
