/* Физика 8 — §14 Электризация через влияние. q₁ = −q·d²/(d²+r²). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var D = 0.15;
  var state = { q: 5, r: 0.2, running: true };
  var lab = null, parts = { near: [], far: [], label: {}, lNear: {}, lFar: {}, lBall: {} };
  var graph = null;

  function qIndAt(r) { return state.q * D * D / (D * D + r * r); }
  function qInd() { return qIndAt(state.r); }
  function share() { return qInd() / state.q; }

  function update() {
    var o = P8.$('qOut'); if (o) o.textContent = P8.fmt(state.q, 0) + ' мкКл';
    o = P8.$('rOut'); if (o) o.textContent = P8.fmt(state.r, 2) + ' м';
    var qi = qInd();
    P8.$('f1').textContent = 'q₁ = −' + P8.fmt(state.q, 0) + ' · ' + P8.fmt(D * D, 4) + ' / (' +
      P8.fmt(D * D, 4) + ' + ' + P8.fmt(state.r * state.r, 3) + ') = −' + P8.fmt(qi, 2) + ' мкКл';
    P8.$('f2').textContent = 'q₂ = +' + P8.fmt(qi, 2) + ' мкКл';
    P8.$('f3').textContent = 'q₁ + q₂ = 0 мкКл';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.08, target: [0, 1.5, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 4.8, height: 0.12, depth: 1.6, color: 0x475569, x: -0.2, y: 0.8, z: 0, metalness: 0.3 });
    // Заряженный шар
    parts.ball = lab.addSphere({ radius: 0.34, color: 0xef4444, emissive: 0x7f1d1d, x: -2.2, y: 1.7, z: 0, roughness: 0.35 });
    // Проводник из двух частей
    parts.nearHalf = lab.addBox({
      width: 0.95, height: 0.75, depth: 0.75, color: 0x3b82f6,
      x: -0.55, y: 1.6, z: 0, opacity: 0.55, transparent: true, depthWrite: false, metalness: 0.2, roughness: 0.45
    });
    parts.farHalf = lab.addBox({
      width: 0.95, height: 0.75, depth: 0.75, color: 0xef4444,
      x: 0.55, y: 1.6, z: 0, opacity: 0.55, transparent: true, depthWrite: false, metalness: 0.2, roughness: 0.45
    });
    var i;
    for (i = 0; i < 6; i++) {
      var n = lab.addSphere({ radius: 0.07, color: 0x60a5fa, emissive: 0x1d4ed8, x: -0.9 + i * 0.13, y: 1.35 + (i % 3) * 0.25, z: (i % 2 ? 0.2 : -0.2), roughness: 0.3 });
      parts.near.push({ mesh: n, bx: n.position.x, by: n.position.y, bz: n.position.z, ph: i });
      var f = lab.addSphere({ radius: 0.07, color: 0xf87171, emissive: 0x991b1b, x: 0.2 + i * 0.13, y: 1.35 + (i % 3) * 0.25, z: (i % 2 ? 0.2 : -0.2), roughness: 0.3 });
      parts.far.push({ mesh: f, bx: f.position.x, by: f.position.y, bz: f.position.z, ph: i + 0.5 });
    }
    parts.ready = true;
    parts.t = 0;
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
    var i, p;
    for (i = 0; i < parts.near.length; i++) {
      p = parts.near[i];
      p.mesh.position.x = p.bx + Math.sin(parts.t * 3 + p.ph) * 0.03;
      p.mesh.position.y = p.by + Math.cos(parts.t * 2.5 + p.ph) * 0.03;
      p.mesh.position.z = p.bz + Math.sin(parts.t * 2 + p.ph * 2) * 0.03;
    }
    for (i = 0; i < parts.far.length; i++) {
      p = parts.far[i];
      p.mesh.position.x = p.bx + Math.sin(parts.t * 3 + p.ph) * 0.03;
      p.mesh.position.y = p.by + Math.cos(parts.t * 2.5 + p.ph) * 0.03;
      p.mesh.position.z = p.bz + Math.sin(parts.t * 2 + p.ph * 2) * 0.03;
    }
    if (parts.ball && parts.ball.material) {
      parts.ball.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(parts.t * 3);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var s = share(), qi = qInd();
    var cntNear = Math.round(s * 6), cntFar = Math.round(s * 6);
    for (var i = 0; i < parts.near.length; i++) {
      parts.near[i].mesh.visible = i < Math.max(1, cntNear);
      parts.far[i].mesh.visible = i < Math.max(1, cntFar);
    }
    // Цвета половин проводника: чем сильнее влияние, тем ярче
    parts.nearHalf.material.color.setRGB(0.35 - 0.2 * s, 0.45 - 0.1 * s, 0.95);
    parts.farHalf.material.color.setRGB(0.95, 0.35 + 0.2 * s, 0.35 + 0.1 * s);
    P8.setLabel(lab, parts.lBall, 'q = +' + P8.fmt(state.q, 0) + ' мкКл', -2.2, 2.35, 0, 0.25);
    P8.setLabel(lab, parts.lNear, '−' + P8.fmt(qi, 2) + ' мкКл', -0.55, 2.35, 0, 0.25);
    P8.setLabel(lab, parts.lFar, '+' + P8.fmt(qi, 2) + ' мкКл', 0.55, 2.35, 0, 0.25);
    P8.setLabel(lab, parts.label, 'q₁ + q₂ = 0 — проводник нейтрален', 0, 2.9, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(qIndAt(0.05) * 1.1, 0.1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0.05, xMax: 0.5, xStep: 0.05, yMin: 0, yMax: yMax,
      xLabel: 'расстояние r, м', yLabel: 'q, мкКл', colors: c,
      xFmt: function (v) { return P8.fmt(v, 2); },
      yFmt: function (v) { return P8.fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0.05, 0.5, qIndAt, c, 60);
    P8.point(ctx, g, g.xOf(state.r), g.yOf(qInd()),
      'r = ' + P8.fmt(state.r, 2) + ' м, q = ' + P8.fmt(qInd(), 2) + ' мкКл', c);
    P8.formula(ctx, g, 'q₁ = −q·d²/(d² + r²)', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.range('qRange', function (v) { state.q = v; update(); });
    P8.range('rRange', function (v) { state.r = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
