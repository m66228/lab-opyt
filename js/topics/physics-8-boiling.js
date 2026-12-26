/* Физика 8 — §11 Кипение. Q = L·m. График T(t) с площадкой кипения. */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var P = 3000, T_START = 20;
  var LIQ = {
    water: { name: 'Вода', c: 4200, Tb: 100, L: 2.3e6 },
    alcohol: { name: 'Спирт', c: 2500, Tb: 78, L: 9.0e5 },
    ether: { name: 'Эфир', c: 2350, Tb: 35, L: 3.5e5 }
  };
  var state = { liq: 'water', m: 0.5, t: 100, running: true };
  var lab = null, parts = { bubbles: [], steam: [], label: {} };
  var graph = null;

  function liq() { return LIQ[state.liq] || LIQ.water; }
  function tHeat() { return liq().c * state.m * (liq().Tb - T_START) / P; }
  function tBoil() { return liq().L * state.m / P; }
  function tempAt(t) {
    var a = tHeat(), b = tBoil();
    if (t <= a) return T_START + (liq().Tb - T_START) * (a > 0 ? t / a : 1);
    return liq().Tb;
  }
  function phaseAt(t) {
    var a = tHeat(), b = tBoil();
    if (t < a) return 'нагрев жидкости';
    if (t < a + b) return 'кипение';
    return 'пар';
  }
  function isBoiling(t) {
    return t >= tHeat() && t < tHeat() + tBoil();
  }

  function update() {
    var o = P8.$('massOut'); if (o) o.textContent = P8.fmt(state.m, 2) + ' кг';
    o = P8.$('timeOut'); if (o) o.textContent = P8.fmt(state.t, 0) + ' с';
    var Q = liq().L * state.m;
    P8.$('f1').textContent = 'Q = ' + P8.sci(liq().L, 1) + ' · ' + P8.fmt(state.m, 2) + ' = ' +
      P8.sci(Q, 2) + ' Дж = ' + P8.fmt(Q / 1e6, 2) + ' МДж';
    P8.$('f2').textContent = 'T = ' + P8.fmt(tempAt(state.t), 1) + ' °C';
    P8.$('f3').textContent = phaseAt(state.t);
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.02, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 2.4, height: 0.12, depth: 2.4, color: 0x475569, x: 0, y: 0.06, z: 0, metalness: 0.3 });
    parts.heater = lab.addBox({
      width: 1.8, height: 0.12, depth: 1.8, color: 0xf97316, emissive: 0x7c2d12,
      x: 0, y: 0.3, z: 0, roughness: 0.5
    });
    parts.vessel = lab.addCylinder({
      radius: 0.95, height: 1.9, color: 0xbfdbfe, opacity: 0.14, transparent: true,
      x: 0, y: 1.35, z: 0, roughness: 0.2, depthWrite: false
    });
    parts.liquid = lab.addCylinder({
      radius: 0.85, height: 1.2, color: 0x38bdf8, opacity: 0.4, transparent: true,
      x: 0, y: 1.0, z: 0, roughness: 0.3, depthWrite: false
    });
    var i;
    for (i = 0; i < 10; i++) {
      var b = lab.addSphere({
        radius: 0.07 + (i % 3) * 0.02, color: 0xe0f2fe, emissive: 0x7dd3fc,
        x: 0, y: 0.5, z: 0, roughness: 0.2
      });
      var a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.6;
      parts.bubbles.push({ mesh: b, x: Math.cos(a) * r * 0.4, z: Math.sin(a) * r * 0.4, ph: i / 10 });
    }
    for (i = 0; i < 9; i++) {
      var s = lab.addSphere({
        radius: 0.1, color: 0xe2e8f0, opacity: 0.5, transparent: true,
        x: 0, y: 2.4, z: 0, roughness: 0.4, depthWrite: false
      });
      var a2 = Math.random() * Math.PI * 2, r2 = Math.sqrt(Math.random()) * 0.6;
      parts.steam.push({ mesh: s, x: Math.cos(a2) * r2, z: Math.sin(a2) * r2, ph: i / 9 });
    }
    lab.addLabel('Нагреватель', { x: 0, y: 0.02, z: 1.45, height: 0.24 });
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
    var boiling = isBoiling(state.t);
    var i;
    for (i = 0; i < parts.bubbles.length; i++) {
      var b = parts.bubbles[i];
      b.mesh.visible = boiling;
      if (!boiling) continue;
      var u = ((parts.t * 0.9 + b.ph) % 1 + 1) % 1;
      b.mesh.position.set(b.x + Math.sin(parts.t * 4 + b.ph * 9) * 0.06, 0.55 + u * 0.85, b.z);
      b.mesh.scale.setScalar(0.5 + u);
    }
    for (i = 0; i < parts.steam.length; i++) {
      var s = parts.steam[i];
      s.mesh.visible = boiling;
      if (!boiling) continue;
      var v = ((parts.t * 0.5 + s.ph) % 1 + 1) % 1;
      s.mesh.position.set(s.x * (1 + v), 1.9 + v * 1.1, s.z * (1 + v));
      s.mesh.scale.setScalar(0.5 + v * 0.8);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var T = tempAt(state.t), l = liq();
    var k = Math.min(1, Math.max(0, T / 110));
    parts.liquid.material.color.setRGB(0.22 + 0.6 * k, 0.5 - 0.2 * k, 0.97 - 0.75 * k);
    parts.heater.material.emissiveIntensity = 0.7 + 0.3 * (isBoiling(state.t) ? Math.sin(parts.t * 6) * 0.5 + 0.5 : 0.2);
    P8.setLabel(lab, parts.label,
      l.name + ': T = ' + P8.fmt(T, 1) + ' °C, ' + phaseAt(state.t),
      0, 3.0, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 600, xStep: 100, yMin: 0, yMax: 120, yStep: 20,
      xLabel: 'время t, с', yLabel: 'T, °C', colors: c
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 600, tempAt, c, 120);
    P8.point(ctx, g, g.xOf(state.t), g.yOf(tempAt(state.t)),
      't = ' + P8.fmt(state.t, 0) + ' с, T = ' + P8.fmt(tempAt(state.t), 1) + ' °C', c);
    P8.formula(ctx, g, 'Q = c·m·(Tк − 20°C) + L·m', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('liquidSelect', function (v) { state.liq = v; update(); });
    P8.range('massRange', function (v) { state.m = v; update(); });
    P8.range('timeRange', function (v) { state.t = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
