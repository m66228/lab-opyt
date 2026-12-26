/* Физика 10 — Строение жидкостей. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { t: 300, liq: 'вода', running: true, animT: 0 };
  var lab = null, parts = { label: {} };
  var graphRho = null;

  var NN = 24;
  var colTab = { 'вода': 0x3b82f6, 'масло': 0xfbbf24, 'спирт': 0xa78bfa, 'ртуть': 0x94a3b8, 'мёд': 0xd97706, 'глицерин': 0x34d399 };
  // Плотность при 20 °C (293 К) и коэффициент объёмного расширения, 1/К.
  var rhoTab = {
    'вода': { rho0: 1000, beta: 2.07e-4 },
    'масло': { rho0: 900, beta: 7.0e-4 },
    'спирт': { rho0: 789, beta: 1.10e-3 },
    'ртуть': { rho0: 13600, beta: 1.82e-4 },
    'мёд': { rho0: 1400, beta: 5.0e-4 },
    'глицерин': { rho0: 1260, beta: 4.9e-4 }
  };

  function ref() { return rhoTab[state.liq] || rhoTab['вода']; }

  // Плотность при температуре T: ρ(T) = ρ₀ / (1 + β·(T − T₀)).
  function rhoAt(T) {
    var r = ref();
    return r.rho0 / (1 + r.beta * (T - 293));
  }

  function drawRho(ctx, w, h, c) {
    var top = rhoAt(200), low = rhoAt(400);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 200, xMax: 400, xStep: 40,
      yMin: low * 0.99, yMax: top * 1.01,
      xLabel: 'T, К', yLabel: 'ρ, кг/м³',
      yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 200, 400, function (T) { return rhoAt(T); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(rhoAt(state.t)), 'T', c.accent);
  }

  function update() {
    var o = $('tOut'); if (o) o.textContent = fmt(state.t, 0) + ' К';
    var el = $('f1');
    if (el) el.textContent = 'ρ(' + fmt(state.t, 0) + ' К) = ' + fmt(rhoAt(state.t), 0) + ' кг/м³ (' + state.liq + ')';
    state.animT = 0;
    updateScene();
    if (graphRho) graphRho.redraw();
  }

  // Ближний порядок: частица колеблется около своего «дома», но может кочевать.
  function homePos(i) {
    return {
      x: (i % 4 - 1.5) * 0.9,
      y: Math.floor(i / 12) * 0.9 + 0.55,
      z: (Math.floor(i / 4) % 3 - 1) * 0.9
    };
  }

  function particleRadius() {
    return P.clamp(0.13 * Math.cbrt(ref().rho0 / 1000), 0.13, 0.30);
  }

  function buildScene() {
    var stage = $('scene3d');
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.2, 0] });
    if (!lab) return;
    lab.addBox({ width: 4.4, height: 0.06, depth: 3.4, color: 0x94a3b8, x: 0, y: 0.03, z: 0, opacity: 0.4 });
    parts.ps = [];
    for (var i = 0; i < NN; i++) {
      var home = homePos(i);
      var sp = lab.addSphere({ radius: particleRadius(), color: 0x3b82f6, x: home.x, y: home.y, z: home.z });
      sp.userData.home = home;
      sp.userData.rad = particleRadius();
      sp.userData.ph = [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28];
      parts.ps.push(sp);
    }
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (state.running) { state.animT += dt; animate(); P.animTime(state.animT, 'animTime'); }
    });
    applyScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    // С ростом T колебания частиц быстрее и размашистее.
    var amp = 0.03 + 0.13 * P.clamp((state.t - 200) / 200, 0, 1);
    var freq = 2.0 * Math.sqrt(state.t / 300);
    var mob = 0.10; // подвижность: жидкость течёт, координация только ближняя
    for (var i = 0; i < parts.ps.length; i++) {
      var sp = parts.ps[i];
      var base = sp.userData.home;
      var ph = sp.userData.ph;
      sp.position.x = base.x + Math.sin(state.animT * freq + ph[0]) * amp + Math.sin(state.animT * 0.35 + ph[0]) * mob;
      sp.position.y = base.y + Math.sin(state.animT * freq * 1.1 + ph[1]) * amp * 0.8;
      sp.position.z = base.z + Math.sin(state.animT * freq * 0.9 + ph[2]) * amp + Math.cos(state.animT * 0.4 + ph[2]) * mob;
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    var c = colTab[state.liq] || 0x3b82f6;
    var rad = particleRadius();
    for (var i = 0; i < parts.ps.length; i++) {
      var sp = parts.ps[i];
      if (sp.material) sp.material.color.setHex(c);
      // Плотную жидкость изображаем более крупными «молекулами».
      if (Math.abs(rad - sp.userData.rad) > 1e-4) {
        sp.geometry.dispose();
        sp.geometry = new lab.THREE.SphereGeometry(rad, 20, 16);
        sp.userData.rad = rad;
      }
    }
    P.setLabel(lab, parts.label, state.liq + ' · ρ ≈ ' + fmt(ref().rho0, 0), 0, 2.6, 0, 0.3);
    animate();
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphRho = P.makeGraph('graphRho', drawRho);
    P.chosen('liqSelect', function (v) { state.liq = v; update(); });
    P.range('tRange', function (v) { state.t = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
