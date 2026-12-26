/* Физика 8 — §32 Источники света. E = I/r². График E(r). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var SRC = {
    candle: { I: 1, name: 'Свеча' },
    led: { I: 40, name: 'Светодиод' },
    lamp: { I: 60, name: 'Лампа накаливания' },
    searchlight: { I: 500, name: 'Прожектор' }
  };
  var state = { src: 'candle', r: 2, running: true };
  var lab = null, parts = { dots: [], screen: null, label: {}, lScreen: {} };
  var graph = null;

  function src() { return SRC[state.src] || SRC.candle; }
  function illumAt(r) { return src().I / (r * r); }
  function illum() { return illumAt(state.r); }

  function update() {
    var o = P8.$('rOut'); if (o) o.textContent = P8.fmt(state.r, 1) + ' м';
    P8.$('f1').textContent = 'E = ' + P8.fmt(src().I, 0) + ' / ' + P8.fmt(state.r, 1) + '² = ' + P8.fmt(illum(), 2) + ' лк';
    P8.$('f2').textContent = 'I = ' + P8.fmt(src().I, 0) + ' кд (' + src().name + ')';
    P8.$('f3').textContent = 'E(2r) = E / 4 = ' + P8.fmt(illum() / 4, 3) + ' лк';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.45, phi: 1.12, target: [0, 1.5, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 5.6, height: 0.08, depth: 2.2, color: 0x475569, x: 0, y: 0.4, z: 0, metalness: 0.25 });
    parts.source = lab.addSphere({ radius: 0.34, color: 0xfef08a, emissive: 0xfacc15, x: -2.4, y: 1.5, z: 0, roughness: 0.2 });
    parts.screen = lab.addBox({
      width: 0.1, height: 1.8, depth: 1.8, color: 0xffffff, emissive: 0x000000,
      x: 0, y: 1.5, z: 0, roughness: 0.5
    });
    var i;
    for (i = 0; i < 8; i++) {
      var dy = -0.6 + (i % 4) * 0.4;
      var dz = (i < 4 ? -0.4 : 0.4);
      var d = lab.addSphere({ radius: 0.055, color: 0xfde047, emissive: 0xeab308, x: -2.1, y: 1.5 + dy, z: dz, roughness: 0.3 });
      parts.dots.push({ mesh: d, dy: dy, dz: dz, ph: i / 8 });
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
    var screenX = -2.2 + state.r * 0.8;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var u = ((parts.t * (0.3 + src().I / 400) + d.ph) % 1 + 1) % 1;
      d.mesh.position.set(-2.05 + u * (screenX - 0.15 + 2.05), 1.5 + d.dy, d.dz);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var screenX = -2.2 + state.r * 0.8;
    parts.screen.position.x = screenX;
    var k = P8.clamp(Math.sqrt(illum() / 100), 0.06, 1);
    var col = 1 - k;
    parts.screen.material.color.setRGB(1, 1 - 0.35 * col, 1 - 0.7 * col);
    if (parts.screen.material.emissive) {
      parts.screen.material.emissive.setRGB(0.9 * k, 0.75 * k, 0.2 * k);
      parts.screen.material.emissiveIntensity = 0.8;
    }
    parts.source.scale.setScalar(0.8 + 0.5 * Math.min(1, src().I / 500));
    parts.source.material.emissiveIntensity = 0.8 + 0.2 * Math.sin(parts.t * 4);
    P8.setLabel(lab, parts.lScreen, 'экран', screenX, 2.65, 0, 0.24);
    P8.setLabel(lab, parts.label,
      src().name + ': E = ' + P8.fmt(illum(), 2) + ' лк при r = ' + P8.fmt(state.r, 1) + ' м',
      0, 3.1, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(illumAt(0.5) * 1.1, 0.01);
    var g = P8.frame(ctx, w, h, {
      xMin: 0.5, xMax: 5, xStep: 1.125, yMin: 0, yMax: yMax,
      xLabel: 'расстояние r, м', yLabel: 'E, лк', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, yMax < 0.1 ? 3 : yMax < 2 ? 2 : yMax < 20 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.5, 5, illumAt, c, 80);
    P8.point(ctx, g, g.xOf(state.r), g.yOf(illum()),
      'r = ' + P8.fmt(state.r, 1) + ' м, E = ' + P8.fmt(illum(), 2) + ' лк', c);
    P8.formula(ctx, g, 'E = I / r²', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('sourceSelect', function (v) { state.src = v; update(); });
    P8.range('rRange', function (v) { state.r = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
