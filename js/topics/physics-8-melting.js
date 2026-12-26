/* Физика 8 — §8 Плавление и кристаллизация. Лёд: нагрев, плавление, нагрев воды. График T(t). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var C_S = 2100, C_L = 4200, LAM = 3.4e5, M = 1, T_START = -20, T_MELT = 0, T_END = 100;
  var state = { P: 3000, t: 60, running: true };
  var lab = null, parts = { iceP: [], waterP: [], label: {} };
  var graph = null;

  function t1() { return C_S * M * 20 / state.P; }
  function t2() { return LAM * M / state.P; }
  function t3() { return C_L * M * 80 / state.P; }
  function timeTotal() { return t1() + t2() + t3(); }
  function tempAt(t) {
    var a = t1(), b = t2(), c = t3();
    if (t <= a) return T_START + 20 * (a > 0 ? t / a : 1);
    if (t <= a + b) return T_MELT;
    if (t <= a + b + c) return T_END * (t - a - b) / c;
    return T_END;
  }
  function meltFraction(t) {
    return Math.max(0, Math.min(1, (t - t1()) / t2()));
  }
  function phaseAt(t) {
    var a = t1(), b = t2(), c = t3();
    if (t < a) return 'лёд нагревается';
    if (t < a + b) return 'лёд плавится (0 °C)';
    if (t < a + b + c) return 'вода нагревается';
    return 'вода (100 °C)';
  }

  function update() {
    var o = P8.$('powerOut'); if (o) o.textContent = P8.fmt(state.P, 0) + ' Вт';
    o = P8.$('timeOut'); if (o) o.textContent = P8.fmt(state.t, 0) + ' с';
    P8.$('f1').textContent = 'Q = ' + P8.fmt(state.P, 0) + ' · ' + P8.fmt(state.t, 0) + ' = ' + P8.fmt(state.P * state.t / 1000, 0) + ' кДж';
    P8.$('f2').textContent = 'T = ' + P8.fmt(tempAt(state.t), 1) + ' °C';
    P8.$('f3').textContent = phaseAt(state.t);
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 1.4, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 2.6, height: 0.12, depth: 2.6, color: 0x475569, x: 0, y: 0.06, z: 0, metalness: 0.3 });
    parts.heater = lab.addBox({
      width: 1.8, height: 0.12, depth: 1.8, color: 0xf97316, emissive: 0x7c2d12,
      x: 0, y: 0.3, z: 0, roughness: 0.5
    });
    parts.ice = lab.addBox({
      width: 1.3, height: 1.4, depth: 1.3, color: 0xbfdbfe,
      x: 0, y: 1.06, z: 0, opacity: 0.4, transparent: true, depthWrite: false, roughness: 0.3
    });
    parts.water = lab.addBox({
      width: 1.3, height: 0.2, depth: 1.3, color: 0x38bdf8,
      x: 0, y: 0.46, z: 0, opacity: 0.45, transparent: true, depthWrite: false, roughness: 0.3
    });
    var i;
    for (i = 0; i < 18; i++) {
      var p = lab.addSphere({
        radius: 0.06, color: 0x3b82f6, x: (Math.random() - 0.5) * 0.95, y: 1.0,
        z: (Math.random() - 0.5) * 0.95, roughness: 0.4
      });
      parts.iceP.push({
        mesh: p, rx: p.position.x, ry: (Math.random() - 0.5) * 0.9, rz: p.position.z,
        ph: Math.random() * 6.28
      });
    }
    for (i = 0; i < 10; i++) {
      var w = lab.addSphere({
        radius: 0.05, color: 0x60a5fa, x: (Math.random() - 0.5) * 0.9, y: 0.5,
        z: (Math.random() - 0.5) * 0.9, roughness: 0.4
      });
      parts.waterP.push({ mesh: w, rx: w.position.x, rz: w.position.z, ph: Math.random() * 6.28 });
    }
    lab.addLabel('Лёд', { x: 0, y: 0.02, z: 1.5, height: 0.24 });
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
    var f = meltFraction(state.t);
    var iceH = 1.4 - 0.9 * f;
    var iceCy = 0.36 + iceH / 2;
    for (var i = 0; i < parts.iceP.length; i++) {
      var p = parts.iceP[i];
      var ph = parts.t * (2 + 6 * f) + p.ph;
      var amp = 0.025 + 0.05 * f;
      p.mesh.position.x = p.rx + Math.sin(ph) * amp;
      p.mesh.position.y = iceCy + p.ry * (iceH / 1.4) + Math.sin(ph * 1.2) * amp;
      p.mesh.position.z = p.rz + Math.cos(ph) * amp;
      p.mesh.visible = f < 0.98;
    }
    var wh = 0.15 + 0.75 * f;
    var wCy = 0.36 + wh / 2;
    for (i = 0; i < parts.waterP.length; i++) {
      var w = parts.waterP[i];
      w.mesh.visible = f > 0.05;
      w.mesh.position.x = w.rx + Math.sin(parts.t * 1.5 + w.ph) * 0.15;
      w.mesh.position.y = wCy + Math.sin(parts.t * 2 + w.ph) * (wh * 0.35);
      w.mesh.position.z = w.rz + Math.cos(parts.t * 1.3 + w.ph) * 0.12;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var f = meltFraction(state.t);
    var iceH = 1.4 - 0.9 * f;
    parts.ice.scale.y = iceH / 1.4;
    parts.ice.position.y = 0.36 + iceH / 2;
    var wh = 0.15 + 0.75 * f;
    parts.water.scale.y = wh / 0.2;
    parts.water.position.y = 0.36 + wh / 2;
    var T = tempAt(state.t);
    var k = Math.max(0, Math.min(1, (T + 20) / 120));
    parts.heater.material.emissiveIntensity = 0.5 + 0.5 * (state.P / 5000);
    parts.ice.material.color.setRGB(0.65 + 0.3 * k, 0.78 - 0.2 * k, 0.98 - 0.3 * k);
    parts.water.material.color.setRGB(0.22 + 0.6 * k, 0.5 - 0.2 * k, 0.97 - 0.75 * k);
    P8.setLabel(lab, parts.label,
      'T = ' + P8.fmt(T, 1) + ' °C, ' + phaseAt(state.t),
      0, 2.65, 0, 0.27);
  }

  function tempAtX(t) { return tempAt(t); }

  function drawGraph(ctx, w, h, c) {
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 300, xStep: 50, yMin: -30, yMax: 110, yStep: 20,
      xLabel: 'время t, с', yLabel: 'T, °C', colors: c
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 300, tempAtX, c, 120);
    P8.point(ctx, g, g.xOf(state.t), g.yOf(tempAt(state.t)),
      't = ' + P8.fmt(state.t, 0) + ' с, T = ' + P8.fmt(tempAt(state.t), 1) + ' °C', c);
    P8.formula(ctx, g, 'Q₁ = cл·m·20°C,  Q₂ = λ·m (0 °C),  Q₃ = cв·m·100°C', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('powerRange', function (v) { state.P = v; update(); });
    P8.range('timeRange', function (v) { state.t = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
