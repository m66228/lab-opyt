/* Физика 10 — Влажность воздуха. φ = p/p_нас·100%. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var R_V = 461.5;           // удельная газовая постоянная водяного пара, Дж/(кг·К)

  var state = { t: 20, m: 5, running: true, animT: 0 };
  var lab = null, parts = { label: {}, mols: [], ready: false };
  var graphPhi = null;

  // давление насыщенного пара при температуре T (°C), формула Магнуса, Па
  function psat(T) { return 610.94 * Math.exp(17.625 * T / (T + 243.04)); }
  // парциальное давление пара по влагосодержанию m (г/м³), Па
  function vaporP() { return (state.m / 1000) * R_V * (state.t + 273.15); }
  function phiAt(T) { return vaporP() / psat(T) * 100; }        // относительная влажность, %
  function dewPoint() {
    var p = vaporP();
    if (p <= 0) return NaN;
    var l = Math.log(p / 610.94);
    return 243.04 * l / (17.625 - l);
  }
  function saturated() { return vaporP() >= psat(state.t); }

  function update() {
    var o = $('tOut'); if (o) o.textContent = fmt(state.t, 2) + ' °C';
    o = $('mOut'); if (o) o.textContent = fmt(state.m, 2) + ' г/м³';
    var phi = phiAt(state.t);
    var dew = dewPoint();
    var f1 = $('f1'); if (f1) f1.textContent = 'φ = ' + fmt(phi, 1) + ' %' + (saturated() ? ' (насыщение)' : '');
    var f2 = $('f2'); if (f2) f2.textContent = 'Точка росы ≈ ' + (isFinite(dew) ? fmt(dew, 1) + ' °C' : '—');
    updateScene();
    if (graphPhi) graphPhi.redraw();
  }

  function drawPhi(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 40, xStep: 10, yMin: 0, yMax: 110,
      xLabel: 'температура T, °C', yLabel: 'φ, %',
      yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0, 40, function (T) { return Math.min(110, phiAt(T)); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(Math.min(110, phiAt(state.t))), 'T', c.accent);
    P.formula(ctx, g, 'φ = p / p_нас · 100%', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.2, 0], fov: 45 });
    if (!lab) return;

    parts.vessel = lab.addBox({ width: 3, height: 3, depth: 3, color: 0x94a3b8, x: 0, y: 1.5, z: 0, opacity: 0.1, transparent: true, side: 'double' });

    var i;
    for (i = 0; i < 20; i++) {
      parts.mols.push(lab.addSphere({
        radius: 0.08, color: 0x93c5fd, opacity: 0.9, transparent: true,
        x: (Math.random() - 0.5) * 2.6, y: 0.3 + Math.random() * 2.4, z: (Math.random() - 0.5) * 2.6
      }));
    }
    parts.ready = true;

    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      P.animTime(state.animT, 'animTime');
      animate(dt);
    });
    updateScene();
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var active = P.clamp(Math.round(state.m * 2), 2, parts.mols.length);   // число молекул ∝ m
    var sat = saturated();
    for (var i = 0; i < parts.mols.length; i++) {
      var mesh = parts.mols[i].mesh || parts.mols[i];
      mesh.visible = i < active;
      mesh.material.color.setHex(sat ? 0x2563eb : 0x93c5fd);
    }
    animate(0);
    P.setLabel(lab, parts.label,
      'T = ' + fmt(state.t, 0) + ' °C, ' + (sat ? 'роса' : 'пар'), 0, 3.2, 0, 0.26);
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var sat = saturated();
    var active = P.clamp(Math.round(state.m * 2), 2, parts.mols.length);
    var step = dt || 0.016;
    for (var i = 0; i < active; i++) {
      var mesh = parts.mols[i].mesh || parts.mols[i];
      if (sat) {
        mesh.position.y -= 0.6 * step;                 // конденсация — капли падают
        if (mesh.position.y < 0.1) mesh.position.y = 2.7;
      } else {
        mesh.position.y += 0.25 * step;                // пар поднимается
        if (mesh.position.y > 2.7) mesh.position.y = 0.2;
      }
      mesh.position.x += Math.sin(state.animT + i) * 0.004;
    }
  }

  P.init(function () {
    graphPhi = P.makeGraph('graphPhi', drawPhi);
    P.range('tRange', function (v) { state.t = v; update(); });
    P.range('mRange', function (v) { state.m = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
