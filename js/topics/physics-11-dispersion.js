/* Физика 11 — Дисперсия. n(λ) = A + B/λ². */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { lam: 550, ang: 60, n: 1.5, mode: 'призма', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, spectrum: [] };
  var graph = null;
  var B = 0.008, LAM0 = 550;

  function nOf(lam) {
    if (!(lam > 0)) lam = LAM0;
    return Math.max(1.0, state.n + B * (1e6 / (lam * lam) - 1e6 / (LAM0 * LAM0)));
  }
  function devOf(lam) { return (nOf(lam) - 1) * state.ang; }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    var r, g, b;
    function hue(p, q, t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    if (s === 0) { r = g = b = l; }
    else {
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      r = hue(p, q, h + 1 / 3); g = hue(p, q, h); b = hue(p, q, h - 1 / 3);
    }
    return (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
  }
  function lamColor(lam) {
    var t = P.clamp((lam - 380) / (750 - 380), 0, 1);
    return hslToHex(270 - 270 * t, 0.95, 0.5);
  }

  function drawGraph(ctx, w, h, c) {
    var n1 = nOf(380), n2 = nOf(760);
    var yMin = Math.min(n1, n2) - 0.02, yMax = Math.max(n1, n2) + 0.02;
    var g = P.frame(ctx, w, h, { c: c, xMin: 380, xMax: 760, xStep: 76, yMin: yMin, yMax: yMax, xLabel: 'λ, нм', yLabel: 'n', yFmt: function (v) { return fmt(v, 2); } });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 380, 760, function (l) { return nOf(l); }, c.accent, 2.5, 160);
    P.point(ctx, g, g.xOf(state.lam), g.yOf(nOf(state.lam)), 'λ = ' + fmt(state.lam, 0) + ' нм', c.accent);
    P.formula(ctx, g, 'n(λ) = ' + fmt(state.n, 2) + ' + B/λ²;  δ = (n−1)·A', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.lam, 0);
    if ($('bOut')) $('bOut').textContent = fmt(state.ang, 1);
    if ($('cOut')) $('cOut').textContent = fmt(state.n, 2);
    if ($('result')) {
      $('result').textContent = 'n(' + fmt(state.lam, 0) + ' нм) = ' + fmt(nOf(state.lam), 4) +
        '; δ = (n−1)·A = (' + fmt(nOf(state.lam), 4) + '−1)·' + fmt(state.ang, 1) + '° = ' + fmt(devOf(state.lam), 2) + '°';
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function setLine(key, pts, color) {
    if (parts[key]) lab.remove(parts[key]);
    parts[key] = lab.addLine(pts, { color: color });
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.3, phi: 1.2, target: [0, 0, 0] });
    if (!lab) return;
    parts.prism = lab.addCylinder({ radius: 1.3, height: 1.6, segments: 3, color: 0xdbeafe, opacity: 0.32, transparent: true, rx: Math.PI / 2 });
    parts.dot = lab.addSphere({ radius: 0.1, color: 0xffffff, emissive: 0xfef3c7, x: -3, y: 0, z: 0 });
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
    var s = (state.animT * 3) % 4;
    parts.dot.position.set(-3 + s, 0.2, 0);
    parts.dot.visible = s < 2.3;
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    setLine('white', [[-3, 0.2, 0], [-0.75, 0.2, 0]], 0xffffff);
    var i, lam, ang, S = [0.75, 0.2, 0];
    for (i = 0; i < parts.spectrum.length; i++) lab.remove(parts.spectrum[i]);
    parts.spectrum = [];
    for (i = 0; i < 7; i++) {
      lam = 400 + i * 50;
      ang = P.clamp(devOf(lam) * 0.05, 0.02, 1.2);
      parts.spectrum.push(lab.addLine([S, [S[0] + Math.cos(ang) * 2.4, S[1] - Math.sin(ang) * 2.4, 0]], { color: lamColor(lam) }));
    }
    P.setLabel(lab, parts.label, 'λ = ' + fmt(state.lam, 0) + ' нм, n = ' + fmt(nOf(state.lam), 3) + ', δ = ' + fmt(devOf(state.lam), 1) + '°', 0, 2.2, 0, 0.28);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.lam = v; update(); });
    P.range('bRange', function (v) { state.ang = v; update(); });
    P.range('cRange', function (v) { state.n = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
