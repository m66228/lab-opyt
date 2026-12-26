/* Физика 10 — Индукция магнитного поля. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { i: 5, r: 0.1, core: 'воздух', running: true, animT: 0 };
  var lab = null, parts = { label: {}, rings: [], ready: false };
  var graphB = null;
  // Магнитная проницаемость сердечника
  var MU = { 'воздух': 1, 'железо': 1500, 'феррит': 2000 };
  var COLC = { 'воздух': 0xa5b4fc, 'железо': 0x78716c, 'феррит': 0x475569 };
  var RADII = [0.5, 0.8, 1.1, 1.4];
  var MUMAX = 2000;

  function mu() { return MU[state.core] || 1; }
  function field() { return 2e-7 * mu() * state.i / Math.max(0.01, state.r); }

  function drawB(ctx, w, h, c) {
    var yMax = Math.max(1e-6, 2e-7 * mu() * state.i / 0.01) * 1.05;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 1, xStep: 0.2, yMin: 0, yMax: yMax,
      xLabel: 'r, м', yLabel: 'B, Тл',
      xFmt: function (v) { return fmt(v, 2); },
      yFmt: function (v) { return fmt(v, yMax < 1e-4 ? 8 : yMax < 0.1 ? 6 : 3); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.01, 1, function (r) { return 2e-7 * mu() * state.i / r; }, c.accent, 2.5, 140);
    P.point(ctx, g, g.xOf(state.r), g.yOf(field()), 'r = ' + fmt(state.r, 2) + ' м', c.accent);
  }

  function update() {
    var o;
    o = $('iOut'); if (o) o.textContent = fmt(state.i, 1) + ' А';
    o = $('rOut'); if (o) o.textContent = fmt(state.r, 2) + ' м';
    var B = field();
    var f = $('f1');
    if (f) f.textContent = 'B = μ₀·μ·I/(2πr) = 2·10⁻⁷·' + fmt(mu(), 0) + '·' + fmt(state.i, 1) + '/' + fmt(state.r, 2) + ' = ' + fmt(B, 6) + ' Тл';
    if (graphB) graphB.redraw();
    updateScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.0, target: [0, 1.4, 0] });
    if (!lab) return;
    parts.core = lab.addCylinder({ radius: 0.16, height: 2.6, color: COLC[state.core], x: 0, y: 1.5, z: 0, opacity: 0.45 });
    var i;
    for (i = 0; i < RADII.length; i++) {
      parts.rings.push(lab.addTorus({ radius: RADII[i], tube: 0.03, color: 0x38bdf8, emissive: 0x0ea5e9, x: 0, y: 1.5, z: 0, rx: Math.PI / 2 }));
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate();
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var pulse = 0.9 + 0.1 * Math.sin(state.animT * 2);
    for (var i = 0; i < parts.rings.length; i++) {
      var m = parts.rings[i].material;
      if (m && m.emissiveIntensity != null) m.emissiveIntensity = parts.baseGlow * pulse;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var k = P.clamp((state.i / 10) * Math.sqrt(0.1 / Math.max(state.r, 0.01)), 0, 1);
    k = P.clamp(k * (0.4 + 0.6 * P.clamp(mu() / MUMAX, 0, 1)), 0.03, 1);
    parts.baseGlow = 0.4 + 1.8 * k;
    var i;
    for (i = 0; i < parts.rings.length; i++) {
      var m = parts.rings[i].material;
      if (!m) continue;
      m.transparent = true;
      m.opacity = 0.12 + 0.8 * k;
      m.emissiveIntensity = parts.baseGlow;
    }
    if (parts.core && parts.core.material) {
      parts.core.material.color.setHex(COLC[state.core] || 0xa5b4fc);
      var s = 0.8 + 1.0 * P.clamp(mu() / MUMAX, 0, 1);
      parts.core.scale.set(s, 1, s);
    }
    P.setLabel(lab, parts.label, state.core + ': B = ' + fmt(field(), 6) + ' Тл', 0, 2.6, 0, 0.28);
    animate();
  }

  P.init(function () {
    graphB = P.makeGraph('graphB', drawB);
    P.chosen('coreSelect', function (v) { state.core = v; update(); });
    P.range('iRange', function (v) { state.i = v; update(); });
    P.range('rRange', function (v) { state.r = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
