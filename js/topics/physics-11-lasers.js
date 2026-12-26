/* Физика 11 — Лазеры. Энергия фотона E = hν. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { P: 1, nu: 4, gain: 10, mode: 'лазер', running: true, animT: 0 };
  var lab = null, parts = { ready: false, label: {}, rays: [], photons: [] };
  var graph = null;
  var H = 6.63e-34, EV = 1.6e-19, NRAY = 9, NPH = 6;

  function energyJ() { return H * state.nu * 1e14; }
  function energyEV() { return energyJ() / EV; }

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
  function lamColor(nu) {
    var lam = 3000 / Math.max(0.1, nu); // нм
    var t = P.clamp((lam - 380) / (750 - 380), 0, 1);
    return hslToHex(270 - 270 * t, 0.95, 0.5);
  }

  function drawGraph(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: 4.5, yStep: 1, xLabel: 'ν, 10¹⁴ Гц', yLabel: 'E, эВ' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 10, function (x) { return x * H * 1e14 / EV; }, c.accent, 2.5, 120);
    P.point(ctx, g, g.xOf(state.nu), g.yOf(energyEV()), 'E = ' + fmt(energyEV(), 2) + ' эВ', c.accent);
    P.formula(ctx, g, 'E = hν,  h = 6,63·10⁻³⁴ Дж·с', c.strong);
  }

  function update() {
    if ($('aOut')) $('aOut').textContent = fmt(state.P, 1);
    if ($('bOut')) $('bOut').textContent = fmt(state.nu, 1);
    if ($('cOut')) $('cOut').textContent = fmt(state.gain, 1);
    if ($('result')) {
      $('result').textContent = 'E = hν = 6,63·10⁻³⁴·' + fmt(state.nu, 1) + '·10¹⁴ = ' + fmt(energyJ(), 3) +
        ' Дж;  E в эВ = ' + fmt(energyJ(), 3) + '/1,6·10⁻¹⁹ = ' + fmt(energyEV(), 3) + ' эВ';
    }
    if (graph) graph.redraw();
    applyScene();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.4, phi: 1.2, target: [0, 0, 0] });
    if (!lab) return;
    var i, x, line;
    for (i = 0; i < NRAY; i++) {
      x = -0.8 + 1.6 * i / (NRAY - 1);
      line = lab.addLine([[x, 0, -1], [x, 0, 1]], { color: 0xef4444 });
      parts.rays.push(line);
    }
    for (i = 0; i < NPH; i++) {
      parts.photons.push(lab.addSphere({ radius: 0.07, color: 0xfbbf24, emissive: 0xf59e0b, x: 0, y: 0, z: -1 }));
    }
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
    var len = P.clamp(1 + state.gain * 0.15, 1, 4);
    var i;
    for (i = 0; i < parts.photons.length; i++) {
      var ph = parts.photons[i];
      var s = ((state.animT * 2 + i * len / parts.photons.length) % len) - len / 2;
      ph.position.set(-0.8 + 1.6 * i / (NPH - 1), 0, s);
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var col = lamColor(state.nu);
    var op = P.clamp(0.15 + state.P * 0.08, 0.15, 0.95);
    var len = P.clamp(1 + state.gain * 0.15, 1, 4);
    var i;
    for (i = 0; i < parts.rays.length; i++) {
      var ln = parts.rays[i];
      if (ln.material) { ln.material.color.setHex(col); ln.material.opacity = op; ln.material.transparent = true; }
      ln.scale.set(1, 1, len);
    }
    for (i = 0; i < parts.photons.length; i++) {
      var ph = parts.photons[i];
      if (ph.material) { ph.material.color.setHex(col); ph.material.emissive.setHex(col); }
      ph.visible = state.P > 0.2;
    }
    P.setLabel(lab, parts.label, 'P = ' + fmt(state.P, 1) + ' Вт, ν = ' + fmt(state.nu, 1) + '·10¹⁴ Гц, E = ' + fmt(energyEV(), 2) + ' эВ', 0, 1.4, 0, 0.28);
    animate();
  }

  P.init(function () {
    graph = P.makeGraph('graph', drawGraph);
    P.range('aRange', function (v) { state.P = v; update(); });
    P.range('bRange', function (v) { state.nu = v; update(); });
    P.range('cRange', function (v) { state.gain = v; update(); });
    P.chosen('modeSelect', function (v) { state.mode = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
