/* Химия 7 — Предмет химии. Физические и химические свойства. */
(function () {
  'use strict';
  var C = window.Chem7, $ = C.$, fmt = C.fmt;
  var SUBS = {
    water: { name: 'вода', rho: 1.0, mp: 0, bp: 100, color: 0x60a5fa },
    iron: { name: 'железо', rho: 7.87, mp: 1538, bp: 2862, color: 0x9ca3af },
    oxygen: { name: 'кислород', rho: 0.00143, mp: -219, bp: -183, color: 0xbfdbfe },
    salt: { name: 'поваренная соль', rho: 2.16, mp: 801, bp: 1465, color: 0xf8fafc },
    alcohol: { name: 'спирт', rho: 0.79, mp: -114, bp: 78, color: 0xe0f2fe }
  };
  var state = { sub: 'water', temp: 25, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false };
  var graph = null;

  function agg(s, t) {
    if (t < s.mp) return 'твёрдое';
    if (t < s.bp) return 'жидкость';
    return 'газ';
  }
  function stateNum(s, t) {
    if (t < s.mp) return 0;
    if (t < s.bp) return 1;
    return 2;
  }

  function update() {
    var s = SUBS[state.sub];
    if ($('rTempOut')) $('rTempOut').textContent = fmt(state.temp, 0) + ' °C';
    if ($('lvSub')) $('lvSub').textContent = s.name;
    if ($('lvRho')) $('lvRho').textContent = fmt(s.rho, 4) + ' г/см³';
    if ($('lvMp')) $('lvMp').textContent = fmt(s.mp, 0) + ' °C';
    if ($('lvBp')) $('lvBp').textContent = fmt(s.bp, 0) + ' °C';
    if ($('lvState')) $('lvState').textContent = agg(s, state.temp);
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function drawGraph(ctx, w, h, c) {
    var s = SUBS[state.sub];
    var g = C.frame(ctx, w, h, { c: c, xMin: -50, xMax: 150, xStep: 25, yMin: 0, yMax: 2, xLabel: 'T, °C', yLabel: 'состояние', yFmt: function (v) { return v === 0 ? 'тв.' : v === 1 ? 'жидк.' : 'газ'; } });
    if (g.plotW <= 10) return;
    // step curve
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    var steps = [{ x: -50, y: stateNum(s, -50) }];
    // transition at mp, bp
    var pts = [-50, s.mp, s.bp, 150];
    pts = pts.filter(function (v) { return v >= -50 && v <= 150; });
    pts.sort(function (a, b) { return a - b; });
    var cur = null;
    for (var i = 0; i < pts.length; i++) {
      var xv = pts[i];
      var yv = stateNum(s, xv + 0.5);
      if (cur === null) { ctx.moveTo(g.xOf(Math.max(-50, xv)), g.yOf(yv)); cur = yv; }
      else {
        ctx.lineTo(g.xOf(xv), g.yOf(cur));
        ctx.lineTo(g.xOf(xv), g.yOf(yv));
        cur = yv;
      }
    }
    ctx.lineTo(g.xOf(150), g.yOf(cur));
    ctx.stroke();
    C.point(ctx, g, g.xOf(state.temp), g.yOf(stateNum(s, state.temp)), agg(s, state.temp), c.accent);
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.05, target: [0, 0.9, 0] });
    if (!lab) return;
    parts.pedestal = lab.addCylinder({ radius: 0.9, height: 0.3, color: 0x94a3b8, y: 0.15 });
    parts.sample = lab.addSphere({ radius: 0.7, color: 0x60a5fa, y: 1.0 });
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      C.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var s = SUBS[state.sub];
    var amp = 0.01 + Math.max(0, state.temp + 273) / 5000;
    var j = Math.sin(state.animT * 6) * amp;
    parts.sample.position.y = 1.0 + j;
    parts.sample.rotation.y += 0.01;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var s = SUBS[state.sub];
    parts.sample.material.color.setHex(s.color);
    var st = agg(s, state.temp);
    var scale = st === 'газ' ? 0.35 : st === 'жидкость' ? 0.85 : 1.0;
    parts.sample.scale.setScalar(scale);
    if (st === 'жидкость') parts.sample.position.y = 0.6;
    else if (st === 'газ') parts.sample.position.y = 1.6;
    else parts.sample.position.y = 1.0;
    C.setLabel(lab, parts.label, s.name + ' · ' + st, 0, 2.4, 0, 0.28);
    animate();
  }

  C.init(function () {
    graph = C.makeGraph('graph1', drawGraph);
    C.chosen('selSub', function (v) { state.sub = v; update(); });
    C.range('rTemp', function (v) { state.temp = v; update(); });
    buildScene();
    C.pause(state);
    C.solution();
    update();
  });
})();
