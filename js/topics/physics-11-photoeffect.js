/* Физика 11 — Фотоэффект. hν = A + E_k. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var H = 6.63e-34, EV = 1.6e-19, F0 = 1e14;
  var K = H * F0 / EV;                 // эВ на 1·10¹⁴ Гц
  var WF = { Na: 2.3, Zn: 4.3 };       // работа выхода, эВ
  var POOL = 10;
  var state = { a: 8.0, b: 1.0, c: 2.3, mode: 'Na', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, photons: [], electrons: [] };
  var graph = null;

  function eKin(a, c) { return K * a - c; }        // энергия фотоэлектрона, эВ
  function nuMin(c) { return c / K; }              // красная граница, 10¹⁴ Гц

  function drawGraph(ctx, w, h, c) {
    var ek1 = eKin(16, state.c);
    var yMax = Math.max(1, ek1) + 1, yMin = -state.c - 1;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 16, xStep: 4, yMin: yMin, yMax: yMax,
      xLabel: 'ν, 10¹⁴ Гц', yLabel: 'E_k, эВ',
      xFmt: function (v) { return fmt(v, 0); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    P.seg(ctx, g, 0, eKin(0, state.c), 16, ek1, c.accent, 2.5);
    P.point(ctx, g, g.xOf(nuMin(state.c)), g.yOf(0), 'ν₀', c.strong);
    var ek = eKin(state.a, state.c);
    P.point(ctx, g, g.xOf(state.a), g.yOf(Math.max(0, ek)), 'E_k', c.accent);
    P.formula(ctx, g, 'E_k = hν − A', c.strong);
  }

  function update() {
    var o;
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 1);
    o = $('bOut'); if (o) o.textContent = fmt(state.b, 1);
    o = $('cOut'); if (o) o.textContent = fmt(state.c, 1);
    var ek = eKin(state.a, state.c);
    var r = $('result');
    if (r) {
      if (ek > 0) r.textContent = 'E_k = hν − A = ' + fmt(ek, 2) + ' эВ';
      else r.textContent = 'hν < A → фотоэффекта нет (ν₀ = ' + fmt(nuMin(state.c), 2) + '·10¹⁴ Гц)';
    }
    applyScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.6, 0] });
    if (!lab) return;
    parts.plate = lab.addBox({ width: 3.2, height: 0.3, depth: 2.2, color: 0x94a3b8, x: 0, y: 0.15, z: 0 });
    parts.photons = [];
    parts.electrons = [];
    var i, o;
    for (i = 0; i < POOL; i++) {
      o = lab.addSphere({ radius: 0.1, color: 0xfbbf24, x: (Math.random() - 0.5) * 2.6, y: 2 + Math.random() * 2, z: (Math.random() - 0.5) * 1.6 });
      parts.photons.push(o);
    }
    for (i = 0; i < POOL; i++) {
      o = lab.addSphere({ radius: 0.13, color: 0x38bdf8, x: (Math.random() - 0.5) * 2.6, y: 0.45 + Math.random() * 2, z: (Math.random() - 0.5) * 1.6 });
      parts.electrons.push(o);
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
    var ek = eKin(state.a, state.c);
    var esp = 0.6 + Math.max(0, ek) * 0.6;
    var i, o;
    for (i = 0; i < parts.photons.length; i++) {
      o = parts.photons[i];
      if (!o.visible) continue;
      o.position.y -= 2.4 * dt;
      if (o.position.y < 0.4) {
        o.position.y = 4 + Math.random();
        o.position.x = (Math.random() - 0.5) * 2.6;
        o.position.z = (Math.random() - 0.5) * 1.6;
      }
    }
    for (i = 0; i < parts.electrons.length; i++) {
      o = parts.electrons[i];
      if (!o.visible) continue;
      o.position.y += esp * dt;
      if (o.position.y > 4) {
        o.position.y = 0.45;
        o.position.x = (Math.random() - 0.5) * 2.6;
        o.position.z = (Math.random() - 0.5) * 1.6;
      }
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var ek = eKin(state.a, state.c);
    var nPh = P.clamp(Math.round(state.b), 0, POOL);
    var nEl = ek > 0 ? nPh : 0;
    var hue = 0.78 * P.clamp(state.a / 16, 0, 1);
    var i;
    for (i = 0; i < parts.photons.length; i++) {
      parts.photons[i].visible = i < nPh;
      if (parts.photons[i].material) parts.photons[i].material.color.setHSL(hue, 0.9, 0.55);
    }
    for (i = 0; i < parts.electrons.length; i++) parts.electrons[i].visible = i < nEl;
    var txt = ek > 0 ? state.mode + ': E_k = ' + fmt(ek, 2) + ' эВ' : state.mode + ': нет фотоэффекта';
    P.setLabel(lab, parts.label, txt, 0, 4.4, 0, 0.3);
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) {
      state.mode = v;
      if (WF[v] != null) {
        state.c = WF[v];
        var cr = $('cRange'); if (cr) cr.value = String(WF[v]);
      }
      update();
    });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
