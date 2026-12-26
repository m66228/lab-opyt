/* Физика 9 — §29 Центр тяжести. Виды равновесия. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var state = { type: 'stable', targetTilt: 8, visTilt: 8, running: true, animT: 0 };
  var lab = null, parts = {
    stable: null, unstable: null, indiff: null, gravity: null, proj: null,
    label: {}, labelS: {}, labelU: {}, labelI: {}
  };
  var FLOOR_Y = 0.15;

  function rad(deg) { return deg * Math.PI / 180; }
  function cfg() {
    if (state.type === 'unstable') return { cgY: 1.25, base: 0.28, cgColor: 0xfacc15 };
    if (state.type === 'indifferent') return { cgY: 0.7, base: 0.7, cgColor: 0xfacc15 };
    return { cgY: 0.42, base: 1.0, cgColor: 0xfacc15 };
  }

  function update() {
    var o = $('tiltRangeOut'); if (o) o.textContent = fmt(state.targetTilt, 0) + '°';
    var a = rad(state.targetTilt), c = cfg();
    var out;
    if (state.type === 'indifferent') {
      $('f1').textContent = 'на оси шара, высота постоянна';
      $('f2').textContent = 'точка касания (шар на плоскости)';
      $('f3').textContent = 'при перекатывании высота C не меняется';
      $('f4').textContent = 'безразличное равновесие: шар остаётся в новом положении';
    } else {
      var xC = c.cgY * Math.sin(a);
      out = xC > c.base;
      $('f1').textContent = state.type === 'stable' ? 'низко, у основания тела' : 'высоко, над узкой опорой';
      $('f2').textContent = state.type === 'stable' ? 'широкая — проекция C внутри опоры' : 'узкая — проекция C легко выходит за опору';
      $('f3').textContent = 'x_C = ' + fmt(xC, 2) + ' (усл. ед.) при α = ' + fmt(state.targetTilt, 0) + '°; ' + (out ? 'вышла за опору' : 'внутри опоры');
      $('f4').textContent = state.type === 'stable'
        ? 'устойчивое: тело вернётся в исходное положение'
        : (out ? 'неустойчивое: при таком наклоне тело опрокидывается' : 'неустойчивое: при малом наклоне вернётся, при большем — опрокинется');
    }
    if (!state.running) state.visTilt = state.targetTilt;
    updateScene();
  }

  function buildGroup(kind) {
    var g = new lab.THREE.Group();
    g.position.set(0, FLOOR_Y, 0);
    lab.scene.add(g);
    if (kind === 'stable') {
      lab.addCylinder({ radiusTop: 0.55, radiusBottom: 1.0, height: 1.1, color: 0x4f46e5, x: 0, y: 0.55, z: 0, parent: g, metalness: 0.15, roughness: 0.45 });
      lab.addSphere({ radius: 0.13, color: 0xfacc15, x: 0, y: 0.42, z: 0, parent: g, emissive: 0x713f12 });
      lab.addLine([[-1.0, 0.02, 0.6], [1.0, 0.02, 0.6]], { color: 0x10b981, parent: g });
      lab.addLine([[-1.0, 0.02, 0.6], [-1.0, 0.25, 0.6]], { color: 0x10b981, parent: g });
      lab.addLine([[1.0, 0.02, 0.6], [1.0, 0.25, 0.6]], { color: 0x10b981, parent: g });
      lab.addLabel('C', { x: 0, y: 0.78, z: 0, height: 0.25, parent: g });
    } else if (kind === 'unstable') {
      lab.addCylinder({ radiusTop: 0.34, radiusBottom: 0.28, height: 2.2, color: 0xf97316, x: 0, y: 1.1, z: 0, parent: g, metalness: 0.15, roughness: 0.45 });
      lab.addSphere({ radius: 0.12, color: 0xfacc15, x: 0, y: 1.25, z: 0, parent: g, emissive: 0x713f12 });
      lab.addLine([[-0.28, 0.02, 0.6], [0.28, 0.02, 0.6]], { color: 0xf59e0b, parent: g });
      lab.addLine([[-0.28, 0.02, 0.6], [-0.28, 0.25, 0.6]], { color: 0xf59e0b, parent: g });
      lab.addLine([[0.28, 0.02, 0.6], [0.28, 0.25, 0.6]], { color: 0xf59e0b, parent: g });
      lab.addLabel('C', { x: 0, y: 1.62, z: 0, height: 0.25, parent: g });
    } else {
      lab.addSphere({ radius: 0.7, color: 0x10b981, x: 0, y: 0.7, z: 0, parent: g, roughness: 0.35, metalness: 0.1 });
      lab.addSphere({ radius: 0.12, color: 0xfacc15, x: 0, y: 0.7, z: 0, parent: g, emissive: 0x713f12 });
      lab.addLabel('C', { x: 0, y: 1.0, z: 0, height: 0.25, parent: g });
    }
    return g;
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 11, theta: 0.38, phi: 1.16, target: [0, 1.3, 0], fov: 45 });
    if (!lab) return;
    lab.addBox({ width: 5.5, height: 0.16, depth: 3.0, color: 0x64748b, x: 0, y: 0.07, z: 0, metalness: 0.25, roughness: 0.55 });
    parts.stable = buildGroup('stable');
    parts.unstable = buildGroup('unstable');
    parts.indiff = buildGroup('indifferent');
    parts.gravity = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444 });
    parts.proj = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x10b981 });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT);
      if (Math.abs(state.visTilt - state.targetTilt) > 0.02) {
        state.visTilt += (state.targetTilt - state.visTilt) * Math.min(1, dt * 6);
      } else {
        state.visTilt = state.targetTilt;
      }
      animate();
    });
  }

  function setLinePts(line, pts, color) {
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts.map(function (p) { return new lab.THREE.Vector3(p[0], p[1], p[2]); }));
    if (color != null && line.material) line.material.color.setHex(color);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var tilt = state.running ? state.visTilt : state.targetTilt;
    var a = rad(tilt), c = cfg();
    var g = state.type === 'stable' ? parts.stable : (state.type === 'unstable' ? parts.unstable : parts.indiff);
    parts.stable.visible = state.type === 'stable';
    parts.unstable.visible = state.type === 'unstable';
    parts.indiff.visible = state.type === 'indifferent';
    var cgX, cgY;
    if (state.type === 'indifferent') {
      g.rotation.z = -a;
      g.position.x = 0.7 * Math.sin(a);
      g.position.y = FLOOR_Y;
      cgX = g.position.x;
      cgY = FLOOR_Y + 0.7;
    } else {
      g.rotation.z = -a;
      g.position.x = 0;
      g.position.y = FLOOR_Y + c.base * Math.sin(a);
      cgX = c.cgY * Math.sin(a);
      cgY = g.position.y + c.cgY * Math.cos(a);
    }
    var inside = true;
    if (state.type === 'unstable') inside = cgX <= c.base;
    if (state.type === 'stable') inside = true;
    var col = state.type === 'indifferent' ? 0x10b981 : (inside ? 0x10b981 : 0xef4444);
    // Линия проекции от центра тяжести до пола
    setLinePts(parts.proj, [[cgX, cgY, 0.05], [cgX, FLOOR_Y, 0.05]], col);
    // Стрелка силы тяжести вниз
    var len = state.type === 'unstable' ? 0.85 : (state.type === 'indifferent' ? 0.62 : 0.45);
    setLinePts(parts.gravity, [
      [cgX, cgY, 0.08], [cgX, cgY - len, 0.08],
      [cgX, cgY - len, 0.08], [cgX - 0.12, cgY - len + 0.2, 0.08],
      [cgX, cgY - len, 0.08], [cgX + 0.12, cgY - len + 0.2, 0.08]
    ], 0xef4444);
    g.visible = true;
  }

  function typeName() {
    if (state.type === 'stable') return 'Устойчивое равновесие';
    if (state.type === 'unstable') return 'Неустойчивое равновесие';
    return 'Безразличное равновесие';
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var info;
    if (state.type === 'indifferent') info = 'высота C не меняется';
    else {
      var a = rad(state.targetTilt), c = cfg();
      info = 'x_C = ' + fmt(c.cgY * Math.sin(a), 2) + (c.cgY * Math.sin(a) > c.base ? ' — вне опоры' : ' — внутри опоры');
    }
    P.setLabel(lab, parts.label, typeName() + '; α = ' + fmt(state.targetTilt, 0) + '°; ' + info, 0, 3.0, 0, 0.31);
    animate();
  }

  P.init(function () {
    buildScene();
    P.chosen('eqSelect', function (v) {
      state.type = v;
      state.visTilt = state.targetTilt;
      update();
    });
    P.range('tiltRange', function (v) {
      state.targetTilt = v;
      if (!state.running) state.visTilt = v;
      update();
    });
    P.pause(state);
    P.solution();
    update();
  });
})();
