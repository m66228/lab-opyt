/* Физика 8 — §23 Сопротивление. R = ρ·l/S. График R(l). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var MAT = {
    copper: { rho: 0.017, name: 'Медь', color: 0xb45309 },
    aluminium: { rho: 0.028, name: 'Алюминий', color: 0x94a3b8 },
    iron: { rho: 0.10, name: 'Железо', color: 0x64748b },
    nickelin: { rho: 0.40, name: 'Никелин', color: 0xa8a29e },
    nichrome: { rho: 1.1, name: 'Нихром', color: 0x78716c }
  };
  var state = { mat: 'copper', l: 5, S: 0.5, running: true };
  var lab = null, parts = { dots: [], wire: null, label: {} };
  var graph = null;

  function mat() { return MAT[state.mat] || MAT.copper; }
  function resAt(l) { return mat().rho * l / state.S; }
  function res() { return resAt(state.l); }

  function update() {
    var o = P8.$('lenOut'); if (o) o.textContent = P8.fmt(state.l, 1) + ' м';
    o = P8.$('areaOut'); if (o) o.textContent = P8.fmt(state.S, 2) + ' мм²';
    var R = res(), m = mat();
    P8.$('f1').textContent = 'R = ' + P8.fmt(m.rho, 3) + ' · ' + P8.fmt(state.l, 1) + ' / ' + P8.fmt(state.S, 2) + ' = ' + P8.fmt(R, 3) + ' Ом';
    P8.$('f2').textContent = 'ρ = ' + P8.fmt(m.rho, 3) + ' Ом·мм²/м (' + m.name + ')';
    P8.$('f3').textContent = 'R · S / l = ' + P8.fmt(R, 3) + ' · ' + P8.fmt(state.S, 2) + ' / ' + P8.fmt(state.l, 1) + ' = ' + P8.fmt(m.rho, 3);
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.08, target: [0, 1.5, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 4.2, height: 0.1, depth: 1.4, color: 0x475569, x: 0, y: 0.9, z: 0, metalness: 0.3 });
    parts.wire = lab.addCylinder({
      radius: 0.2, height: 2, color: 0xb45309, x: 0, y: 1.5, z: 0,
      rz: Math.PI / 2, metalness: 0.35, roughness: 0.4
    });
    for (var i = 0; i < 8; i++) {
      var d = lab.addSphere({ radius: 0.07, color: 0x38bdf8, emissive: 0x0369a1, x: 0, y: 1.5, z: 0, roughness: 0.3 });
      parts.dots.push({ mesh: d, ph: i / 8 });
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
    var lenU = 0.8 + state.l * 0.15;
    var radU = 0.08 + state.S * 0.14;
    for (var i = 0; i < parts.dots.length; i++) {
      var d = parts.dots[i];
      var u = ((parts.t * 0.35 + d.ph) % 1 + 1) % 1;
      d.mesh.position.set(-lenU / 2 + u * lenU, 1.5, 0);
      d.mesh.scale.setScalar(P8.clamp(radU / 0.2, 0.5, 1.6));
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var m = mat();
    var lenU = 0.8 + state.l * 0.15;
    var radU = 0.08 + state.S * 0.14;
    parts.wire.scale.set(radU / 0.2, lenU / 2, radU / 0.2);
    parts.wire.position.x = 0;
    parts.wire.material.color.setHex(m.color);
    P8.setLabel(lab, parts.label,
      m.name + ': R = ' + P8.fmt(res(), 3) + ' Ом  (l = ' + P8.fmt(state.l, 1) + ' м, S = ' + P8.fmt(state.S, 2) + ' мм²)',
      0, 2.55, 0, 0.27);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(resAt(20) * 1.1, 0.01);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 20, xStep: 5, yMin: 0, yMax: yMax,
      xLabel: 'длина l, м', yLabel: 'R, Ом', colors: c,
      yFmt: function (v) { return P8.fmt(v, yMax < 1 ? 3 : yMax < 10 ? 2 : 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 20, resAt, c, 2);
    P8.point(ctx, g, g.xOf(state.l), g.yOf(res()),
      'l = ' + P8.fmt(state.l, 1) + ' м, R = ' + P8.fmt(res(), 3) + ' Ом', c);
    P8.formula(ctx, g, 'R = ρ · l / S', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('matSelect', function (v) { state.mat = v; update(); });
    P8.range('lenRange', function (v) { state.l = v; update(); });
    P8.range('areaRange', function (v) { state.S = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
