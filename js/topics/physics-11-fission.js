/* Физика 11 — Деление ядер. Цепная реакция. Q = N·E, N = N₀·kⁿ. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var POOL = 10;
  var state = { a: 2.0, b: 200.0, c: 1.2, mode: 'реактор', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, neutrons: [] };
  var graph = null;

  function Q() { return state.a * state.b; }                 // МэВ
  function gen(p) { return state.a * Math.pow(state.c, p); }

  function drawGraph(ctx, w, h, c) {
    var k = state.c, N0 = state.a;
    var xMax = 10;
    if (k > 1 + 1e-9) xMax = P.clamp(Math.log(50 / Math.max(N0, 0.1)) / Math.log(k), 1, 10);
    var yMax = Math.max(gen(xMax), N0 * 1.5, 10);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: xMax, yMin: 0, yMax: yMax,
      xLabel: 'поколение n', yLabel: 'N, нейтронов',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, xMax, gen, c.accent, 2.5);
    P.point(ctx, g, g.xOf(xMax), g.yOf(gen(xMax)), 'N₀·kⁿ', c.accent);
    P.formula(ctx, g, 'N = N₀·kⁿ', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 1);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 0);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 1);
    var r = $('result');
    if (r) r.textContent = 'Q = N·E = ' + fmt(Q(), 0) + ' МэВ; k = ' + fmt(state.c, 1) + ' — ' + (state.c > 1 ? 'реакция растёт' : state.c < 1 ? 'реакция затухает' : 'стабильный режим');
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.3, 0] });
    if (!lab) return;
    parts.core = lab.addSphere({ radius: 0.5, color: 0x4f46e5, x: 0, y: 1.3, z: 0 });
    parts.frag1 = lab.addSphere({ radius: 0.32, color: 0xef4444, x: -0.6, y: 1.3, z: 0 });
    parts.frag2 = lab.addSphere({ radius: 0.3, color: 0x22c55e, x: 0.6, y: 1.3, z: 0 });
    parts.flash = lab.addSphere({ radius: 0.7, color: 0xfbbf24, x: 0, y: 1.3, z: 0, opacity: 0.5 });
    parts.neutrons = [];
    var i, ux, uy, uz, len, o;
    for (i = 0; i < POOL; i++) {
      ux = Math.random() * 2 - 1; uy = Math.random() * 2 - 1; uz = Math.random() * 2 - 1;
      len = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
      o = lab.addSphere({ radius: 0.14, color: 0xfbbf24, x: 0, y: 1.3, z: 0 });
      o.userData.dir = [ux / len, uy / len, uz / len];
      o.userData.r = Math.random() * 3;
      parts.neutrons.push(o);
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
    var speed = 0.8 + state.c * 0.4;
    var i, o, d;
    for (i = 0; i < parts.neutrons.length; i++) {
      o = parts.neutrons[i];
      if (!o.visible) continue;
      o.userData.r += speed * dt;
      if (o.userData.r > 4.2) o.userData.r = 0.4;
      d = o.userData.dir;
      o.position.x = d[0] * o.userData.r;
      o.position.y = 1.3 + d[1] * o.userData.r;
      o.position.z = d[2] * o.userData.r;
    }
    var sep = 0.5 + 0.7 * (0.5 + 0.5 * Math.sin(state.animT * 1.5));
    if (parts.frag1) parts.frag1.position.x = -sep;
    if (parts.frag2) parts.frag2.position.x = sep;
    if (parts.flash) parts.flash.scale.setScalar(0.6 + 0.5 * Math.abs(Math.sin(state.animT * 3)));
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var n = P.clamp(Math.round(state.a), 0, POOL);
    var glow = P.clamp(Q() / 3000, 0.1, 1);
    var i;
    for (i = 0; i < POOL; i++) {
      parts.neutrons[i].visible = i < n;
      if (parts.neutrons[i].material) parts.neutrons[i].material.color.setHex(0xfbbf24);
    }
    if (parts.flash && parts.flash.material) {
      parts.flash.material.transparent = true;
      parts.flash.material.color.setHex(state.c > 1 ? 0xef4444 : state.c < 1 ? 0x38bdf8 : 0xfbbf24);
      parts.flash.material.opacity = 0.2 + glow * 0.6;
    }
    P.setLabel(lab, parts.label, 'k = ' + fmt(state.c, 1) + ', N₀ = ' + fmt(state.a, 0) + ', Q = ' + fmt(Q(), 0) + ' МэВ', 0, 3.4, 0, 0.28);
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
