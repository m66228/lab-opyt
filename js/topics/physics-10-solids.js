/* Физика 10 — Строение твёрдых тел. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { type: 'кристаллическое', mat: 'алюминий', t: 300, running: true, animT: 0 };
  var lab = null, parts = { label: {}, prevType: '' };
  var graphV = null;

  var NN = 27;
  var colTab = { 'алюминий': 0xcbd5e1, 'железо': 0x78716c, 'медь': 0xb45309, 'стекло': 0x94a3b8, 'лёд': 0x93c5fd, 'песок': 0xd6d3d1 };
  // Коэффициент объёмного расширения, 1/К.
  var alphaTab = { 'алюминий': 6.9e-5, 'железо': 3.6e-5, 'медь': 5.1e-5, 'стекло': 2.7e-5, 'лёд': 1.5e-4, 'песок': 6.0e-5 };

  function volRel() { return 1 + (alphaTab[state.mat] || 5e-5) * (state.t - 300); }

  function drawV(ctx, w, h, c) {
    var a = alphaTab[state.mat] || 5e-5;
    var g = P.frame(ctx, w, h, { c: c, xMin: 200, xMax: 500, xStep: 50, yMin: 0.98, yMax: 1.03, xLabel: 'T, К', yLabel: 'V/V₀' });
    if (g.plotW <= 10) return;
    P.curve(ctx, g, 200, 500, function (T) { return 1 + a * (T - 300); }, c.accent, 2.5);
    P.point(ctx, g, g.xOf(state.t), g.yOf(volRel()), 'T', c.accent);
  }

  function update() {
    var o = $('tOut'); if (o) o.textContent = fmt(state.t, 0) + ' К';
    var el = $('f1');
    if (el) el.textContent = 'V/V₀ = ' + fmt(volRel(), 4) + ' (' + state.mat + ')';
    state.animT = 0;
    updateScene();
    if (graphV) graphV.redraw();
  }

  function latticePos(i) {
    return {
      x: (i % 3 - 1) * 1.1,
      y: Math.floor(i / 9) * 1.1 + 0.6,
      z: (Math.floor(i / 3) % 3 - 1) * 1.1
    };
  }

  function randomPos() {
    return {
      x: (Math.random() - 0.5) * 2.8,
      y: 0.4 + Math.random() * 2.0,
      z: (Math.random() - 0.5) * 2.8
    };
  }

  function buildScene() {
    var stage = $('scene3d');
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.0, target: [0, 1.4, 0] });
    if (!lab) return;
    lab.addBox({ width: 5, height: 0.06, depth: 4, color: 0x94a3b8, x: 0, y: 0.03, z: 0, opacity: 0.4 });
    parts.ps = [];
    for (var i = 0; i < NN; i++) {
      var home = latticePos(i);
      var sp = lab.addSphere({ radius: 0.22, color: 0x64748b, x: home.x, y: home.y, z: home.z });
      sp.userData.home = home;
      sp.userData.rand = randomPos();
      sp.userData.ph = [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28];
      parts.ps.push(sp);
    }
    parts.prevType = '';
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (state.running) { state.animT += dt; animate(); P.animTime(state.animT, 'animTime'); }
    });
    applyScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var crystal = state.type === 'кристаллическое';
    var amp = 0.04 + 0.18 * P.clamp((state.t - 200) / 300, 0, 1);
    var freq = 2.5 * Math.sqrt(state.t / 300);
    for (var i = 0; i < parts.ps.length; i++) {
      var sp = parts.ps[i];
      var base = crystal ? sp.userData.home : sp.userData.rand;
      var a = crystal ? amp : amp * 1.8; // у аморфного тела размах больше
      var ph = sp.userData.ph;
      var drift = crystal ? 0 : 0.12; // медленное блуждание в аморфном теле
      sp.position.x = base.x + Math.sin(state.animT * freq + ph[0]) * a + Math.sin(state.animT * 0.4 + i) * drift;
      sp.position.y = base.y + Math.sin(state.animT * freq * 1.13 + ph[1]) * a;
      sp.position.z = base.z + Math.sin(state.animT * freq * 0.9 + ph[2]) * a + Math.cos(state.animT * 0.5 + i) * drift;
    }
  }

  function applyScene() {
    if (!lab || !parts.ready) return;
    if (state.type !== parts.prevType) {
      if (state.type === 'аморфное') {
        for (var k = 0; k < parts.ps.length; k++) parts.ps[k].userData.rand = randomPos();
      }
      parts.prevType = state.type;
    }
    var c = colTab[state.mat] || 0x64748b;
    for (var i = 0; i < parts.ps.length; i++) if (parts.ps[i].material) parts.ps[i].material.color.setHex(c);
    var typeTxt = state.type === 'кристаллическое' ? 'кристалл' : 'аморфное';
    P.setLabel(lab, parts.label, typeTxt + ' · ' + state.mat, 0, 3.0, 0, 0.3);
    animate();
  }

  function updateScene() { applyScene(); }

  P.init(function () {
    graphV = P.makeGraph('graphV', drawV);
    P.chosen('typeSelect', function (v) { state.type = v; update(); });
    P.chosen('matSelect', function (v) { state.mat = v; update(); });
    P.range('tRange', function (v) { state.t = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
