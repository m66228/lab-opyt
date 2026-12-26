/* Физика 10 — Линии напряжённости. */
(function () {
  'use strict';
  var P = window.Phys10, $ = P.$, fmt = P.fmt;
  var state = { q1: 3, q2: -3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, lines: [], ready: false };
  var graphDir = null;

  function lineCount() { return P.clamp(Math.round((Math.abs(state.q1) + Math.abs(state.q2)) / 1.5), 3, 10); }
  function signColor(q) { return q >= 0 ? 0xef4444 : 0x3b82f6; }
  function isOpposite() { return (state.q1 * state.q2) < 0; }
  function chargeRadius(q) { return 0.18 + Math.min(Math.abs(q), 5) * 0.035; }

  function drawChargePx(ctx, x, y, q) {
    var r = 8 + Math.abs(q) * 1.7;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = q >= 0 ? '#ef4444' : '#3b82f6'; ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 15px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(q >= 0 ? '+' : '−', x, y + 1);
  }
  function arrowPx(ctx, x0, y0, x1, y1, color) {
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    var a = Math.atan2(y1 - y0, x1 - x0), s = 6;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - s * Math.cos(a - 0.5), y1 - s * Math.sin(a - 0.5));
    ctx.lineTo(x1 - s * Math.cos(a + 0.5), y1 - s * Math.sin(a + 0.5));
    ctx.closePath(); ctx.fill();
  }

  function drawDir(ctx, w, h, c) {
    var g = P.frame(ctx, w, h, { c: c, xMin: -2, xMax: 2, xStep: 1, yMin: -1.5, yMax: 1.5, xLabel: 'x', yLabel: 'y', yFmt: function (v) { return fmt(v, 1); } });
    if (g.plotW <= 10) return;
    var cx1 = g.xOf(-1.1), cx2 = g.xOf(1.1), cy = g.yOf(0);
    var cnt = lineCount(), opp = isOpposite();
    var r1 = 8 + Math.abs(state.q1) * 1.7, r2 = 8 + Math.abs(state.q2) * 1.7;
    var colA = state.q1 >= 0 ? '#ef4444' : '#3b82f6';
    var colB = state.q2 >= 0 ? '#ef4444' : '#3b82f6';
    var i, off, ang, len, sx, ex;
    if (opp) {
      sx = cx1 + r1 - 1; ex = cx2 - r2 + 1;
      for (i = 0; i < cnt; i++) {
        off = (i - (cnt - 1) / 2) * 15;
        ctx.strokeStyle = colA; ctx.lineWidth = 1.5; ctx.beginPath();
        ctx.moveTo(sx, cy);
        ctx.quadraticCurveTo((sx + ex) / 2, cy + off, ex, cy);
        ctx.stroke();
      }
    } else {
      len = 40;
      for (i = 0; i < cnt; i++) {
        ang = i * 2 * Math.PI / cnt;
        arrowPx(ctx, cx1 + r1 * Math.cos(ang), cy + r1 * Math.sin(ang), cx1 + (r1 + len) * Math.cos(ang), cy + (r1 + len) * Math.sin(ang), colA);
        arrowPx(ctx, cx2 + r2 * Math.cos(ang), cy + r2 * Math.sin(ang), cx2 + (r2 + len) * Math.cos(ang), cy + (r2 + len) * Math.sin(ang), colB);
      }
    }
    drawChargePx(ctx, cx1, cy, state.q1);
    drawChargePx(ctx, cx2, cy, state.q2);
    P.formula(ctx, g, 'N = ' + cnt + (opp ? ' · от «+» к «−»' : ' · одноимённые: расходятся'), c.strong);
  }

  function update() {
    var o;
    o = $('q1Out'); if (o) o.textContent = fmt(state.q1, 2) + ' мкКл';
    o = $('q2Out'); if (o) o.textContent = fmt(state.q2, 2) + ' мкКл';
    var cnt = lineCount(), opp = isOpposite();
    var f = $('f1');
    if (f) f.textContent = 'q₁ = ' + fmt(state.q1, 1) + ' мкКл, q₂ = ' + fmt(state.q2, 1) + ' мкКл → ' +
      (opp ? 'разноимённые: линии идут от «+» к «−», N = ' + cnt : 'одноимённые: линии отталкиваются, N = ' + cnt);
    state.animT = 0;
    updateScene();
    if (graphDir) graphDir.redraw();
  }

  function pushRay(x0, y0, ang, q, r) {
    var len = 0.6 + Math.abs(q) * 0.08;
    var pts = [
      [x0 + r * Math.cos(ang), y0 + r * Math.sin(ang), 0],
      [x0 + (r + len) * Math.cos(ang), y0 + (r + len) * Math.sin(ang), 0]
    ];
    parts.lines.push(lab.addLine(pts, { color: signColor(q), opacity: 0.75 }));
  }

  function rebuildLines() {
    if (!lab || !parts.ready) return;
    var i;
    for (i = 0; i < parts.lines.length; i++) lab.remove(parts.lines[i]);
    parts.lines = [];
    var cnt = lineCount(), opp = isOpposite();
    var ax = parts.a.position.x, bx = parts.b.position.x, y0 = 0.6;
    var ra = chargeRadius(state.q1), rb = chargeRadius(state.q2);
    for (i = 0; i < cnt; i++) {
      if (opp) {
        var t = (i - (cnt - 1) / 2) / Math.max(1, (cnt - 1) / 2);
        var pts = [], k, s;
        for (k = 0; k <= 8; k++) {
          s = k / 8;
          pts.push([(ax + ra) + ((bx - rb) - (ax + ra)) * s, y0 + t * 0.7 * Math.sin(s * Math.PI), 0]);
        }
        parts.lines.push(lab.addLine(pts, { color: signColor(state.q1), opacity: 0.75 }));
      } else {
        var ang = i * 2 * Math.PI / cnt;
        pushRay(ax, y0, ang, state.q1, ra);
        pushRay(bx, y0, ang, state.q2, rb);
      }
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.0, target: [0, 1, 0] });
    if (!lab) return;
    parts.a = lab.addSphere({ radius: 1, color: 0xef4444, x: -1.5, y: 0.6, z: 0 });
    parts.b = lab.addSphere({ radius: 1, color: 0x3b82f6, x: 1.5, y: 0.6, z: 0 });
    parts.lines = [];
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      P.animTime(state.animT, 'animTime');
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var bob = Math.sin(state.animT * 2) * 0.04;
    parts.a.position.y = 0.6 + bob;
    parts.b.position.y = 0.6 - bob;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    parts.a.scale.setScalar(chargeRadius(state.q1));
    parts.b.scale.setScalar(chargeRadius(state.q2));
    parts.a.material.color.setHex(signColor(state.q1));
    parts.b.material.color.setHex(signColor(state.q2));
    rebuildLines();
    P.setLabel(lab, parts.label, (isOpposite() ? 'разноимённые' : 'одноимённые') + ': N = ' + lineCount(), 0, 2.3, 0, 0.3);
    animate();
  }

  P.init(function () {
    graphDir = P.makeGraph('graphDir', drawDir);
    P.range('q1Range', function (v) { state.q1 = v; update(); });
    P.range('q2Range', function (v) { state.q2 = v; update(); });
    buildScene();
    P.pause(state);
    P.solution();
    update();
  });
})();
