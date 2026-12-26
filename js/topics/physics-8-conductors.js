/* Физика 8 — §13 Проводники и диэлектрики. Заряд через образец q = q₀·(1 − e^(−t/τ)). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var MAT = {
    copper: { tau: 0.02, name: 'Медь', type: 'проводник', color: 0xb45309 },
    aluminium: { tau: 0.03, name: 'Алюминий', type: 'проводник', color: 0x94a3b8 },
    water: { tau: 0.5, name: 'Вода с солью', type: 'проводник', color: 0x38bdf8 },
    glass: { tau: 0, name: 'Стекло', type: 'диэлектрик', color: 0xbfdbfe },
    rubber: { tau: 0, name: 'Резина', type: 'диэлектрик', color: 0x334155 }
  };
  var state = { mat: 'copper', t: 0.5, q0: 8, running: true };
  var lab = null, parts = { free: [], bound: [], atoms: [], label: {} };
  var graph = null;

  function mat() { return MAT[state.mat] || MAT.copper; }
  function qAt(t) {
    var m = mat();
    if (!m.tau) return 0;
    return state.q0 * (1 - Math.exp(-t / m.tau));
  }

  function update() {
    var o = P8.$('timeOut'); if (o) o.textContent = P8.fmt(state.t, 2) + ' с';
    o = P8.$('qOut'); if (o) o.textContent = P8.fmt(state.q0, 0) + ' нКл';
    var m = mat(), q = qAt(state.t);
    P8.$('f1').textContent = m.tau ?
      ('q = ' + P8.fmt(state.q0, 0) + ' · (1 − e^(−' + P8.fmt(state.t, 2) + '/' + P8.fmt(m.tau, 2) + ')) = ' + P8.fmt(q, 2) + ' нКл') :
      'q = 0 нКл — свободных зарядов нет';
    P8.$('f2').textContent = m.tau ? ('τ = ' + P8.fmt(m.tau, 2) + ' с') : 'τ не определена — диэлектрик';
    P8.$('f3').textContent = m.type;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.05, target: [0, 1.4, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 3.8, height: 0.12, depth: 1.5, color: 0x475569, x: 0, y: 0.5, z: 0, metalness: 0.3 });
    // Источник заряда
    parts.source = lab.addSphere({ radius: 0.3, color: 0xef4444, emissive: 0x7f1d1d, x: -2.1, y: 1.4, z: 0, roughness: 0.35 });
    // Образец
    parts.rod = lab.addBox({
      width: 3.2, height: 0.8, depth: 0.8, color: 0xb45309,
      x: 0.2, y: 1.4, z: 0, opacity: 0.55, transparent: true, depthWrite: false, metalness: 0.2, roughness: 0.45
    });
    var i;
    // Атомы и связанные электроны
    for (i = 0; i < 6; i++) {
      var ax = -1.05 + i * 0.42;
      var a = lab.addSphere({ radius: 0.13, color: 0x64748b, x: ax, y: 1.4, z: 0, roughness: 0.4 });
      parts.atoms.push(a);
      var e = lab.addSphere({ radius: 0.06, color: 0x60a5fa, emissive: 0x1d4ed8, x: ax + 0.16, y: 1.4, z: 0, roughness: 0.3 });
      parts.bound.push({ mesh: e, ax: ax, ph: i * 1.1 });
    }
    // Свободные электроны
    for (i = 0; i < 10; i++) {
      var f = lab.addSphere({
        radius: 0.065, color: 0x38bdf8, emissive: 0x0369a1,
        x: -1.3 + i * 0.3, y: 1.2 + (i % 3) * 0.2, z: (i % 2 ? 0.18 : -0.18), roughness: 0.3
      });
      parts.free.push({ mesh: f, x0: -1.35 + i * 0.29, y: 1.2 + (i % 3) * 0.2, z: (i % 2 ? 0.18 : -0.18), ph: i / 10 });
    }
    lab.addLabel('Заряд q₀', { x: -2.1, y: 2.1, z: 0, height: 0.24 });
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
    var m = mat(), conductive = !!m.tau;
    for (var i = 0; i < parts.bound.length; i++) {
      var b = parts.bound[i];
      b.mesh.position.x = b.ax + 0.14 + Math.sin(parts.t * 4 + b.ph) * 0.04;
      b.mesh.position.y = 1.4 + Math.cos(parts.t * 3.5 + b.ph) * 0.05;
    }
    for (i = 0; i < parts.free.length; i++) {
      var f = parts.free[i];
      f.mesh.visible = conductive;
      if (!conductive) continue;
      var span = 3.0;
      var u = ((parts.t * 0.45 + f.ph) % 1 + 1) % 1;
      f.mesh.position.x = -1.3 + u * span;
      f.mesh.position.y = f.y + Math.sin(parts.t * 3 + f.ph * 9) * 0.05;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var m = mat();
    parts.rod.material.color.setHex(m.color);
    parts.rod.material.opacity = m.tau ? 0.5 : 0.72;
    var q = qAt(state.t);
    for (var i = 0; i < parts.free.length; i++) {
      parts.free[i].mesh.visible = !!m.tau;
    }
    P8.setLabel(lab, parts.label,
      m.name + ': ' + m.type + ', q = ' + P8.fmt(q, 2) + ' нКл',
      0.2, 2.45, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var m = mat();
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 2, xStep: 0.5, yMin: 0, yMax: Math.max(state.q0, 1),
      xLabel: 'время t, с', yLabel: 'q, нКл', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 2, qAt, c, 80);
    P8.point(ctx, g, g.xOf(state.t), g.yOf(qAt(state.t)),
      't = ' + P8.fmt(state.t, 2) + ' с, q = ' + P8.fmt(qAt(state.t), 2) + ' нКл', c);
    P8.formula(ctx, g, m.tau ? 'q = q₀·(1 − e^(−t/τ))' : 'q = 0 — диэлектрик', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('materialSelect', function (v) { state.mat = v; update(); });
    P8.range('timeRange', function (v) { state.t = v; update(); });
    P8.range('qRange', function (v) { state.q0 = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
