/* Химия 8 — Степень окисления. */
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
  var state = { mode: 0, a: 5, b: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, nodes: [], ring: null, ringSel: null, ready: false };
  var graph = null;

  var MODES = ["H₂SO₄", "KMnO₄", "H₂O", "HNO₃", "H₂CO₃", "H₃PO₄", "CaCO₃", "CH₄", "NH₃", "SO₃"];
  // данные по соединениям: атомы по типам со степенями окисления
  var COMPOUNDS = [
    {
      formula: 'H₂SO₄', central: 'S', centralOx: 6,
      atoms: [
        { sym: 'H', ox: 1, count: 2 },
        { sym: 'S', ox: 6, count: 1, central: true },
        { sym: 'O', ox: -2, count: 4 }
      ]
    },
    {
      formula: 'KMnO₄', central: 'Mn', centralOx: 7,
      atoms: [
        { sym: 'K', ox: 1, count: 1 },
        { sym: 'Mn', ox: 7, count: 1, central: true },
        { sym: 'O', ox: -2, count: 4 }
      ]
    },
    {
      formula: 'H₂O', central: 'O', centralOx: -2,
      atoms: [
        { sym: 'H', ox: 1, count: 2 },
        { sym: 'O', ox: -2, count: 1, central: true }
      ]
    },
    {
      formula: 'HNO₃', central: 'N', centralOx: 5,
      atoms: [
        { sym: 'H', ox: 1, count: 1 },
        { sym: 'N', ox: 5, count: 1, central: true },
        { sym: 'O', ox: -2, count: 3 }
      ]
    },
    {
      formula: 'H₂CO₃', central: 'C', centralOx: 4,
      atoms: [
        { sym: 'H', ox: 1, count: 2 },
        { sym: 'C', ox: 4, count: 1, central: true },
        { sym: 'O', ox: -2, count: 3 }
      ]
    },
    {
      formula: 'H₃PO₄', central: 'P', centralOx: 5,
      atoms: [
        { sym: 'H', ox: 1, count: 3 },
        { sym: 'P', ox: 5, count: 1, central: true },
        { sym: 'O', ox: -2, count: 4 }
      ]
    },
    {
      formula: 'CaCO₃', central: 'C', centralOx: 4,
      atoms: [
        { sym: 'Ca', ox: 2, count: 1 },
        { sym: 'C', ox: 4, count: 1, central: true },
        { sym: 'O', ox: -2, count: 3 }
      ]
    },
    {
      formula: 'CH₄', central: 'C', centralOx: -4,
      atoms: [
        { sym: 'C', ox: -4, count: 1, central: true },
        { sym: 'H', ox: 1, count: 4 }
      ]
    },
    {
      formula: 'NH₃', central: 'N', centralOx: -3,
      atoms: [
        { sym: 'N', ox: -3, count: 1, central: true },
        { sym: 'H', ox: 1, count: 3 }
      ]
    },
    {
      formula: 'SO₃', central: 'S', centralOx: 6,
      atoms: [
        { sym: 'S', ox: 6, count: 1, central: true },
        { sym: 'O', ox: -2, count: 3 }
      ]
    }
  ];

  // знак + число: +6, −2
  function oxStr(v) { return (v > 0 ? '+' : '−') + Math.abs(v); }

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

  // столбцы степеней окисления всех атомов соединения по типам
  function drawGraph(ctx, w, h, c) {
    var comp = COMPOUNDS[state.mode] || COMPOUNDS[0];
    var types = comp.atoms;
    var n = types.length;
    var g = frame(ctx, w, h, {
      c: c, xMin: -0.5, xMax: n - 0.5, xStep: 1, yMin: -5, yMax: 8, yStep: 1,
      xLabel: 'атом', yLabel: 'степень окисления',
      xFmt: function (v) { var i = Math.round(v); return (i >= 0 && i < n) ? (types[i].sym + '×' + types[i].count) : ''; }
    });
    if (g.plotW <= 10) return;
    var bw = (g.plotW / n) * 0.5;
    for (var i = 0; i < n; i++) {
      var ox = types[i].ox;
      var cx = g.xOf(i);
      var top = g.yOf(Math.max(ox, 0));
      var bot = g.yOf(Math.min(ox, 0));
      ctx.globalAlpha = types[i].central ? 1 : 0.6;
      ctx.fillStyle = ox > 0 ? '#ef4444' : '#3b82f6';
      ctx.fillRect(cx - bw / 2, top, bw, bot - top);
      ctx.globalAlpha = 1;
      if (types[i].central) {
        ctx.strokeStyle = c.strong; ctx.lineWidth = 2;
        ctx.strokeRect(cx - bw / 2, top, bw, bot - top);
      }
      ctx.fillStyle = c.strong; ctx.textAlign = 'center';
      ctx.textBaseline = ox > 0 ? 'bottom' : 'top';
      ctx.fillText(oxStr(ox), cx, ox > 0 ? top - 4 : bot + 4);
    }
  }

  function update() {
    var comp = COMPOUNDS[state.mode] || COMPOUNDS[0];
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = comp.formula;
    if ($('lvB')) $('lvB').textContent = 'центральный элемент: ' + comp.central;
    if ($('lvResult')) $('lvResult').textContent = comp.central + ' = ' + oxStr(comp.centralOx);
    if ($('lvEq')) $('lvEq').textContent = comp.formula + ' → ' + comp.central + '(' + oxStr(comp.centralOx) + ')';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 8, theta: 0.6, phi: 1.0, target: [0, 1.3, 0] });
    if (!lab) return;

    // три узла-атома: центральный и два боковых
    for (var i = 0; i < 3; i++) {
      var sphere = lab.addSphere({ radius: 0.5, color: 0xef4444, x: 0, y: 1.3, z: 0 });
      var node = { sphere: sphere, labelHolder: {}, sats: [], ox: 0, sym: '' };
      for (var k = 0; k < 4; k++) {
        var ang = k / 4 * Math.PI * 2;
        var s = lab.addSphere({ radius: 0.17, color: 0xef4444, x: Math.cos(ang) * 0.8, y: 1.3, z: Math.sin(ang) * 0.8 });
        node.sats.push({ mesh: s, ang: ang });
      }
      parts.nodes.push(node);
    }

    // кольцо вокруг центрального атома и кольцо-указатель выбранного
    parts.ring = lab.addTorus({ radius: 0.72, tube: 0.055, color: 0xf59e0b, rx: Math.PI / 2, x: 0, y: 1.3, z: 0 });
    parts.ringSel = lab.addTorus({ radius: 0.9, tube: 0.04, color: 0x0ea5e9, rx: Math.PI / 2, x: 0, y: 1.3, z: 0 });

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
    for (var i = 0; i < parts.nodes.length; i++) {
      var nd = parts.nodes[i];
      if (!nd.sphere.visible) continue;
      for (var k = 0; k < nd.sats.length; k++) {
        var sat = nd.sats[k];
        if (!sat.mesh.visible) continue;
        var a = sat.ang + state.animT * 0.6;
        sat.mesh.position.x = nd.sphere.position.x + Math.cos(a) * 0.8;
        sat.mesh.position.z = nd.sphere.position.z + Math.sin(a) * 0.8;
        sat.mesh.position.y = nd.sphere.position.y;
      }
    }
    if (parts.ring) parts.ring.rotation.z = state.animT * 0.8;
    if (parts.ringSel) parts.ringSel.rotation.z = -state.animT * 1.1;
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var comp = COMPOUNDS[state.mode] || COMPOUNDS[0];
    var types = comp.atoms;
    var n = types.length;
    var idx = ((state.a - 1) % 3 + 3) % 3; // выбор атома ползунком A
    var sf = 0.7 + state.b * 0.06;         // масштаб от ползунка B
    var angles = (n === 2)
      ? [Math.PI / 2, -Math.PI / 2]
      : [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6];

    for (var i = 0; i < 3; i++) {
      var nd = parts.nodes[i];
      var t = types[i];
      var visible = i < n;
      nd.sphere.visible = visible;
      if (visible) {
        var px = Math.cos(angles[i]) * 1.5;
        var py = 1.3 + Math.sin(angles[i]) * 1.0;
        var col = t.ox > 0 ? 0xef4444 : 0x3b82f6;
        nd.sphere.position.set(px, py, 0);
        nd.sphere.material.color.setHex(col);
        nd.sphere.scale.setScalar((t.central ? 1.3 : 1.0) * sf);
        nd.sym = t.sym; nd.ox = t.ox;
        for (var k = 0; k < nd.sats.length; k++) {
          var show = k < (t.count - 1);
          nd.sats[k].mesh.visible = show;
          nd.sats[k].mesh.material.color.setHex(col);
          nd.sats[k].mesh.scale.setScalar(sf);
        }
        setLabel(lab, nd.labelHolder, t.sym + ' ' + oxStr(t.ox), px, py + 0.95, 0, 0.28);
        if (nd.labelHolder.obj) nd.labelHolder.obj.visible = true;
      } else {
        for (var k2 = 0; k2 < nd.sats.length; k2++) nd.sats[k2].mesh.visible = false;
        if (nd.labelHolder.obj) nd.labelHolder.obj.visible = false;
      }
    }

    // кольцо вокруг центрального атома
    var ci = -1;
    for (var c1 = 0; c1 < n; c1++) { if (types[c1].central) ci = c1; }
    if (parts.ring) {
      if (ci >= 0) {
        var cnode = parts.nodes[ci];
        parts.ring.visible = true;
        parts.ring.position.set(cnode.sphere.position.x, cnode.sphere.position.y, 0);
        parts.ring.scale.setScalar(sf * 1.1);
      } else {
        parts.ring.visible = false;
      }
    }
    // кольцо-указатель выбранного атома (ползунок A)
    var selI = idx % n;
    if (parts.ringSel) {
      var snode = parts.nodes[selI];
      parts.ringSel.visible = true;
      parts.ringSel.position.set(snode.sphere.position.x, snode.sphere.position.y, 0);
      parts.ringSel.scale.setScalar(sf * 1.25);
    }

    setLabel(lab, parts.label, comp.formula, 0, 3.05, 0, 0.34);
    animate();
  }

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode');
    if (sel) sel.addEventListener('change', function () { state.mode = Number(sel.selectedIndex); update(); });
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
