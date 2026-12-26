/* Физика 11 — Пружинный и математический маятники. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var G = 9.8;
  var state = { a: 0.5, b: 50.0, c: 1.0, mode: 'пружинный', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;

  function period() {
    if (state.mode === 'математический') return 2 * Math.PI * Math.sqrt(Math.max(0.05, state.c) / G);
    return 2 * Math.PI * Math.sqrt(Math.max(0.05, state.a) / Math.max(0.1, state.b));
  }
  function omega() { return 2 * Math.PI / Math.max(0.05, period()); }

  function drawGraph(ctx, w, h, c) {
    var T = Math.max(0.05, period());
    var tMax = T * 3, yM = 0.6;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: tMax, yMin: -yM, yMax: yM,
      xStep: P.niceStep(tMax / 4), yStep: P.niceStep(2 * yM / 4),
      xLabel: 't, с', yLabel: 'x, м',
      xFmt: function (v) { return fmt(v, 1); }, yFmt: function (v) { return fmt(v, 1); }
    });
    if (g.plotW <= 10) return;
    var fn = function (t) { return 0.5 * Math.sin(omega() * t); };
    P.curve(ctx, g, 0, tMax, fn, c.accent, 2.5, 160);
    var tm = state.animT % tMax;
    P.point(ctx, g, g.xOf(tm), g.yOf(fn(tm)), 'x=' + fmt(fn(tm), 2) + ' м', c.accent);
    P.formula(ctx, g, 'T = ' + fmt(T, 3) + ' с, ν = ' + fmt(1 / T, 2) + ' Гц', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 2) + ' кг';
    if ($('bOut')) $('bOut').textContent = fmt(state.b, 1) + ' Н/м';
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 2) + ' м';
    var T = period();
    if ($('result')) {
      if (state.mode === 'математический') {
        $('result').textContent = 'T = 2π√(l/g) = ' + fmt(T, 3) + ' с; ν = ' + fmt(1 / T, 2) +
          ' Гц (l = ' + fmt(state.c, 2) + ' м, g = ' + fmt(G, 1) + ')';
      } else {
        $('result').textContent = 'T = 2π√(m/k) = ' + fmt(T, 3) + ' с; ν = ' + fmt(1 / T, 2) +
          ' Гц (m = ' + fmt(state.a, 2) + ' кг, k = ' + fmt(state.b, 1) + ' Н/м)';
      }
    }
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.5, phi: 1.0, target: [0, 2.6, 0] });
    if (!lab) return;
    // Пружинный маятник
    parts.spring = { support: lab.addBox({ width: 3, height: 0.25, depth: 1.4, color: 0x94a3b8, x: 0, y: 5, z: 0 }),
      spring: lab.addCylinder({ radius: 0.12, height: 1, color: 0x38bdf8, x: 0, y: 4, z: 0 }),
      bob: lab.addBox({ width: 1.1, height: 1.1, depth: 1.1, color: 0x4f46e5, x: 0, y: 2.6, z: 0 }) };
    // Математический маятник
    parts.math = { pivot: lab.addBox({ width: 2.6, height: 0.25, depth: 1.0, color: 0x94a3b8, x: 0, y: 5, z: 0 }),
      string: lab.addCylinder({ radius: 0.05, height: 1, color: 0xf59e0b, x: 0, y: 4, z: 0 }),
      ball: lab.addSphere({ radius: 0.45, color: 0xf59e0b, x: 0, y: 2.6, z: 0 }) };
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      P.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    if (state.mode === 'математический') {
      var L = P.clamp(0.8 + state.c * 0.5, 0.8, 6.0);
      var th = 0.5 * Math.sin(omega() * state.animT);
      var ball = parts.math.ball, str = parts.math.string;
      var px = 0, py = 5, dx = L * Math.sin(th), dy = -L * Math.cos(th);
      str.scale.y = L;
      str.rotation.z = th;
      str.position.set(px + dx / 2, py + dy / 2, 0);
      ball.position.set(px + dx, py + dy, 0);
    } else {
      var L0 = 1.6, elong = P.clamp(state.a / Math.max(0.1, state.b), 0, 1.4) * 0.6;
      var len = P.clamp(L0 + elong + 0.35 * Math.sin(omega() * state.animT), 0.6, 4.4);
      var sp = parts.spring.spring;
      sp.scale.y = len;
      sp.position.y = 5 - len / 2;
      parts.spring.bob.position.y = 5 - len;
      parts.spring.bob.rotation.y += 0.012;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var math = state.mode === 'математический';
    setVisibleSpring(!math);
    setVisibleMath(math);
    P.setLabel(lab, parts.label,
      state.mode + ': T=' + fmt(period(), 3) + ' с, ν=' + fmt(1 / period(), 2) + ' Гц',
      math ? -2 : 0, 5.7, 0, 0.3);
    animate();
  }

  function setVisibleSpring(v) {
    parts.spring.support.visible = v;
    parts.spring.spring.visible = v;
    parts.spring.bob.visible = v;
  }
  function setVisibleMath(v) {
    parts.math.pivot.visible = v;
    parts.math.string.visible = v;
    parts.math.ball.visible = v;
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.b = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
