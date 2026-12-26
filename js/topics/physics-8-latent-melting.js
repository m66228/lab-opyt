/* Физика 8 — §9 Удельная теплота плавления. Q = λ·m. График Q(m). */
(function () {
  'use strict';
  var P8 = window.Phys8;
  var SUB = {
    ice: { lam: 3.4e5, tm: 0, name: 'Лёд', color: 0xbfdbfe },
    tin: { lam: 5.9e4, tm: 232, name: 'Олово', color: 0x94a3b8 },
    lead: { lam: 2.5e4, tm: 327, name: 'Свинец', color: 0x64748b },
    aluminium: { lam: 3.9e5, tm: 660, name: 'Алюминий', color: 0xcbd5e1 },
    iron: { lam: 2.7e5, tm: 1538, name: 'Железо', color: 0x475569 }
  };
  var state = { sub: 'ice', m: 2, running: true };
  var lab = null, parts = { iceP: [], liquidP: [], label: {} };
  var graph = null;

  function sub() { return SUB[state.sub] || SUB.ice; }
  function heat(m) { return sub().lam * m; }
  function meltCycle() { return 0.5 + 0.35 * Math.sin((parts.t || 0) * 0.8); }

  function update() {
    var o = P8.$('massOut'); if (o) o.textContent = P8.fmt(state.m, 1) + ' кг';
    var Q = heat(state.m);
    P8.$('f1').textContent = 'Q = ' + P8.sci(sub().lam, 1) + ' · ' + P8.fmt(state.m, 1) + ' = ' + P8.sci(Q, 2) + ' Дж';
    P8.$('f2').textContent = 'Q = ' + P8.fmt(Q / 1000, 1) + ' кДж';
    P8.$('f3').textContent = 'λ = ' + P8.sci(sub().lam, 1) + ' Дж/кг, Tпл = ' + sub().tm + ' °C';
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = P8.$('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.5, phi: 1.05, target: [0, 1.4, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 2.6, height: 0.12, depth: 2.6, color: 0x475569, x: 0, y: 0.06, z: 0, metalness: 0.3 });
    parts.heater = lab.addBox({
      width: 1.8, height: 0.12, depth: 1.8, color: 0xf97316, emissive: 0x7c2d12,
      x: 0, y: 0.3, z: 0, roughness: 0.5
    });
    parts.solid = lab.addBox({
      width: 1.3, height: 1.3, depth: 1.3, color: 0xbfdbfe,
      x: 0, y: 1.01, z: 0, opacity: 0.4, transparent: true, depthWrite: false, roughness: 0.35
    });
    parts.liquid = lab.addBox({
      width: 1.45, height: 0.3, depth: 1.45, color: 0x38bdf8,
      x: 0, y: 0.51, z: 0, opacity: 0.45, transparent: true, depthWrite: false, roughness: 0.3
    });
    var i;
    for (i = 0; i < 18; i++) {
      var p = lab.addSphere({
        radius: 0.06, color: 0x3b82f6, x: (Math.random() - 0.5) * 0.9, y: 1.0,
        z: (Math.random() - 0.5) * 0.9, roughness: 0.4
      });
      parts.iceP.push({
        mesh: p, rx: p.position.x, ry: (Math.random() - 0.5) * 0.9, rz: p.position.z,
        ph: Math.random() * 6.28
      });
    }
    for (i = 0; i < 10; i++) {
      var w = lab.addSphere({
        radius: 0.05, color: 0x60a5fa, x: (Math.random() - 0.5) * 1.0, y: 0.5,
        z: (Math.random() - 0.5) * 1.0, roughness: 0.4
      });
      parts.liquidP.push({ mesh: w, rx: w.position.x, rz: w.position.z, ph: Math.random() * 6.28 });
    }
    lab.addLabel('Нагреватель', { x: 0, y: 0.02, z: 1.5, height: 0.24 });
    parts.t = 0;
    parts.ready = true;
    animate();
    updateScene();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      parts.t += dt;
      P8.animTime('animTime', parts.t);
      updateScene();
      animate();
    });
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var f = meltCycle();
    var s = sub();
    var solidH = 1.3 - 0.75 * f;
    var solidCy = 0.36 + solidH / 2;
    var liqH = 0.2 + 0.6 * f;
    var liqCy = 0.36 + liqH / 2;
    for (var i = 0; i < parts.iceP.length; i++) {
      var p = parts.iceP[i];
      var ph = parts.t * 3 + p.ph;
      p.mesh.position.x = p.rx + Math.sin(ph) * 0.025;
      p.mesh.position.y = solidCy + p.ry * (solidH / 1.3) + Math.sin(ph * 1.2) * 0.025;
      p.mesh.position.z = p.rz + Math.cos(ph) * 0.025;
    }
    for (i = 0; i < parts.liquidP.length; i++) {
      var w = parts.liquidP[i];
      w.mesh.position.x = w.rx + Math.sin(parts.t * 1.5 + w.ph) * 0.15;
      w.mesh.position.y = liqCy + Math.sin(parts.t * 2 + w.ph) * (liqH * 0.3);
      w.mesh.position.z = w.rz + Math.cos(parts.t * 1.3 + w.ph) * 0.12;
    }
    parts.solid.scale.y = solidH / 1.3;
    parts.solid.position.y = solidCy;
    parts.liquid.scale.y = liqH / 0.3;
    parts.liquid.position.y = liqCy;
    parts.heater.material.emissiveIntensity = 0.6 + 0.3 * Math.sin(parts.t * 4);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var s = sub();
    parts.solid.material.color.setHex(s.color);
    P8.setLabel(lab, parts.label,
      s.name + ': Q = ' + P8.fmt(heat(state.m) / 1000, 1) + ' кДж',
      0, 2.6, 0, 0.28);
  }

  function drawGraph(ctx, w, h, c) {
    var qMax = heat(10) / 1000;
    var yMax = Math.max(qMax * 1.1, 1);
    var g = P8.frame(ctx, w, h, {
      xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax,
      xLabel: 'масса m, кг', yLabel: 'Q, кДж', colors: c,
      yFmt: function (v) { return P8.fmt(v, yMax < 5 ? 1 : 0); }
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P8.curve(ctx, g, 0, 10, function (x) { return heat(x) / 1000; }, c, 2);
    P8.point(ctx, g, g.xOf(state.m), g.yOf(heat(state.m) / 1000),
      'm = ' + P8.fmt(state.m, 1) + ' кг, Q = ' + P8.fmt(heat(state.m) / 1000, 1) + ' кДж', c);
    P8.formula(ctx, g, 'Q = λ · m', c);
  }

  function init() {
    graph = P8.graph('graphMain', drawGraph);
    buildScene();
    P8.select('substanceSelect', function (v) { state.sub = v; update(); });
    P8.range('massRange', function (v) { state.m = v; update(); });
    P8.pause(state);
    P8.solution();
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
