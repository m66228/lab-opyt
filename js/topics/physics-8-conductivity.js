/* Физика 8 — §3 Теплопроводность. Стержень нагрет с одного конца. График T(x). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var T0 = 20, X = 0.3, LEN = 0.5, SCALE = 8;
  var MAT = {
    copper: { a: 1.1e-4, name: 'Медь' },
    aluminium: { a: 8.8e-5, name: 'Алюминий' },
    steel: { a: 1.2e-5, name: 'Сталь' },
    glass: { a: 3.4e-7, name: 'Стекло' }
  };
  var state = { mat: 'copper', t: 300, Th: 300, running: true };
  var lab = null, parts = { segs: [], particles: [], label: {} };
  var graph = null;

  function aVal() { return (MAT[state.mat] || MAT.copper).a; }
  function depth() { return Math.sqrt(2 * aVal() * state.t); }
  function tempAt(x) {
    var L = depth();
    if (L <= 0) return x === 0 ? state.Th : T0;
    return T0 + (state.Th - T0) * Math.exp(-x / L);
  }

  function update() {
    var o = P8.$('timeOut'); if (o) o.textContent = P8.fmt(state.t, 0) + ' с';
    o = P8.$('tempOut'); if (o) o.textContent = P8.fmt(state.Th, 0) + ' °C';
    var L = depth(), T = tempAt(X);
    P8.$('f1').textContent = 'T = ' + P8.fmt(T0, 0) + ' + (' + P8.fmt(state.Th, 0) + ' − ' + T0 + ') · e^(−' +
      P8.fmt(X, 1) + ' / ' + P8.fmt(L, 3) + ') = ' + P8.fmt(T, 1) + ' °C';
    P8.$('f2').textContent = 'L = √(2 · ' + P8.sci(aVal(), 1) + ' · ' + P8.fmt(state.t, 0) + ') = ' + P8.fmt(L, 3) + ' м';
    P8.$('f3').textContent = 'ΔT = ' + P8.fmt(T, 1) + ' − ' + T0 + ' = ' + P8.fmt(T - T0, 1) + ' °C';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.55, phi: 1.05, target: [0, 1.4, 0], fov: 45 });
    if (!lab) return;
    var n = 12, i, j;
    for (i = 0; i < n; i++) {
      var cx = -LEN * SCALE / 2 + (i + 0.5) * (LEN * SCALE / n);
      var seg = lab.addBox({
        width: LEN * SCALE / n - 0.02, height: 0.55, depth: 0.55,
        color: 0x93c5fd, x: cx, y: 1.4, z: 0, metalness: 0.25, roughness: 0.4
      });
      parts.segs.push({ mesh: seg, xm: (i + 0.5) * (LEN / n) });
      for (j = 0; j < 2; j++) {
        var p = lab.addSphere({
          radius: 0.06, color: 0x3b82f6,
          x: cx + (Math.random() - 0.5) * 0.2, y: 1.4 + (Math.random() - 0.5) * 0.3,
          z: (Math.random() - 0.5) * 0.3, roughness: 0.4
        });
        parts.particles.push({
          mesh: p, seg: parts.segs.length - 1, bx: p.position.x, by: p.position.y, bz: p.position.z,
          ph: Math.random() * 6.28
        });
      }
    }
    parts.heater = lab.addBox({
      width: 0.35, height: 1.0, depth: 0.9, color: 0xf97316, emissive: 0x7c2d12,
      x: -LEN * SCALE / 2 - 0.3, y: 1.4, z: 0, roughness: 0.5
    });
    lab.addLabel('Нагреватель', { x: -LEN * SCALE / 2 - 0.3, y: 2.35, z: 0, height: 0.24 });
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
    for (var i = 0; i < parts.particles.length; i++) {
      var p = parts.particles[i];
      var seg = parts.segs[p.seg];
      var T = seg ? tempAt(seg.xm) : T0;
      var k = Math.min(1, Math.max(0, (T - T0) / 200));
      var amp = 0.03 + 0.08 * k;
      p.mesh.position.x = p.bx + Math.sin(parts.t * (3 + 14 * k) + p.ph) * amp;
      p.mesh.position.y = p.by + Math.cos(parts.t * (2.5 + 12 * k) + p.ph) * amp;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var span = Math.max(1, state.Th - T0);
    for (var i = 0; i < parts.segs.length; i++) {
      var s = parts.segs[i];
      var T = tempAt(s.xm);
      var k = Math.min(1, Math.max(0, (T - T0) / span));
      s.mesh.material.color.setRGB(0.35 + 0.62 * k, 0.5 - 0.3 * k, 0.95 - 0.8 * k);
      if (s.mesh.material.emissive) s.mesh.material.emissive.setRGB(k * 0.35, k * 0.08, 0);
    }
    if (parts.heater && parts.heater.material) {
      parts.heater.material.emissiveIntensity = 0.6 + 0.4 * Math.min(1, (state.Th - 100) / 400);
    }
    P8.setLabel(lab, parts.label,
      (MAT[state.mat] || MAT.copper).name + ': T(0,3 м) = ' + P8.fmt(tempAt(X), 1) + ' °C',
      0, 2.45, 0, 0.28);
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(state.Th + 40, 100);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: LEN, xStep: 0.1, yMin: 0, yMax: yMax,
      xLabel: 'расстояние x, м', yLabel: 'T, °C', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, LEN, tempAt, c, 60);
    P8.point(ctx, g, g.xOf(X), g.yOf(tempAt(X)),
      'x = 0,3 м, T = ' + P8.fmt(tempAt(X), 1) + ' °C', c);
    P8.formula(ctx, g, 'T(x) = T₀ + (Tг − T₀)·e^(−x/L)', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('matSelect', function (v) { state.mat = v; update(); });
    P8.range('timeRange', function (v) { state.t = v; update(); });
    P8.range('tempRange', function (v) { state.Th = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
