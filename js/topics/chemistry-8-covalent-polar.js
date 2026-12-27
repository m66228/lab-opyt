/* Химия 8 — Ковалентная полярная связь. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (v, d) {
    if (!isFinite(v)) return '—';
    d = d == null ? 2 : d;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  };
  var SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  function sup(k) { var s = '', t = String(k); for (var i = 0; i < t.length; i++) s += SUP[+t[i]]; return s; }
  var state = { mode: 0, a: 14, b: 40, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false, objs: [], electrons: [], builtKey: '' };
  var graph = null;

  var MODES = ["H₂O", "HCl", "SO₂", "NH₃", "H₂S", "CO₂", "CH₄", "HF"];

  // Молекулы: электроотрицательности (по Полингу), геометрия, связи.
  // d — реальная разность ЭО (ΔЭО) для самой полярной связи молекулы.
  var MOL = [
    { name: 'H₂O', kind: 'угловая', d: 1.4, eq: 'H₂O: O(δ−)—H(δ+)',
      atoms: [
        { el: 'O', eo: 3.5, r: 0.50, color: 0xef4444, pos: [0, 1.20, 0] },
        { el: 'H', eo: 2.1, r: 0.30, color: 0xe5e7eb, pos: [-0.78, 0.62, 0] },
        { el: 'H', eo: 2.1, r: 0.30, color: 0xe5e7eb, pos: [0.78, 0.62, 0] }
      ], bonds: [[0, 1], [0, 2]] },
    { name: 'HCl', kind: 'линейная', d: 1.0, eq: 'HCl: Cl(δ−)—H(δ+)',
      atoms: [
        { el: 'Cl', eo: 3.1, r: 0.50, color: 0x22c55e, pos: [0.62, 1.00, 0] },
        { el: 'H', eo: 2.1, r: 0.30, color: 0xe5e7eb, pos: [-0.62, 1.00, 0] }
      ], bonds: [[0, 1]] },
    { name: 'SO₂', kind: 'угловая', d: 1.0, eq: 'SO₂: O(δ−)—S(δ+)',
      atoms: [
        { el: 'S', eo: 2.5, r: 0.46, color: 0xf59e0b, pos: [0, 0.55, 0] },
        { el: 'O', eo: 3.5, r: 0.44, color: 0xef4444, pos: [-0.82, 1.20, 0] },
        { el: 'O', eo: 3.5, r: 0.44, color: 0xef4444, pos: [0.82, 1.20, 0] }
      ], bonds: [[0, 1], [0, 2]] },
    { name: 'NH₃', kind: 'пирамидальная', d: 0.9, eq: 'NH₃: N(δ−)—H(δ+)',
      atoms: [
        { el: 'N', eo: 3.0, r: 0.48, color: 0x3b82f6, pos: [0, 1.10, 0] },
        { el: 'H', eo: 2.1, r: 0.28, color: 0xe5e7eb, pos: [-0.72, 0.48, 0.30] },
        { el: 'H', eo: 2.1, r: 0.28, color: 0xe5e7eb, pos: [0.72, 0.48, 0.30] },
        { el: 'H', eo: 2.1, r: 0.28, color: 0xe5e7eb, pos: [0, 0.48, -0.82] }
      ], bonds: [[0, 1], [0, 2], [0, 3]] },
    { name: 'H₂S', kind: 'угловая', d: 0.4, eq: 'H₂S: S(δ−)—H(δ+)',
      atoms: [
        { el: 'S', eo: 2.5, r: 0.50, color: 0xfacc15, pos: [0, 1.05, 0] },
        { el: 'H', eo: 2.1, r: 0.30, color: 0xe5e7eb, pos: [-0.80, 0.55, 0] },
        { el: 'H', eo: 2.1, r: 0.30, color: 0xe5e7eb, pos: [0.80, 0.55, 0] }
      ], bonds: [[0, 1], [0, 2]] },
    { name: 'CO₂', kind: 'линейная', d: 1.0, eq: 'CO₂: O(δ−)—C(δ+)',
      atoms: [
        { el: 'C', eo: 2.5, r: 0.38, color: 0x334155, pos: [0, 0.95, 0] },
        { el: 'O', eo: 3.5, r: 0.46, color: 0xef4444, pos: [-0.88, 0.95, 0] },
        { el: 'O', eo: 3.5, r: 0.46, color: 0xef4444, pos: [0.88, 0.95, 0] }
      ], bonds: [[0, 1], [0, 2]] },
    { name: 'CH₄', kind: 'тетраэдрическая', d: 0.4, eq: 'CH₄: C(δ−)—H(δ+)',
      atoms: [
        { el: 'C', eo: 2.5, r: 0.40, color: 0x334155, pos: [0, 0.95, 0] },
        { el: 'H', eo: 2.1, r: 0.26, color: 0xe5e7eb, pos: [0.60, 1.50, 0.40] },
        { el: 'H', eo: 2.1, r: 0.26, color: 0xe5e7eb, pos: [-0.60, 1.50, -0.40] },
        { el: 'H', eo: 2.1, r: 0.26, color: 0xe5e7eb, pos: [0.60, 0.40, -0.40] },
        { el: 'H', eo: 2.1, r: 0.26, color: 0xe5e7eb, pos: [-0.60, 0.40, 0.40] }
      ], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
    { name: 'HF', kind: 'линейная', d: 1.9, eq: 'HF: F(δ−)—H(δ+)',
      atoms: [
        { el: 'F', eo: 4.0, r: 0.44, color: 0xa3e635, pos: [0.58, 1.00, 0] },
        { el: 'H', eo: 2.1, r: 0.30, color: 0xe5e7eb, pos: [-0.58, 1.00, 0] }
      ], bonds: [[0, 1]] }
  ];

  function typeName(d) {
    if (d < 0.4) return 'ковалентная неполярная';
    if (d < 1.7) return 'ковалентная полярная';
    return 'ионная';
  }

  function makeGraph(id, draw) {
    var canvas = $(id);
    if (!canvas) return null;
    var wrap = canvas.parentElement;
    var g = { w: 0, h: 0, dpr: 1 };
    function size() {
      g.dpr = Math.min(window.devicePixelRatio || 1, 2);
      g.w = wrap.clientWidth || 480;
      g.h = wrap.clientHeight || 260;
      canvas.width = Math.round(g.w * g.dpr);
      canvas.height = Math.round(g.h * g.dpr);
    }
    g.redraw = function () {
      if (!g.w) return;
      var ctx = canvas.getContext('2d');
      ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
      ctx.clearRect(0, 0, g.w, g.h);
      var c = {
        text: getComputedStyle(document.body).getPropertyValue('--text-muted').trim() || '#475569',
        strong: getComputedStyle(document.body).getPropertyValue('--text-main').trim() || '#0f172a',
        line: getComputedStyle(document.body).getPropertyValue('--border-color').trim() || '#e2e8f0',
        surface: getComputedStyle(document.body).getPropertyValue('--bg-surface').trim() || '#ffffff',
        accent: getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#4f46e5'
      };
      try { draw(ctx, g.w, g.h, c); } catch (err) { /* не ломаем страницу */ }
    };
    size(); g.redraw();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); g.redraw(); }).observe(wrap);
    window.addEventListener('resize', function () { size(); g.redraw(); });
    if (window.MutationObserver) new MutationObserver(function () { g.redraw(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return g;
  }

  function frame(ctx, w, h, o) {
    var c = o.c, padL = 56, padR = 16, padT = 20, padB = 36;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var xMin = o.xMin, xMax = o.xMax, yMin = o.yMin, yMax = o.yMax;
    var xStep = o.xStep || 2, yStep = o.yStep || 2;
    var xTicks = Math.max(1, Math.floor((xMax - xMin) / xStep + 1e-9));
    var yTicks = Math.max(1, Math.floor((yMax - yMin) / yStep + 1e-9));
    var xOf = function (v) { return padL + ((v - xMin) / (xMax - xMin)) * plotW; };
    var yOf = function (v) { return padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH; };
    var xFmt = o.xFmt || function (v) { return fmt(v, 0); };
    var yFmt = o.yFmt || function (v) { return fmt(v, 0); };
    var i, val, x, y;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;
    for (i = 0; i <= yTicks; i++) {
      val = yMin + i * yStep; y = yOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + plotW, y); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(yFmt(val), padL - 8, y);
    }
    for (i = 0; i <= xTicks; i++) {
      val = xMin + i * xStep; x = xOf(val);
      ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();
      ctx.fillStyle = c.text; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(xFmt(val), x, padT + plotH + 8);
    }
    ctx.strokeStyle = c.text; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH); ctx.lineTo(padL + plotW, padT + plotH); ctx.stroke();
    ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(o.xLabel || '', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillText(o.yLabel || '', padL + plotW, 2);
    return { xOf: xOf, yOf: yOf, xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax, padL: padL, padR: padR, padT: padT, padB: padB, plotW: plotW, plotH: plotH };
  }

  function setLabel(lab, holder, text, x, y, z, h) {
    if (!lab) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: h || 0.28 });
  }

  function drawGraph(ctx, w, h, c) {
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 3, xStep: 0.5, yMin: 0, yMax: 100,
      xLabel: 'ΔЭО (разность электроотрицательностей)', yLabel: 'полярность связи, %',
      xFmt: function (v) { return fmt(v, 1); }, yFmt: function (v) { return fmt(v, 0); }
    });
    if (g.plotW <= 10) return;
    var i, x, y, px, py;
    // Границы зон: ΔЭО = 0,4 (начало полярной) и ΔЭО = 1,7 (близко к ионной)
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = c.line; ctx.lineWidth = 1.2;
    x = g.xOf(0.4); ctx.beginPath(); ctx.moveTo(x, g.yOf(0)); ctx.lineTo(x, g.yOf(100)); ctx.stroke();
    x = g.xOf(1.7); ctx.beginPath(); ctx.moveTo(x, g.yOf(0)); ctx.lineTo(x, g.yOf(100)); ctx.stroke();
    ctx.restore();
    // Рост полярности связи с ростом ΔЭО
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (i = 0; i <= 60; i++) {
      x = i / 60 * 3; y = x / 3 * 100;
      px = g.xOf(x); py = g.yOf(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    var d = state.a / 10;
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(Math.min(3, d)), g.yOf(d / 3 * 100), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    var d = state.a / 10;
    var tn = typeName(d);
    if ($('rAOut')) $('rAOut').textContent = fmt(d, 1);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0) + '%';
    if ($('lvMode')) $('lvMode').textContent = (MODES[state.mode] || '—') + ' (' + (MOL[state.mode] ? MOL[state.mode].kind : '') + ')';
    if ($('lvA')) $('lvA').textContent = 'ΔЭО = ' + fmt(d, 1) + ' → ' + tn;
    if ($('lvB')) $('lvB').textContent = 'смещение общей пары ' + fmt(state.b, 0) + '%';
    if ($('lvResult')) $('lvResult').textContent = 'частичные заряды δ+ и δ−; связь ' + tn;
    if ($('lvEq')) $('lvEq').textContent = (MOL[state.mode] ? MOL[state.mode].eq : '—') + ' — ' + tn + ' (ΔЭО=' + fmt(d, 1) + ')';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function clearMolecule() {
    if (!lab) return;
    for (var i = 0; i < parts.objs.length; i++) lab.remove(parts.objs[i]);
    parts.objs = []; parts.electrons = [];
  }

  // Строит молекулу: атомы, связи, общую электронную пару (смещена к ЭО-атому) и метки δ+/δ−.
  function buildMolecule() {
    if (!lab) return;
    clearMolecule();
    var mol = MOL[state.mode] || MOL[0];
    var shift = (state.b / 100) * 0.45;
    var i, j, e;
    for (i = 0; i < mol.atoms.length; i++) {
      var a = mol.atoms[i];
      parts.objs.push(lab.addSphere({ radius: a.r, color: a.color, x: a.pos[0], y: a.pos[1], z: a.pos[2], opacity: 1 }));
      parts.objs.push(lab.addLabel(a.el, { x: a.pos[0], y: a.pos[1] + a.r + 0.18, z: 0, height: 0.22 }));
    }
    for (j = 0; j < mol.bonds.length; j++) {
      var A = mol.atoms[mol.bonds[j][0]], B = mol.atoms[mol.bonds[j][1]];
      parts.objs.push(lab.addLine([[A.pos[0], A.pos[1], A.pos[2]], [B.pos[0], B.pos[1], B.pos[2]]], { color: 0x94a3b8 }));
      var pull = A.eo >= B.eo ? A : B;
      var other = pull === A ? B : A;
      var mx = (A.pos[0] + B.pos[0]) / 2, my = (A.pos[1] + B.pos[1]) / 2;
      var ux = pull.pos[0] - mx, uy = pull.pos[1] - my;
      var len = Math.sqrt(ux * ux + uy * uy) || 1;
      ux /= len; uy /= len;
      var px = mx + ux * shift, py = my + uy * shift;
      var nx = -uy, ny = ux;
      for (e = 0; e < 2; e++) {
        var off = e === 0 ? 0.09 : -0.09;
        var mesh = lab.addSphere({ radius: 0.085, color: 0xfacc15, x: px + nx * off, y: py + ny * off, z: 0, opacity: 0.95, transparent: true });
        parts.objs.push(mesh);
        parts.electrons.push({ mesh: mesh, x0: px + nx * off, y0: py + ny * off, phase: j * 2 + e });
      }
      parts.objs.push(lab.addLabel('δ−', { x: pull.pos[0] + ux * 0.95, y: pull.pos[1] + uy * 0.95 + pull.r, z: 0, height: 0.24 }));
      parts.objs.push(lab.addLabel('δ+', { x: other.pos[0] - ux * 0.95, y: other.pos[1] - uy * 0.95 + other.r, z: 0, height: 0.24 }));
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 5.6, theta: 0.5, phi: 1.05, target: [0, 0.95, 0] });
    if (!lab) return;
    parts.ready = true;
    lab.onFrame(function (dt) {
      if (!state.running) return;
      state.animT += dt;
      animate();
      var tEl = $('animTime');
      if (tEl) tEl.textContent = 't = ' + fmt(state.animT, 1) + ' с';
    });
    updateScene();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    for (var i = 0; i < parts.electrons.length; i++) {
      var e = parts.electrons[i];
      e.mesh.position.x = e.x0 + 0.035 * Math.sin(state.animT * 3 + e.phase);
      e.mesh.position.y = e.y0 + 0.035 * Math.cos(state.animT * 3 + e.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var key = state.mode + ':' + state.a + ':' + state.b;
    if (key !== parts.builtKey) { buildMolecule(); parts.builtKey = key; }
    animate();
    var d = state.a / 10;
    var mol = MOL[state.mode] || MOL[0];
    setLabel(lab, parts.label, mol.name + ' · ΔЭО=' + fmt(d, 1) + ' · ' + typeName(d), 0, 2.35, 0, 0.28);
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode');
    if (sel) sel.addEventListener('change', function () {
      state.mode = Number(sel.selectedIndex);
      var m = MOL[state.mode] || MOL[0];
      state.a = Math.round((m.d || 1.4) * 10);   // реальная ΔЭО молекулы
      var re = $('rA'); if (re) re.value = state.a;
      update();
    });
    var ra = $('rA');
    if (ra) ra.addEventListener('input', function () { state.a = Number(ra.value); update(); });
    var rb = $('rB');
    if (rb) rb.addEventListener('input', function () { state.b = Number(rb.value); update(); });
    buildScene();
    var btn = $('animToggle');
    if (btn) {
      btn.addEventListener('click', function () {
        state.running = !state.running;
        btn.textContent = state.running ? 'Пауза' : 'Старт';
        btn.setAttribute('aria-pressed', state.running ? 'true' : 'false');
      });
    }
    var sb = $('solutionToggle'), body = $('solutionBody');
    if (sb && body) {
      sb.addEventListener('click', function () {
        var open = body.classList.toggle('is-open');
        sb.setAttribute('aria-expanded', open ? 'true' : 'false');
        sb.textContent = open ? 'Скрыть решение' : 'Показать решение';
      });
    }
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
