/* Физика 11 — Квантовые постулаты Бора. E_n = −E₁/n². */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var HC = 1240;                 // эВ·нм
  var state = { a: 2.0, b: 13.6, c: 1.0, mode: 'излучение', running: true, animT: 0, angle: 0 };
  var lab = null, parts = { ready: false, label: {}, orbits: [] };
  var graph = null;

  function energy(n, E1) { return -E1 / (n * n); }                       // эВ
  function dEnergy(n, m, E1) { return E1 * Math.abs(1 / (n * n) - 1 / (m * m)); }
  function hueOf(lam) { return 0.75 - 0.75 * P.clamp((lam - 380) / 320, 0, 1); }

  function drawGraph(ctx, w, h, c) {
    var E1 = state.b;
    var n = P.clamp(state.a, 1, 10), m = P.clamp(state.c, 1, 10);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 7, xStep: 1, yMin: -E1 - 0.5, yMax: 0.6,
      xLabel: 'орбита', yLabel: 'E, эВ', xFmt: function (v) { return fmt(v, 0); },
      yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    var k;
    for (k = 1; k <= 6; k++) {
      var e = energy(k, E1);
      P.seg(ctx, g, 0.5, e, 6.5, e, c.line, 1.5);
      P.point(ctx, g, g.xOf(0.8), g.yOf(e), 'n=' + k, c.text);
    }
    P.seg(ctx, g, g.xOf(3.4), energy(n, E1), g.xOf(3.4), energy(m, E1), c.accent, 3);
    var dE = dEnergy(n, m, E1);
    P.formula(ctx, g, 'hν = |E_n − E_m| = ' + fmt(dE, 2) + ' эВ', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 1);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 1);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 1);
    var n = P.clamp(state.a, 1, 10), m = P.clamp(state.c, 1, 10);
    var dE = dEnergy(n, m, state.b);
    var r = $('result');
    if (r) {
      if (dE > 1e-6) {
        r.textContent = 'hν = ' + fmt(dE, 2) + ' эВ; ν = ' + fmt(dE * 2.413e14 / 1e14, 2) + '·10¹⁴ Гц; λ = ' + fmt(HC / dE, 1) + ' нм';
      } else {
        r.textContent = 'n = m → перехода нет';
      }
    }
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.5, 0] });
    if (!lab) return;
    parts.nucleus = lab.addSphere({ radius: 0.32, color: 0xef4444, x: 0, y: 0.5, z: 0 });
    parts.orbits = [];
    var k;
    for (k = 1; k <= 5; k++) {
      parts.orbits.push(lab.addTorus({ radius: 0.55 * Math.sqrt(k), tube: 0.02, color: 0x94a3b8, x: 0, y: 0.5, z: 0, rx: Math.PI / 2 }));
    }
    parts.electron = lab.addSphere({ radius: 0.14, color: 0x38bdf8, x: 0, y: 0.5, z: 0 });
    parts.photon = lab.addSphere({ radius: 0.12, color: 0xfbbf24, x: -5, y: 0.5, z: 0 });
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
    var n = P.clamp(state.a, 1, 10);
    var r = 0.55 * Math.sqrt(n);
    state.angle += dt * 1.2;
    if (parts.electron) {
      parts.electron.position.x = r * Math.cos(state.angle);
      parts.electron.position.z = r * Math.sin(state.angle);
      parts.electron.position.y = 0.5;
    }
    var dE = dEnergy(n, P.clamp(state.c, 1, 10), state.b);
    var sp = 1.2 + Math.min(4, dE) * 0.4;
    if (parts.photon) {
      if (state.mode === 'поглощение') {
        parts.photon.position.x -= sp * dt;
        if (parts.photon.position.x < -5) parts.photon.position.x = 5;
      } else {
        parts.photon.position.x += sp * dt;
        if (parts.photon.position.x > 5) parts.photon.position.x = -5;
      }
      parts.photon.position.y = 0.5;
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var n = P.clamp(state.a, 1, 10), m = P.clamp(state.c, 1, 10);
    var dE = dEnergy(n, m, state.b);
    if (parts.photon && parts.photon.material) {
      var lam = dE > 1e-6 ? HC / dE : 700;
      var hue = hueOf(lam);
      parts.photon.material.color.setHSL(hue, 0.9, 0.55);
      if (parts.photon.material.emissive) parts.photon.material.emissive.setHSL(hue, 0.9, 0.4);
    }
    var lamTxt = dE > 1e-6 ? fmt(HC / dE, 1) + ' нм' : '—';
    P.setLabel(lab, parts.label, state.mode + ': hν = ' + fmt(dE, 2) + ' эВ, λ = ' + lamTxt, 0, 3.0, 0, 0.28);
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
