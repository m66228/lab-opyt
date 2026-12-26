/* Физика 8 — §6 Расчёт количества теплоты. Q = c·m·ΔT. График Q(ΔT). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var MAT = {
    water: { c: 4200, name: 'Вода', color: 0x38bdf8 },
    ice: { c: 2100, name: 'Лёд', color: 0xbfdbfe },
    aluminium: { c: 920, name: 'Алюминий', color: 0x94a3b8 },
    iron: { c: 460, name: 'Железо', color: 0x64748b },
    lead: { c: 140, name: 'Свинец', color: 0x475569 }
  };
  var state = { mat: 'water', m: 1, dT: 50, running: true };
  var lab = null, parts = { particles: [], label: {} };
  var graph = null;

  function mat() { return MAT[state.mat] || MAT.water; }
  function heat(dT) { return mat().c * state.m * dT; }

  function update() {
    var o = P8.$('massOut'); if (o) o.textContent = P8.fmt(state.m, 1) + ' кг';
    o = P8.$('deltaOut'); if (o) o.textContent = P8.fmt(state.dT, 0) + ' °C';
    var Q = heat(state.dT);
    P8.$('f1').textContent = 'Q = ' + mat().c + ' · ' + P8.fmt(state.m, 1) + ' · ' + P8.fmt(state.dT, 0) + ' = ' + P8.fmt(Q, 0) + ' Дж';
    P8.$('f2').textContent = 'Q = ' + P8.fmt(Q / 1000, 2) + ' кДж';
    P8.$('f3').textContent = 'c = ' + mat().c + ' Дж/(кг·°C) (' + mat().name + ')';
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
    // Куб вещества, размер зависит от массы
    parts.block = lab.addBox({
      width: 1.4, height: 1.4, depth: 1.4, color: 0x38bdf8,
      x: 0, y: 1.06, z: 0, opacity: 0.35, transparent: true, depthWrite: false, roughness: 0.4
    });
    var i;
    for (i = 0; i < 24; i++) {
      var p = lab.addSphere({
        radius: 0.07, color: 0x3b82f6,
        x: (Math.random() - 0.5) * 1.0, y: 1.06 + (Math.random() - 0.5) * 1.0,
        z: (Math.random() - 0.5) * 1.0, roughness: 0.4
      });
      parts.particles.push({
        mesh: p, bx: p.position.x, by: p.position.y, bz: p.position.z,
        ph: Math.random() * 6.28, sp: 0.7 + Math.random() * 0.6
      });
    }
    lab.addLabel('Нагреватель', { x: 0, y: 0.02, z: 1.5, height: 0.24 });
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
    var k = state.dT / 100;
    var omega = 2 + 7 * k, amp = 0.04 + 0.07 * k;
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i];
      var ph = parts.t * omega * p.sp + p.ph;
      p.mesh.position.x = p.bx + Math.sin(ph) * amp;
      p.mesh.position.y = p.by + Math.sin(ph * 1.13 + 1) * amp;
      p.mesh.position.z = p.bz + Math.sin(ph * 0.91 + 2) * amp;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var m = mat();
    var size = 0.8 + 0.4 * Math.min(1, state.m / 5);
    parts.block.scale.set(size, size, size);
    parts.block.position.y = 0.36 + 0.7 * size;
    var k = Math.min(1, state.dT / 100);
    parts.block.material.color.setRGB(0.22 + 0.65 * k, 0.5 - 0.35 * k, 0.95 - 0.8 * k);
    for (var i = 0; i < parts.particles.length; i++) {
      parts.particles[i].mesh.material.color.setRGB(0.23 + 0.7 * k, 0.45 - 0.25 * k, 0.96 - 0.8 * k);
      parts.particles[i].mesh.position.y = parts.particles[i].by * 1;
    }
    parts.heater.material.emissiveIntensity = 0.5 + 0.5 * k;
    P8.setLabel(lab, parts.label,
      m.name + ': Q = ' + P8.fmt(heat(state.dT) / 1000, 1) + ' кДж',
      0, 2.55, 0, 0.28);
  }

  function drawGraph(ctx, w, h, c) {
    var qMax = heat(100);
    var yMax = Math.max(qMax * 1.1, 1) / 1000;
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 100, xStep: 20, yMin: 0, yMax: yMax,
      xLabel: 'изменение температуры ΔT, °C', yLabel: 'Q, кДж', colors: c,
      yFmt: function (v) { return P8.fmt(v, yMax < 5 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 100, function (x) { return heat(x) / 1000; }, c, 2);
    P8.point(ctx, g, g.xOf(state.dT), g.yOf(heat(state.dT) / 1000),
      'ΔT = ' + P8.fmt(state.dT, 0) + ' °C, Q = ' + P8.fmt(heat(state.dT) / 1000, 1) + ' кДж', c);
    P8.formula(ctx, g, 'Q = c · m · ΔT', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('materialSelect', function (v) { state.mat = v; update(); });
    P8.range('massRange', function (v) { state.m = v; update(); });
    P8.range('deltaRange', function (v) { state.dT = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
