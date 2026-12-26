/* Физика 11 — Энергия связи ядра. E_св = Δm·c² = Δm·931,5 МэВ. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var MC2 = 931.5;                 // МэВ/а.е.м.
  var MAX = 24;
  var state = { a: 6.0, b: 6.0, c: 0.1, mode: 'ядро', running: true, animT: 0, angle: 0 };
  var lab = null, parts = { ready: false, label: {}, nucleons: [], base: [] };
  var graph = null;

  function zOf() { return Math.round(state.a); }
  function nOf() { return Math.round(state.b); }

  function drawGraph(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: MC2 * 10,
      xLabel: 'Δm, а.е.м.', yLabel: 'E, МэВ',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 10, function (x) { return MC2 * x; }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.c), g.yOf(MC2 * state.c), 'E_св', c.accent);
    P.formula(ctx, g, 'E_св = Δm·c² = Δm·931,5 МэВ', c.strong);
  }

  function update() {
    var Z = zOf(), N = nOf(), A = Math.max(1, Z + N);
    var E = state.c * MC2;
    var o;
    o = $('aOut'); if (o) o.textContent = String(Z);
    o = $('bOut'); if (o) o.textContent = String(N);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 2);
    var r = $('result');
    if (r) r.textContent = 'E_св = ' + fmt(E, 1) + ' МэВ; E_уд = E_св/A = ' + fmt(E / A, 2) + ' МэВ';
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.2, 0] });
    if (!lab) return;
    parts.nucleons = [];
    parts.base = [];
    var golden = Math.PI * (3 - Math.sqrt(5));
    var i, y, rad, th;
    for (i = 0; i < MAX; i++) {
      y = 1 - (i / (MAX - 1)) * 2;
      rad = Math.sqrt(Math.max(0, 1 - y * y));
      th = golden * i;
      var R = 1.15 * Math.cbrt((i + 1) / MAX);
      var px = Math.cos(th) * rad * R, py = y * R, pz = Math.sin(th) * rad * R;
      parts.base.push([px, py, pz]);
      parts.nucleons.push(lab.addSphere({ radius: 0.22, color: 0xef4444, x: px, y: py + 1.2, z: pz }));
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate(dt);
      P.animTime(state.animT, 'animTime');
    });
    applyScene();
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    state.angle += dt * 0.5;
    var cos = Math.cos(state.angle), sin = Math.sin(state.angle);
    var i, b, p;
    for (i = 0; i < parts.nucleons.length; i++) {
      if (!parts.nucleons[i].visible) continue;
      b = parts.base[i];
      p = parts.nucleons[i].position;
      p.x = b[0] * cos - b[2] * sin;
      p.z = b[0] * sin + b[2] * cos;
      p.y = b[1] + 1.2;
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var Z = zOf(), N = nOf(), A = Z + N;
    var E = state.c * MC2;
    var glow = P.clamp(E / 300, 0, 1);
    var i;
    for (i = 0; i < parts.nucleons.length; i++) {
      var vis = i < A;
      parts.nucleons[i].visible = vis;
      if (!vis || !parts.nucleons[i].material) continue;
      parts.nucleons[i].material.color.setHex(i < Z ? 0xef4444 : 0x38bdf8);
      if (parts.nucleons[i].material.emissive) parts.nucleons[i].material.emissive.setHex(0xf59e0b);
      parts.nucleons[i].material.emissiveIntensity = glow;
      parts.nucleons[i].scale.setScalar(1 + glow * 0.6);
    }
    P.setLabel(lab, parts.label, 'E_св = ' + fmt(E, 1) + ' МэВ (A=' + A + ')', 0, 3.4, 0, 0.28);
    animate(0);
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
