/* Физика 10 — Кипение. T_кип растёт с давлением. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var B = 29;                // коэффициент связи T_кип и давления (вода), °C

  var state = { p: 1.0, running: true, animT: 0 };
  var lab = null, parts = { label: {}, bubbles: [], ready: false };
  var graphT = null;

  // температура кипения воды при давлении p (в атмосферах): 100 °C при p = 1 атм
  function boilT(p) { return 100 + B * Math.log(p); }
  function intensity() { return P.clamp((boilT(state.p) - 60) / 60, 0.05, 1); }

  function update() {
    var o = $('pOut'); if (o) o.textContent = fmt(state.p, 2) + ' атм';
    var f1 = $('f1');
    if (f1) f1.textContent = 'T_кип = ' + fmt(boilT(state.p), 1) + ' °C (' + fmt(boilT(state.p) + 273, 0) + ' К)';
    updateScene();
    if (graphT) graphT.redraw();
  }

  function drawT(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0.3, xMax: 2, xStep: 0.3, yMin: 60, yMax: 125,
      xLabel: 'давление p, атм', yLabel: 'T_кип, °C',
      yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 0.3, 2, function (p) { return boilT(p); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.p), g.yOf(boilT(state.p)), 'p = ' + fmt(state.p, 2) + ' атм', c.accent);
    P.formula(ctx, g, 'T_кип растёт с давлением', c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.1, 0], fov: 45 });
    if (!lab) return;

    parts.liquid = lab.addCylinder({ radius: 0.92, height: 1.6, color: 0x3b82f6, x: 0, y: 0.8, z: 0, opacity: 0.7, transparent: true });
    parts.pot = lab.addCylinder({ radiusTop: 1, radiusBottom: 1, height: 3, color: 0x94a3b8, x: 0, y: 1.5, z: 0, opacity: 0.16, transparent: true, side: 'double', openEnded: true });

    var i;
    for (i = 0; i < 20; i++) {
      parts.bubbles.push(lab.addSphere({
        radius: 0.1 + Math.random() * 0.06, color: 0xffffff, opacity: 0.8, transparent: true,
        x: (Math.random() - 0.5) * 1.2, y: Math.random() * 1.5, z: (Math.random() - 0.5) * 1.2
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
    var I = intensity();
    // жидкость теплее — сдвиг цвета к «горячему»
    parts.liquid.material.color.setRGB(0.23 + 0.7 * I, 0.5 - 0.3 * I, 0.95 - 0.8 * I);
    var active = Math.round(4 + I * 16);
    for (var i = 0; i < parts.bubbles.length; i++) {
      parts.bubbles[i].visible = i < active;
    }
    animate(0);
    P.setLabel(lab, parts.label, 'T = ' + fmt(boilT(state.p), 0) + ' °C, p = ' + fmt(state.p, 2) + ' атм', 0, 3.0, 0, 0.26);
  }

  function animate(dt) {
    if (!lab || !parts.ready) return;
    var I = intensity();
    var speed = 0.3 + I * 1.4;
    for (var i = 0; i < parts.bubbles.length; i++) {
      var b = parts.bubbles[i];
      if (!b.visible) continue;
      b.position.y += speed * (dt || 0.016);
      b.position.x += Math.sin(state.animT * 3 + i) * 0.004;
      if (b.position.y > 1.55) {
        b.position.y = 0.1;
        b.position.x = (Math.random() - 0.5) * 1.2;
        b.position.z = (Math.random() - 0.5) * 1.2;
        b.scale.setScalar(0.7 + I * 0.9);
      }
    }
  }

  P.init(function () {
    graphT = P.makeGraph('graphT', drawT);
    P.range('pRange', function (v) { state.p = v; update(); });

    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
