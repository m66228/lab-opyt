/* Физика 9 — §18 Третий закон Ньютона. Две тележки отталкиваются; F₁₂ = −F₂₁. */
(function () {
  'use strict';
  var P = window.Phys9, $ = P.$, fmt = P.fmt;
  var TMAX = 8, T_INT = 1.5, CYCLE = 3.6, state = { F: 10, running: true, animT: 0 };
  var lab = null, parts = { left: null, right: null, arrowL: null, arrowR: null, label: {} };
  var graph = null, START_X = 0.95;

  function update() {
    var o = $('forceOut'); if (o) o.textContent = fmt(state.F, 0) + ' Н';
    $('f1').textContent = '|F₁₂| = |F₂₁| = F = ' + fmt(state.F, 0) + ' Н';
    $('f2').textContent = 'F₁₂ направлена влево, F₂₁ — вправо (противоположно)';
    $('f3').textContent = 'a₁ = ' + fmt(state.F, 0) + ' / 1 = ' + fmt(state.F, 0) + ' м/с² (влево)';
    $('f4').textContent = 'a₂ = ' + fmt(state.F, 0) + ' / 1 = ' + fmt(state.F, 0) + ' м/с² (вправо)';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildCart(parent, color) {
    lab.addBox({ width: 1.3, height: 0.42, depth: 0.95, color: color, x: 0, y: 0.62, z: 0, parent: parent, metalness: 0.2, roughness: 0.45 });
    lab.addBox({ width: 1.38, height: 0.08, depth: 1.02, color: 0x334155, x: 0, y: 0.43, z: 0, parent: parent });
    lab.addCylinder({ radius: 0.24, height: 1.04, color: 0x1e293b, x: -0.38, y: 0.27, z: 0, rx: Math.PI / 2, parent: parent });
    lab.addCylinder({ radius: 0.24, height: 1.04, color: 0x1e293b, x: 0.38, y: 0.27, z: 0, rx: Math.PI / 2, parent: parent });
    lab.addCylinder({ radius: 0.16, height: 0.3, color: 0xf59e0b, x: 0, y: 0.9, z: 0, parent: parent });
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 12, theta: 0.4, phi: 1.12, target: [0, 1.1, 0], fov: 45 });
    if (!lab) return;
    var THREE = lab.THREE;
    lab.addBox({ width: 10.6, height: 0.08, depth: 1.8, color: 0x94a3b8, x: 0, y: 0.03, z: 0, opacity: 0.6 });
    parts.left = new THREE.Group();
    parts.right = new THREE.Group();
    lab.scene.add(parts.left);
    lab.scene.add(parts.right);
    buildCart(parts.left, 0x4f46e5);
    buildCart(parts.right, 0x10b981);
    lab.addLabel('A', { x: 0, y: 1.45, z: 0, height: 0.27, parent: parts.left });
    lab.addLabel('B', { x: 0, y: 1.45, z: 0, height: 0.27, parent: parts.right });
    parts.arrowL = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0xef4444 });
    parts.arrowR = lab.addLine([[0, 0, 0], [1, 0, 0]], { color: 0x3b82f6 });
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

  function setArrow(line, x0, y, x1) {
    if (!line) return;
    var dir = x1 >= x0 ? 1 : -1, len = Math.abs(x1 - x0), hx = Math.min(0.27, len);
    var pts = [
      new lab.THREE.Vector3(x0, y, 0), new lab.THREE.Vector3(x1, y, 0),
      new lab.THREE.Vector3(x1, y, 0), new lab.THREE.Vector3(x1 - dir * hx, y + 0.14, 0),
      new lab.THREE.Vector3(x1, y, 0), new lab.THREE.Vector3(x1 - dir * hx, y - 0.14, 0)
    ];
    line.geometry.dispose();
    line.geometry = new lab.THREE.BufferGeometry().setFromPoints(pts);
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var t = state.animT % CYCLE;
    var aVis = 0.2 + state.F * 0.02;
    var d;
    if (t <= T_INT) d = 0.5 * aVis * t * t;
    else d = 0.5 * aVis * T_INT * T_INT + aVis * T_INT * (t - T_INT);
    var xl = -START_X - d, xr = START_X + d;
    parts.left.position.x = xl;
    parts.right.position.x = xr;
    var active = t <= T_INT;
    parts.arrowL.visible = active;
    parts.arrowR.visible = active;
    if (active) {
      var len = 0.35 + state.F * 0.07;
      setArrow(parts.arrowL, xl, 1.9, xl - len);
      setArrow(parts.arrowR, xr, 1.9, xr + len);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    P.setLabel(lab, parts.label, 'F₁₂ = −F₂₁;  |F| = ' + fmt(state.F, 0) + ' Н;  силы приложены к разным тележкам', 0, 2.55, 0, 0.3);
    animate();
  }

  function drawGraph(ctx, w, h, c) {
    var yMax = Math.max(5, Math.ceil(state.F * 1.25 / 5) * 5);
    var g = P.frame(ctx, w, h, {
      c: c, xMin: 0, xMax: TMAX, xStep: 2, yMin: -yMax, yMax: yMax,
      xLabel: 'время t, с', yLabel: 'F, Н'
    });
    if (g.plotW <= 10 || g.plotH <= 10) return;
    ctx.strokeStyle = c.strong; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(g.padL, g.yOf(0)); ctx.lineTo(g.padL + g.plotW, g.yOf(0)); ctx.stroke();
    // Импульс взаимодействия: F₂₁ на правую тележку (+), F₁₂ на левую (−)
    P.seg(ctx, g, 0, state.F, T_INT, state.F, '#3b82f6', 2.5);
    P.seg(ctx, g, 0, -state.F, T_INT, -state.F, '#ef4444', 2.5);
    P.seg(ctx, g, T_INT, state.F, T_INT, 0, '#3b82f6', 2.5);
    P.seg(ctx, g, T_INT, -state.F, T_INT, 0, '#ef4444', 2.5);
    P.seg(ctx, g, 0, state.F, T_INT, state.F, '#3b82f6', 2.5);
    P.seg(ctx, g, 0, -state.F, T_INT, -state.F, '#ef4444', 2.5);
    // Нулевые участки
    P.seg(ctx, g, T_INT, 0, TMAX, 0, c.text, 1.2);
    // Вертикальная линия конца взаимодействия
    ctx.strokeStyle = c.text; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(g.xOf(T_INT), g.padT); ctx.lineTo(g.xOf(T_INT), g.padT + g.plotH); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#3b82f6'; ctx.fillText('F₂₁ на B: +' + fmt(state.F, 0) + ' Н', g.xOf(0) + 8, g.yOf(state.F) - 6);
    ctx.fillStyle = '#ef4444'; ctx.fillText('F₁₂ на A: −' + fmt(state.F, 0) + ' Н', g.xOf(0) + 8, g.yOf(-state.F) + 16);
    P.formula(ctx, g, 'F₁₂ = −F₂₁ (модули равны)', c.accent);
  }

  P.init(function () {
    graph = P.makeGraph('graphMain', drawGraph);
    buildScene();
    P.range('forceRange', function (v) { state.F = v; update(); });
    P.pause(state);
    P.solution();
    update();
  });
})();
