/* Физика 9 — §20 Силы трения. Fтр = μN, N = mg. Графики Fтр(m), Fтр(μ). */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var G = 10, CYCLE = 5, state = { m: 5, mu: 0.4, surface: 'wood', running: true, animT: 0 };
  var lab = null, parts = { block: null, floor: null, arrowF: null, arrowN: null, arrowG: null, label: {}, labelF: {} };
  var graphM = null, graphMu = null, START_X = -3.6;
  var SURFACES = {
    wood: { mu: 0.4, color: 0xb45309, name: 'дерево' },
    metal: { mu: 0.3, color: 0x64748b, name: 'металл' },
    ice: { mu: 0.05, color: 0x7dd3fc, name: 'лёд' }
  };

  function normal() { return state.m * G; }
  function friction() { return state.mu * normal(); }
  function accel() { return state.mu * G; }

  function update() {
    var o = $('massOut'); if (o) o.textContent = fmt(state.m, 1) + ' кг';
    o = $('muOut'); if (o) o.textContent = fmt(state.mu, 2);
    $('f1').textContent = 'N = ' + fmt(state.m, 1) + ' · 10 = ' + fmt(normal(), 1) + ' Н';
    $('f2').textContent = 'Fтр = ' + fmt(state.mu, 2) + ' · ' + fmt(normal(), 1) + ' = ' + fmt(friction(), 2) + ' Н';
    $('f3').textContent = 'a = ' + fmt(state.mu, 2) + ' · 10 = ' + fmt(accel(), 2) + ' м/с²';
    $('f4').textContent = fmt(state.mu, 2) + ' · ' + fmt(state.m, 1) + ' · 10 = ' + fmt(friction(), 2) + ' Н';
    state.animT = 0;
    updateScene();
    if (graphM) graphM.redraw();
    if (graphMu) graphMu.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.4, phi: 1.12, target: [0, 1.0, 0], fov: 45 });
    if (!lab) return;
    parts.floor = lab.addBox({ width: 10.6, height: 0.3, depth: 2.4, color: SURFACES[state.surface].color, x: 0, y: 0.15, z: 0, metalness: 0.15, roughness: 0.7 });
    lab.addBox({ width: 10.6, height: 0.08, depth: 0.25, color: 0x334155, x: 0, y: 0.33, z: -1.28 });
    parts.block = lab.addBox({ width: 1.25, height: 0.72, depth: 0.95, color: 0x4f46e5, x: START_X, y: 0.67, z: 0, metalness: 0.15, roughness: 0.5 });
    lab.addBox({ width: 1.0, height: 0.06, depth: 0.8, color: 0x818cf8, x: 0, y: 0.39, z: 0, parent: parts.block });
    lab.addLabel('Брусок', { x: 0, y: 0.62, z: 0, height: 0.22, parent: parts.block });
    parts.arrowF = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444 });
    parts.arrowN = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x3b82f6 });
    parts.arrowG = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xf59e0b });
    parts.ready = true;
    updateScene();
    animate();
    lab.onFrame(function (dt) {
      if (!parts.ready || !state.running) return;
      state.animT += dt;
      P.animTime(state.animT % CYCLE);
      animate();
    });
  }

  function setArrow(line, x0, y0, x1, y1) {
    if (!line) return;
    var dx = x1 - x0, dy = y1 - y0, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len, hx = Math.min(0.25, len);
    var pts = [
      new lab.THREE.Vector3(x0, y0, 0), new lab.THREE.Vector3(x1, y1, 0),
      new lab.THREE.Vector3(x1, y1, 0), new lab.THREE.Vector3(x1 - ux * hx - uy * 0.12, y1 - uy * hx + ux * 0.12, 0),
      new lab.THREE.Vector3(x1, y1, 0), new lab.THREE.Vector3(x1 - ux * hx + uy * 0.12, y1 - uy * hx - ux * 0.12, 0)
    ];
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var t = state.animT % CYCLE;
    var vs = 1.25, aS = 0.28 + state.mu * 1.25;
    var ts = vs / aS;
    var moving = t < ts;
    var d = moving ? vs * t - 0.5 * aS * t * t : 0.5 * vs * ts;
    var x = START_X + d;
    parts.block.position.x = x;
    parts.block.rotation.z = moving ? 0 : 0;
    parts.arrowF.visible = moving;
    if (moving) {
      var fLen = P.clamp(friction() * 0.13, 0.25, 1.9);
      setArrow(parts.arrowF, x - 0.68, 0.92, x - 0.68 - fLen, 0.92);
    }
    var nLen = P.clamp(normal() * 0.055, 0.35, 1.8);
    setArrow(parts.arrowN, x + 0.35, 1.05, x + 0.35, 1.05 + nLen);
    setArrow(parts.arrowG, x - 0.35, 0.45, x - 0.35, 0.45 - nLen);
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.floor.material.color.setHex(SURFACES[state.surface].color);
    P.setLabel(lab, parts.label, 'N = ' + fmt(normal(), 1) + ' Н; Fтр = μN = ' + fmt(friction(), 2) + ' Н; μ = ' + fmt(state.mu, 2) + ' (' + SURFACES[state.surface].name + ')', 0, 2.55, 0, 0.3);
    animate();
  }

  function drawM(ctx, w, h, c) {
    var yMax = Math.max(5, Math.ceil((state.mu * G * 10) * 1.12 / 5) * 5);
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, xLabel: 'масса m, кг', yLabel: 'Fтр, Н' });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 10, state.mu * G * 10, '#ef4444', 2.5);
    P.point(ctx, g, g.xOf(state.m), g.yOf(friction()), 'm = ' + fmt(state.m, 1) + ' кг; Fтр = ' + fmt(friction(), 2) + ' Н', '#ef4444');
    P.formula(ctx, g, 'Fтр = μ·g·m  (μ = ' + fmt(state.mu, 2) + ')', '#ef4444');
  }

  function drawMu(ctx, w, h, c) {
    var yMax = Math.max(5, Math.ceil((state.m * G) * 1.12 / 5) * 5);
    var g = P.frame(ctx, w, h, { c: c, xMin: 0, xMax: 1, xStep: 0.2, yMin: 0, yMax: yMax, xLabel: 'коэффициент трения μ', yLabel: 'Fтр, Н', xFmt: function (v) { return fmt(v, 1); } });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    P.seg(ctx, g, 0, 0, 1, state.m * G, '#3b82f6', 2.5);
    P.point(ctx, g, g.xOf(state.mu), g.yOf(friction()), 'μ = ' + fmt(state.mu, 2) + '; Fтр = ' + fmt(friction(), 2) + ' Н', '#3b82f6');
    P.formula(ctx, g, 'Fтр = m·g·μ  (m = ' + fmt(state.m, 1) + ' кг)', '#3b82f6');
  }

  P.init(function () {
    graphM = P.makeGraph('graphM', drawM);
    graphMu = P.makeGraph('graphMu', drawMu);
    buildScene();
    P.chosen('surfaceSelect', function (v) {
      state.surface = v; state.mu = SURFACES[v].mu;
      $('muRange').value = state.mu;
      update();
    });
    P.range('massRange', function (v) { state.m = v; update(); });
    P.range('muRange', function (v) { state.mu = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
