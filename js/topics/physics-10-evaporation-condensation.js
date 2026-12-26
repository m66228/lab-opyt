/* Физика 10 — Испарение и конденсация. Насыщенный пар. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var K = 0.15;              // коэффициент пропорциональности (усл.)

  var state = { t: 40, a: 5, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ps: [], ready: false };
  var graphRate = null;

  function rateAt(T) { return K * state.a * T; }        // условная скорость испарения
  function surfaceHalfW() { return 0.9 + state.a * 0.14; }
  function surfaceHalfD() { return 0.7 + state.a * 0.10; }

  function update() {
    var o = $('tOut'); if (o) o.textContent = fmt(state.t, 2) + ' °C';
    o = $('aOut'); if (o) o.textContent = fmt(state.a, 2) + ' ед.';
    var f1 = $('f1');
    if (f1) f1.textContent = 'Скорость испарения = ' + fmt(rateAt(state.t), 1) + ' усл. ед./с';
    updateScene();
    if (graphRate) graphRate.redraw();
  }

  function drawRate(ctx, w, h, c) {
    var yMax = rateAt(80) * 1.1 || 1;
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 20, xMax: 80, xStep: 10, yMin: 0, yMax: yMax,
      xLabel: 'температура T, °C', yLabel: 'скорость, усл.',
      yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 20, 80, function (T) { return rateAt(T); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(rateAt(state.t)), 'T', c.accent);
    P.formula(ctx, g, 'vспар ≈ k · T · S', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.1, 0], fov: 45 });
    if (!lab) return;

    parts.surface = lab.addBox({ width: 1, height: 0.25, depth: 1, color: 0x3b82f6, x: 0, y: 0.12, z: 0, opacity: 0.7, transparent: true });
    var i;
    for (i = 0; i < 24; i++) {
      var s = lab.addSphere({ radius: 0.08, color: 0xbfdbfe, x: 0, y: -1, z: 0, opacity: 0.9, transparent: true });
      parts.ps.push({
        mesh: s,
        x: (Math.random() - 0.5) * 1.6, y: 0.3 + Math.random() * 2.2, z: (Math.random() - 0.5) * 1.2,
        ph: Math.random() * 6.28
      });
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
    var hw = surfaceHalfW(), hd = surfaceHalfD();
    parts.surface.scale.set(hw * 2, 1, hd * 2);
    parts.surface.position.y = 0.12;

    var active = P.clamp(Math.round(rateAt(state.t) / 6) + 2, 2, parts.ps.length);
    for (var i = 0; i < parts.ps.length; i++) {
      parts.ps[i].mesh.visible = i < active;
    }
    animate(0);
    P.setLabel(lab, parts.label, 'T = ' + fmt(state.t, 0) + ' °C, S = ' + fmt(state.a, 0), 0, 3.0, 0, 0.26);
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var hw = surfaceHalfW(), hd = surfaceHalfD();
    var speed = 0.4 + state.t / 40;            // выше T — быстрее вылет
    var active = P.clamp(Math.round(rateAt(state.t) / 6) + 2, 2, parts.ps.length);
    for (var i = 0; i < active; i++) {
      var p = parts.ps[i];
      p.y += speed * (dt || 0.016);
      p.x += Math.sin(state.animT * 2 + p.ph) * 0.002;
      if (p.y > 2.8) {
        p.y = 0.3;
        p.x = (Math.random() - 0.5) * hw * 1.8;
        p.z = (Math.random() - 0.5) * hd * 1.8;
      }
      p.mesh.position.set(P.clamp(p.x, -hw, hw), p.y, P.clamp(p.z, -hd, hd));
    }
  }

  P.init(function () {
    graphRate = P.makeGraph('graphRate', drawRate);
    P.range('tRange', function (v) { state.t = v; update(); });
    P.range('aRange', function (v) { state.a = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
