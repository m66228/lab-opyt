/* Физика 9 — §36 Закон сохранения энергии. E_k + E_p = const. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt, G = 9.8;
  var state = { h0: 2, v0: 2, type: 'pendulum', running: true, animT: 0, cycleT: 0 };
  var lab = null, parts = {
    pendPivot: null, pendString: null, pendBob: null,
    track: [], trackBall: null, pendGroup: null, trackGroup: null, label: {}
  };
  var graph = null, T = 6.0, L = 2.5, M = 1.0;

  function totalE() { return M * G * state.h0 + 0.5 * M * state.v0 * state.v0; }

  function pendulumState(tau) {
    var theta0 = Math.acos(P.clamp(1 - state.h0 / L, -1, 1));
    var omega0 = state.v0 / L;
    var omega = Math.sqrt(G / L);
    var theta = theta0 * Math.cos(omega * tau) + (omega0 / omega) * Math.sin(omega * tau);
    var thetaDot = -theta0 * omega * Math.sin(omega * tau) + omega0 * Math.cos(omega * tau);
    var height = L * (1 - Math.cos(theta));
    var speed = L * Math.abs(thetaDot);
    return { theta: theta, height: height, speed: speed, ek: 0.5 * M * speed * speed, ep: M * G * height };
  }

  function ballState(tau) {
    var omega = Math.sqrt(G * 0.5);
    var x0 = state.h0 > 0 ? -Math.sqrt(4 * state.h0) : 0;
    var A = Math.sqrt(x0 * x0 + (state.v0 / omega) * (state.v0 / omega));
    var phi = Math.atan2(-state.v0 / (A * omega + 1e-9), x0 / (A + 1e-9));
    var x = A * Math.cos(omega * tau + phi);
    var v = -A * omega * Math.sin(omega * tau + phi);
    var height = 0.25 * x * x;
    var speed = Math.abs(v);
    return { x: x, height: height, speed: speed, ek: 0.5 * M * speed * speed, ep: M * G * height };
  }

  function currentState(tau) { return state.type === 'pendulum' ? pendulumState(tau) : ballState(tau); }

  function update() {
    var o = $('heightOut'); if (o) o.textContent = fmt(state.h0, 1) + ' м';
    o = $('speedOut'); if (o) o.textContent = fmt(state.v0, 1) + ' м/с';
    var E = totalE();
    var s0 = currentState(0);
    $('f1').textContent = 'E = ' + fmt(E, 1) + ' Дж';
    $('f2').textContent = 'E_k0 = ' + fmt(s0.ek, 1) + ' Дж';
    $('f3').textContent = 'E_p0 = ' + fmt(s0.ep, 1) + ' Дж';
    var vbottom = Math.sqrt(2 * E / M);
    $('f4').textContent = 'v_max ≈ ' + fmt(vbottom, 1) + ' м/с (если вся энергия кинетическая)';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.38, phi: 1.14, target: [0, 2.0, 0], fov: 45 });
    if (!lab) return;
    var THREE = lab.THREE;
    lab.addBox({ width: 7.5, height: 0.1, depth: 2.0, color: 0x94a3b8, x: 0, y: 0.05, z: 0, opacity: 0.6 });

    // Маятник
    parts.pendGroup = new THREE.Group();
    lab.scene.add(parts.pendGroup);
    parts.pendPivot = lab.addSphere({ radius: 0.16, color: 0x64748b, x: 0, y: 4.0, z: 0, parent: parts.pendGroup, metalness: 0.3 });
    parts.pendString = lab.addLine([[0, 4.0, 0], [0, 1.5, 0]], { color: 0x475569, parent: parts.pendGroup });
    parts.pendBob = lab.addSphere({ radius: 0.28, color: 0x3b82f6, x: 0, y: 1.5, z: 0, parent: parts.pendGroup, metalness: 0.2, roughness: 0.35 });

    // Желоб (парабола)
    parts.trackGroup = new THREE.Group();
    lab.scene.add(parts.trackGroup);
    for (var i = -18; i <= 18; i++) {
      var xi = i * 0.25;
      var yi = 0.25 * xi * xi;
      lab.addBox({ width: 0.23, height: 0.12, depth: 0.8, color: 0x10b981, x: xi, y: yi + 0.06, z: 0, parent: parts.trackGroup, metalness: 0.2, roughness: 0.4 });
    }
    parts.trackBall = lab.addSphere({ radius: 0.25, color: 0xf59e0b, x: -2.0, y: 1.25, z: 0, parent: parts.trackGroup, metalness: 0.2, roughness: 0.35 });

    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT);
      animate();
    });
  }

  function setLine(line, pts) {
    if (!line || !lab) return;
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
  }

  function animate() {
    if (!lab || !parts.ready) return;
    parts.pendGroup.visible = state.type === 'pendulum';
    parts.trackGroup.visible = state.type === 'ball';
    var tau = state.animT % T;
    if (state.type === 'pendulum') {
      var ps = pendulumState(tau);
      var x = L * Math.sin(ps.theta);
      var y = 4.0 - L * Math.cos(ps.theta);
      parts.pendBob.position.set(x, y, 0);
      setLine(parts.pendString, [[0, 4.0, 0], [x, y, 0]]);
    } else {
      var bs = ballState(tau);
      var bx = bs.x;
      var by = 0.25 * bx * bx + 0.25;
      parts.trackBall.position.set(bx, by, 0);
    }
    var cs = currentState(tau);
    P.setLabel(lab, parts.label, 'E = ' + fmt(totalE(), 1) + ' Дж; E_k = ' + fmt(cs.ek, 1) + '; E_p = ' + fmt(cs.ep, 1), 0, 4.8, 0, 0.3);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var E = totalE();
    var yMax = Math.max(1, Math.ceil(E * 1.15));
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: T, xStep: 1, yMin: 0, yMax: yMax, xLabel: 'время t, с', yLabel: 'E, Дж' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.curve(ctx, g, 0, T, function (t) { return currentState(t).ek; }, c.accent, 2.5);
    P.curve(ctx, g, 0, T, function (t) { return currentState(t).ep; }, '#10b981', 2.5);
    // Полная энергия — горизонтальная линия
    ctx.strokeStyle = '#f59e0b'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(g.padL, g.yOf(E)); ctx.lineTo(g.padL + g.plotW, g.yOf(E)); ctx.stroke(); ctx.setLineDash([]);
    var tau = state.animT % T;
    var cs = currentState(tau);
    P.point(ctx, g, g.xOf(tau), g.yOf(cs.ek), 'E_k = ' + fmt(cs.ek, 1), c.accent);
    P.point(ctx, g, g.xOf(tau), g.yOf(cs.ep), 'E_p = ' + fmt(cs.ep, 1), '#10b981');
    P.formula(ctx, g, 'E_k + E_p = ' + fmt(E, 1) + ' Дж', '#f59e0b');
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.chosen('typeSelect', function (v) { state.type = v; update(); });
    P.range('heightRange', function (v) { state.h0 = v; update(); });
    P.range('speedRange', function (v) { state.v0 = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
