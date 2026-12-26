/* Физика 8 — §16 Строение атома. Ионы. q = −Δ·e. */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var EL = {
    H: { z: 1, name: 'Водород' }, He: { z: 2, name: 'Гелий' }, Li: { z: 3, name: 'Литий' },
    C: { z: 6, name: 'Углерод' }, O: { z: 8, name: 'Кислород' }, Na: { z: 11, name: 'Натрий' }
  };
  var MAX_E = 14;
  var state = { el: 'H', d: 0, running: true };
  var lab = null, parts = { electrons: [], label: {}, nucLabel: {} };
  var graph = null;

  function el() { return EL[state.el] || EL.H; }
  function electrons() { return P8.clamp(el().z + state.d, 0, MAX_E); }
  function chargeTxt() {
    if (state.d === 0) return '0 Кл (нейтральный атом)';
    var q = Math.abs(state.d) * 1.6e-19;
    // Δ > 0 — электроны добавлены, заряд отрицательный
    return (state.d > 0 ? '−' : '+') + P8.sci(q, 2) + ' Кл';
  }
  function particleTxt() {
    if (state.d > 0) return 'отрицательный ион';
    if (state.d < 0) return 'положительный ион';
    return 'нейтральный атом';
  }

  function update() {
    var o = P8.$('ionOut'); if (o) o.textContent = (state.d > 0 ? '+' : state.d < 0 ? '−' : '') + Math.abs(state.d);
    var z = el().z, Ne = electrons(), d = state.d;
    P8.$('f1').textContent = 'Z = +' + z + ' (' + el().name + ')';
    P8.$('f2').textContent = 'N = ' + z + (d === 0 ? '' : (d > 0 ? ' + ' + d : ' − ' + (-d))) + ' = ' + Ne;
    P8.$('f3').textContent = chargeTxt();
    P8.$('f4').textContent = particleTxt();
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.05, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    // Ядро: протоны и нейтроны
    parts.protons = [];
    parts.neutrons = [];
    var i, a, r;
    for (i = 0; i < 6; i++) {
      a = i * 1.05; r = 0.24 * (1 + (i % 2));
      parts.protons.push(lab.addSphere({
        radius: 0.16, color: 0xef4444, emissive: 0x7f1d1d,
        x: Math.cos(a) * r, y: 1.6 + Math.sin(a) * r * 0.8, z: ((i % 3) - 1) * 0.14, roughness: 0.35
      }));
      parts.neutrons.push(lab.addSphere({
        radius: 0.16, color: 0x94a3b8,
        x: -Math.cos(a) * r, y: 1.6 - Math.sin(a) * r * 0.8, z: ((i % 2) - 0.5) * 0.24, roughness: 0.4
      }));
    }
    // Электроны на трёх оболочках
    for (i = 0; i < MAX_E; i++) {
      var e = lab.addSphere({
        radius: 0.09, color: 0x60a5fa, emissive: 0x1d4ed8,
        x: 0, y: 1.6, z: 0, roughness: 0.3
      });
      parts.electrons.push({ mesh: e });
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
    var Ne = electrons();
    var n1 = Math.min(Ne, 2), n2 = Math.min(Math.max(Ne - 2, 0), 8), n3 = Math.max(Ne - 10, 0);
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      e.mesh.visible = i < Ne;
      if (!e.mesh.visible) continue;
      var shellR, slot, n, speed, base;
      if (i < 2) { shellR = 0.8; n = Math.max(n1, 1); slot = i; speed = 1.9; base = 0; }
      else if (i < 10) { shellR = 1.35; n = Math.max(n2, 1); slot = i - 2; speed = 1.25; base = 0.5; }
      else { shellR = 1.9; n = Math.max(n3, 1); slot = i - 10; speed = 0.9; base = 0.9; }
      var a = parts.t * speed + base + slot * Math.PI * 2 / n;
      e.mesh.position.set(shellR * Math.cos(a), 1.6 + shellR * Math.sin(a), 0.3 * Math.sin(a * 2 + i));
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var z = el().z;
    var np = Math.max(1, Math.round(z / 2));
    var nn = Math.max(0, Math.round(z / 2 * 0.8));
    for (var i = 0; i < parts.protons.length; i++) parts.protons[i].visible = i < np;
    for (i = 0; i < parts.neutrons.length; i++) parts.neutrons[i].visible = i < nn;
    var charge = state.d === 0 ? 0 : -state.d;
    P8.setLabel(lab, parts.nucLabel, 'ядро: +' + z, 0, 2.55, 0, 0.25);
    P8.setLabel(lab, parts.label,
      el().name + ': N = ' + electrons() + (charge === 0 ? ', нейтральный атом' : ', заряд ' + (charge > 0 ? '+' : '−') + Math.abs(charge) + 'e'),
      0, 3.0, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: -2, xMax: 2, xStep: 1, yMin: -2, yMax: 2, yStep: 1,
      xLabel: 'изменение числа электронов Δ', yLabel: 'q, e', colors: c
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, -2, 2, function (x) { return -x; }, c, 2);
    P8.point(ctx, g, g.xOf(state.d), g.yOf(-state.d),
      'Δ = ' + state.d + ', q = ' + (-state.d) + 'e', c);
    P8.formula(ctx, g, 'q = −Δ · e', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('elementSelect', function (v) { state.el = v; update(); });
    P8.range('ionRange', function (v) { state.d = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
