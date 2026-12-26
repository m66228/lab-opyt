/* Физика 8 — §28 Постоянные магниты. F = K/r². График F(r). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var K = 3.2;
  var state = { poles: 'like', r: 4, running: true };
  var lab = null, parts = { left: [], right: [], labels: {}, label: {} };
  var graph = null;

  function forceAt(r) { return K / (r * r); }
  function force() { return forceAt(state.r); }
  function like() { return state.poles !== 'unlike'; }

  function update() {
    var o = P8.$('rOut'); if (o) o.textContent = P8.fmt(state.r, 1) + ' см';
    P8.$('f1').textContent = 'F = ' + P8.fmt(K, 1) + ' / ' + P8.fmt(state.r, 1) + '² = ' + P8.fmt(force(), 3) + ' Н';
    P8.$('f2').textContent = like() ? 'отталкивание (одноимённые полюса)' : 'притяжение (разноимённые полюса)';
    P8.$('f3').textContent = 'F₂ = F / 4 = ' + P8.fmt(force() / 4, 3) + ' Н';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.08, target: [0, 1.6, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 6.4, height: 0.1, depth: 1.8, color: 0x475569, x: 0, y: 0.8, z: 0, metalness: 0.25 });
    var i;
    for (i = 0; i < 2; i++) {
      parts.left.push(lab.addBox({ width: 0.65, height: 0.55, depth: 0.55, color: 0x3b82f6, x: -1.1 - i * 0.65, y: 1.4, z: 0, metalness: 0.2, roughness: 0.45 }));
      parts.right.push(lab.addBox({ width: 0.65, height: 0.55, depth: 0.55, color: 0xef4444, x: 1.1 + i * 0.65, y: 1.4, z: 0, metalness: 0.2, roughness: 0.45 }));
    }
    parts.ready = true;
    parts.t = 0;
    layout();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      layoutAnimated();
    });
  }

  function placeMagnet() {
    var gap = state.r * 0.2;
    var wob = like() ? Math.abs(Math.sin(parts.t * 3)) * 0.04 * force() * 3 : Math.sin(parts.t * 3) * 0.02;
    var g = Math.max(0.1, gap + wob);
    // Левый магнит: S слева, N справа
    parts.left[0].material.color.setHex(0x3b82f6);
    parts.left[1].material.color.setHex(0xef4444);
    parts.left[0].position.x = -(0.65 + g / 2 + 0.325);
    parts.left[1].position.x = -(g / 2 + 0.325);
    // Правый магнит: при одноимённых слева N, при разноимённых слева S
    parts.right[0].material.color.setHex(like() ? 0xef4444 : 0x3b82f6);
    parts.right[1].material.color.setHex(like() ? 0x3b82f6 : 0xef4444);
    parts.right[0].position.x = g / 2 + 0.325;
    parts.right[1].position.x = g / 2 + 0.65 + 0.325;
    return g;
  }

  function layout() {
    if (!lab || !parts.ready) return;
    placeMagnet();
    P8.setLabel(lab, parts.labels.s1, 'S', parts.left[0].position.x, 2.0, 0, 0.24);
    P8.setLabel(lab, parts.labels.n1, 'N', parts.left[1].position.x, 2.0, 0, 0.24);
    P8.setLabel(lab, parts.labels.n2, like() ? 'N' : 'S', parts.right[0].position.x, 2.0, 0, 0.24);
    P8.setLabel(lab, parts.labels.s2, like() ? 'S' : 'N', parts.right[1].position.x, 2.0, 0, 0.24);
    P8.setLabel(lab, parts.label,
      'F = ' + P8.fmt(force(), 3) + ' Н — ' + (like() ? 'отталкивание' : 'притяжение'),
      0, 2.75, 0, 0.28);
  }

  function layoutAnimated() { layout(); }

  function updateScene() {
    if (!lab || !parts.ready) return;
    layout();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(forceAt(1) * 1.1, 0.1);
    var g = P8.frame(ctx, w, h, {
      xMin: 1, xMax: 10, xStep: 2.25, yMin: 0, yMax: yMax,
      xLabel: 'расстояние r, см', yLabel: 'F, Н', colors: c,
      xFmt: function (v) { return P8.fmt(v, 1); },
      yFmt: function (v) { return P8.fmt(v, 1); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 1, 10, forceAt, c, 80);
    P8.point(ctx, g, g.xOf(state.r), g.yOf(force()),
      'r = ' + P8.fmt(state.r, 1) + ' см, F = ' + P8.fmt(force(), 3) + ' Н', c);
    P8.formula(ctx, g, 'F = K / r²', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('polesSelect', function (v) { state.poles = v; update(); });
    P8.range('rRange', function (v) { state.r = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
