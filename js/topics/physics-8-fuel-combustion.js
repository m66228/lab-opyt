/* Физика 8 — §7 Горение. Q = q·m. График Q(m). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var FUEL = {
    wood: { q: 1.0e7, name: 'Дрова' },
    coal: { q: 2.7e7, name: 'Каменный уголь' },
    petrol: { q: 4.6e7, name: 'Бензин' },
    kerosene: { q: 4.6e7, name: 'Керосин' },
    gas: { q: 4.4e7, name: 'Природный газ' }
  };
  var state = { fuel: 'wood', m: 5, running: true };
  var lab = null, parts = { flames: [], sparks: [], label: {} };
  var graph = null;

  function fuel() { return FUEL[state.fuel] || FUEL.wood; }
  function heat(m) { return fuel().q * m; }

  function update() {
    var o = P8.$('massOut'); if (o) o.textContent = P8.fmt(state.m, 1) + ' кг';
    var Q = heat(state.m);
    P8.$('f1').textContent = 'Q = ' + P8.sci(fuel().q, 1) + ' · ' + P8.fmt(state.m, 1) + ' = ' + P8.sci(Q, 2) + ' Дж';
    P8.$('f2').textContent = 'Q = ' + P8.fmt(Q / 1e6, 1) + ' МДж';
    P8.$('f3').textContent = 'q = ' + P8.fmt(fuel().q / 1e6, 0) + ' МДж/кг (' + fuel().name + ')';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.55, phi: 1.05, target: [0, 1.5, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 2.8, height: 0.14, depth: 2.2, color: 0x475569, x: 0, y: 0.07, z: 0, metalness: 0.3 });
    // Топливо
    parts.pile = lab.addBox({
      width: 1.4, height: 0.4, depth: 1.2, color: 0x78350f,
      x: 0, y: 0.34, z: 0, roughness: 0.8
    });
    parts.pile2 = lab.addBox({
      width: 0.9, height: 0.3, depth: 0.8, color: 0x451a03,
      x: 0.1, y: 0.66, z: 0, roughness: 0.85
    });
    // Пламя
    var i;
    for (i = 0; i < 7; i++) {
      var f = lab.addCone({
        radius: 0.16 + (i % 3) * 0.05, height: 0.6 + (i % 4) * 0.2, color: 0xf97316,
        emissive: 0xea580c, x: -0.6 + i * 0.2, y: 1.2, z: (i % 2 ? 0.25 : -0.2), roughness: 0.5
      });
      parts.flames.push({ mesh: f, bx: f.position.x, bz: f.position.z, ph: i * 1.3, base: 0.6 + (i % 4) * 0.2 });
    }
    for (i = 0; i < 8; i++) {
      var s = lab.addSphere({ radius: 0.05, color: 0xfbbf24, emissive: 0xf59e0b, x: 0, y: 1.5, z: 0, roughness: 0.3 });
      parts.sparks.push({ mesh: s, ph: i / 8, x: -0.5 + i * 0.14, z: (i % 2 ? 0.15 : -0.15) });
    }
    lab.addLabel('Топливо', { x: 0, y: 0.05, z: 1.35, height: 0.24 });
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
    var k = Math.min(1, state.m / 20);
    for (var i = 0; i < parts.flames.length; i++) {
      var f = parts.flames[i];
      var s = 0.7 + 0.5 * k + 0.15 * Math.sin(parts.t * 6 + f.ph);
      f.mesh.scale.set(0.8 + 0.2 * Math.sin(parts.t * 5 + f.ph), s, 0.8);
      f.mesh.position.y = 0.55 + f.base * s * 0.5;
    }
    for (i = 0; i < parts.sparks.length; i++) {
      var sp = parts.sparks[i];
      var u = ((parts.t * (0.5 + 0.4 * k) + sp.ph) % 1 + 1) % 1;
      sp.mesh.position.set(sp.x + Math.sin(parts.t * 2 + sp.ph * 9) * 0.08, 1.1 + u * 1.5, sp.z);
      sp.mesh.scale.setScalar(0.7 + 0.6 * (1 - u));
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var qk = Math.min(1, fuel().q / 4.6e7);
    parts.pile.material.color.setRGB(0.3 + 0.15 * (1 - qk), 0.18, 0.05);
    for (var i = 0; i < parts.flames.length; i++) {
      parts.flames[i].mesh.material.emissiveIntensity = 0.5 + 0.5 * qk;
    }
    P8.setLabel(lab, parts.label,
      fuel().name + ': Q = ' + P8.fmt(heat(state.m) / 1e6, 1) + ' МДж',
      0, 3.05, 0, 0.28);
  }

  function drawGraph(ctx, w, h, c) {
    var qMax = heat(20) / 1e6;
    var yMax = Math.max(qMax * 1.1, 1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 20, xStep: 5, yMin: 0, yMax: yMax,
      xLabel: 'масса топлива m, кг', yLabel: 'Q, МДж', colors: c
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 20, function (x) { return heat(x) / 1e6; }, c, 2);
    P8.point(ctx, g, g.xOf(state.m), g.yOf(heat(state.m) / 1e6),
      'm = ' + P8.fmt(state.m, 1) + ' кг, Q = ' + P8.fmt(heat(state.m) / 1e6, 1) + ' МДж', c);
    P8.formula(ctx, g, 'Q = q · m', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('fuelSelect', function (v) { state.fuel = v; update(); });
    P8.range('massRange', function (v) { state.m = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
