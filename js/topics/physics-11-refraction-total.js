/* Физика 11 — Преломление. Полное внутреннее отражение. n·sin α = sin β. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { a: 45, n: 1.5, c: 42, mode: 'воздух→стекло', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {} };
  var graph = null;
  var MED = { 'воздух→стекло': 1.5, 'воздух→вода': 1.33 };
  var COL = { 'воздух→стекло': 0x93c5fd, 'воздух→вода': 0x38bdf8 };

  function critDeg() {
    if (state.n <= 1) return 90;
    return Math.asin(1 / state.n) * 180 / Math.PI;
  }
  function betaDeg(a) {
    var s = state.n * Math.sin(a * Math.PI / 180);
    if (s >= 1) return NaN;
    return Math.asin(s) * 180 / Math.PI;
  }
  function isTotal() { return state.n * Math.sin(state.a * Math.PI / 180) >= 1; }

  function drawGraph(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 90, xStep: 15, yMin: 0, yMax: 90, xLabel: 'α, °', yLabel: 'β, °' });
    if (g.plotW <= 10) return;
    var xr = Math.min(90, critDeg());
    P.curve(ctx, g, 0, xr, function (al) { var b = betaDeg(al); return isFinite(b) ? b : 90; }, c.accent, 2.5, 140);
    P.seg(ctx, g, critDeg(), 0, critDeg(), 90, '#ef4444', 1.5);
    P.seg(ctx, g, state.c, 0, state.c, 90, c.line, 1);
    if (!isTotal()) {
      P.point(ctx, g, g.xOf(state.a), g.yOf(betaDeg(state.a)), 'β', c.accent);
    } else {
      P.point(ctx, g, g.xOf(state.a), g.yOf(0), 'ПВО', '#ef4444');
    }
    P.formula(ctx, g, 'α\u2095\u1d63 = ' + fmt(critDeg(), 1) + '°  |  n·sin α = sin β', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.a, 1);
    if ($('bOut')) $('bOut').textContent = fmt(state.n, 2);
    if ($('cOut')) $('cOut').textContent = fmt(state.c, 1);
    if ($('result')) {
      var b = betaDeg(state.a);
      var r = 'n·sinα = ' + fmt(state.n, 2) + '·sin' + fmt(state.a, 1) + '° = ' + fmt(state.n * Math.sin(state.a * Math.PI / 180), 3);
      if (isTotal()) {
        $('result').textContent = r + ' ≥ 1 → полное внутреннее отражение (α ≥ α\u2095\u1d63 = ' + fmt(critDeg(), 1) + '°)';
      } else {
        $('result').textContent = r + ' = sinβ → β = ' + fmt(b, 1) + '°; α\u2095\u1d63 = ' + fmt(critDeg(), 1) + '°';
      }
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function geom() {
    var a = state.a * Math.PI / 180;
    var L = 2.6;
    var A = [-Math.sin(a) * L, -Math.cos(a) * L, 0];
    var O = [0, 0, 0];
    var B;
    if (isTotal()) {
      B = [Math.sin(a) * L, -Math.cos(a) * L, 0];
    } else {
      var b = Math.asin(Math.min(1, state.n * Math.sin(a)));
      B = [Math.sin(b) * L, Math.cos(b) * L, 0];
    }
    return { A: A, O: O, B: B, L: L };
  }

  function setLine(key, pts, color, opacity) {
    if (parts[key]) lab.remove(parts[key]);
    parts[key] = lab.addLine(pts, { color: color, opacity: opacity == null ? 1 : opacity });
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.4, phi: 1.1, target: [0, 0, 0] });
    if (!lab) return;
    lab.addBox({ width: 7, height: 2.6, depth: 4, color: 0xe2e8f0, x: 0, y: 1.3, z: 0, opacity: 0.06, transparent: true });
    parts.medium = lab.addBox({ width: 7, height: 2.6, depth: 4, color: COL[state.mode], x: 0, y: -1.3, z: 0, opacity: 0.3, transparent: true });
    parts.dot = lab.addSphere({ radius: 0.12, color: 0xfbbf24, emissive: 0xf59e0b, x: -1, y: -1, z: 0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate();
    });
    applyScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var r = geom();
    var total = 2 * r.L;
    var s = (state.animT * 2.2) % total;
    var x, y;
    if (s < r.L) {
      var t = s / r.L;
      x = r.A[0] * (1 - t); y = r.A[1] * (1 - t);
    } else {
      var t2 = (s - r.L) / r.L;
      x = r.B[0] * t2; y = r.B[1] * t2;
    }
    parts.dot.position.set(x, y, 0);
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var r = geom();
    setLine('inc', [r.A, r.O], 0xef4444);
    setLine('out', [r.O, r.B], isTotal() ? 0x22c55e : 0x3b82f6);
    setLine('norm', [[0, -1.6, 0], [0, 1.6, 0]], 0x64748b, 0.7);
    if (parts.medium && parts.medium.material) parts.medium.material.color.setHex(COL[state.mode] || 0x93c5fd);
    P.setLabel(lab, parts.label, state.mode + ': n = ' + fmt(state.n, 2) + ', α\u2095\u1d63 = ' + fmt(critDeg(), 1) + '°', 0, 2.2, 0, 0.28);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.a = v; update(); });
    P.range('bRange', function (v) { state.n = v; update(); });
    P.range('cRange', function (v) { state.c = v; update(); });
    P.chosen('modeSelect', function (v) {
      state.mode = v;
      state.n = MED[v] || 1.5;
      var el = $('bRange'); if (el) el.value = state.n;
      update();
    });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
