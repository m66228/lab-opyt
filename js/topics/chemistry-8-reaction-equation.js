/* Химия 8 — Химическая реакция. Химическое уравнение. */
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
  var state = { mode: 0, k: 1, scale: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, groups: [] };
  var graph = null;

  var MODES = ["до реакции", "после реакции", "баланс"];

  // 2H₂ + O₂ → 2H₂O
  var SPEC = {
    H2: { atoms: [{ el: 'H', x: -0.24, y: 0, z: 0 }, { el: 'H', x: 0.24, y: 0, z: 0 }], bonds: [[0, 1]] },
    O2: { atoms: [{ el: 'O', x: -0.34, y: 0, z: 0 }, { el: 'O', x: 0.34, y: 0, z: 0 }], bonds: [[0, 1]] },
    H2O: { atoms: [{ el: 'O', x: 0, y: 0.12, z: 0 }, { el: 'H', x: -0.58, y: -0.2, z: 0 }, { el: 'H', x: 0.58, y: -0.2, z: 0 }], bonds: [[0, 1], [0, 2]] }
  };

  function elColor(el) {
    if (el === 'O') return 0xef4444;
    if (el === 'H') return 0xf1f5f9;
    return 0x94a3b8;
  }
  function elRadius(el) {
    if (el === 'H') return 0.2;
    if (el === 'O') return 0.3;
    return 0.26;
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

  function buildMolecule(model, scale) {
    var THREE = lab.THREE;
    var group = new THREE.Group();
    lab.scene.add(group);
    var i, a, b, p1, p2, va, vb, mid, dir, len, cyl;
    for (i = 0; i < model.atoms.length; i++) {
      a = model.atoms[i];
      lab.addSphere({ radius: elRadius(a.el) * scale, color: elColor(a.el), x: a.x * scale, y: a.y * scale, z: a.z * scale, parent: group });
    }
    for (i = 0; i < model.bonds.length; i++) {
      b = model.bonds[i];
      p1 = model.atoms[b[0]]; p2 = model.atoms[b[1]];
      va = new THREE.Vector3(p1.x * scale, p1.y * scale, p1.z * scale);
      vb = new THREE.Vector3(p2.x * scale, p2.y * scale, p2.z * scale);
      mid = va.clone().add(vb).multiplyScalar(0.5);
      dir = vb.clone().sub(va);
      len = dir.length();
      cyl = lab.addCylinder({ radius: 0.055 * scale, height: len, color: 0xcbd5e1, opacity: 0.9, transparent: true, x: mid.x, y: mid.y, z: mid.z, parent: group });
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }
    return group;
  }

  function clearGroups() {
    for (var i = 0; i < parts.groups.length; i++) lab.remove(parts.groups[i].g);
    parts.groups = [];
  }

  function placeGroup(models, cx, ms) {
    if (!models.length) return;
    var cols = models.length > 2 ? 3 : models.length;
    var rows = Math.ceil(models.length / cols);
    var sp = 1.25;
    for (var i = 0; i < models.length; i++) {
      var c = i % cols, r = Math.floor(i / cols);
      var x = cx + (c - (cols - 1) / 2) * sp;
      var z = (r - (rows - 1) / 2) * sp;
      var g = buildMolecule(models[i], ms);
      g.position.set(x, 0.95, z);
      parts.groups.push({ g: g, base: [x, 0.95, z], phase: i * 0.6, speed: 0.5 + (i % 3) * 0.15 });
    }
  }

  function rebuild() {
    if (!lab || !parts.ready) return;
    clearGroups();
    var ms = 0.95 + state.scale * 0.05;
    var k = state.k, react = [], prod = [], i;
    if (state.mode === 0) {
      for (i = 0; i < 2 * k; i++) react.push(SPEC.H2);
      for (i = 0; i < k; i++) react.push(SPEC.O2);
    } else if (state.mode === 1) {
      for (i = 0; i < 2 * k; i++) prod.push(SPEC.H2O);
    } else {
      for (i = 0; i < 2 * k; i++) react.push(SPEC.H2);
      for (i = 0; i < k; i++) react.push(SPEC.O2);
      for (i = 0; i < 2 * k; i++) prod.push(SPEC.H2O);
    }
    if (react.length && prod.length) { placeGroup(react, -1.9, ms); placeGroup(prod, 1.9, ms); }
    else if (react.length) placeGroup(react, 0, ms);
    else placeGroup(prod, 0, ms);
    animate();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    for (var i = 0; i < parts.groups.length; i++) {
      var it = parts.groups[i];
      it.g.position.y = it.base[1] + 0.09 * Math.sin(state.animT * 1.8 + it.phase);
      it.g.rotation.y = state.animT * it.speed + it.phase;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    rebuild();
    var k = state.k;
    setLabel(lab, parts.label, MODES[state.mode] + ' (n = ' + fmt(k, 0) + ')', 0, 2.7, 0, 0.3);
    setLabel(lab, parts.label2, (2 * k) + 'H₂ + ' + k + 'O₂ → ' + (2 * k) + 'H₂O', 0, 2.3, 0, 0.26);
  }

  function drawGraph(ctx, w, h, c) {
    var k = state.k;
    var items = [
      { cat: 'H до', v: 4 * k, color: '#cbd5e1' },
      { cat: 'H после', v: 4 * k, color: '#94a3b8' },
      { cat: 'O до', v: 2 * k, color: '#ef4444' },
      { cat: 'O после', v: 2 * k, color: '#dc2626' }
    ];
    var yMax = 4 * k;
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 3, xStep: 1, yMin: 0, yMax: yMax, yStep: yMax / 4,
      xFmt: function () { return ''; }, xLabel: 'до и после реакции', yLabel: 'число атомов'
    });
    if (g.plotW <= 10) return;
    var slot = g.plotW / items.length, bw = slot * 0.5, i, cx, top, base;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (i = 0; i < items.length; i++) {
      cx = g.padL + slot * (i + 0.5);
      top = g.yOf(Math.min(yMax, items[i].v));
      base = g.yOf(0);
      ctx.fillStyle = items[i].color;
      ctx.fillRect(cx - bw / 2, top, bw, base - top);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(items[i].v, 0), cx, top - 4);
      ctx.textBaseline = 'top';
      ctx.fillText(items[i].cat, cx, base + 8);
    }
  }

  function update() {
    var k = state.k;
    if ($('rAOut')) $('rAOut').textContent = fmt(k, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.scale, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'Коэффициент n = ' + fmt(k, 0);
    if ($('lvB')) $('lvB').textContent = 'Масштаб: ' + fmt(state.scale, 0);
    if ($('lvResult')) $('lvResult').textContent = 'H: ' + (4 * k) + ' = ' + (4 * k) + '; O: ' + (2 * k) + ' = ' + (2 * k) + ' (баланс)';
    if ($('lvEq')) {
      if (state.mode === 0) $('lvEq').textContent = 'До реакции: ' + (2 * k) + 'H₂ + ' + k + 'O₂ = ' + (4 * k) + 'H + ' + (2 * k) + 'O';
      else if (state.mode === 1) $('lvEq').textContent = 'После реакции: ' + (2 * k) + 'H₂O = ' + (4 * k) + 'H + ' + (2 * k) + 'O';
      else $('lvEq').textContent = (2 * k) + 'H₂ + ' + k + 'O₂ → ' + (2 * k) + 'H₂O (закон сохранения массы)';
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 1.0, 0] });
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

  function init() {
    graph = makeGraph('graph1', drawGraph);
    var sel = $('selMode');
    if (sel) sel.addEventListener('change', function () { state.mode = Number(sel.selectedIndex); update(); });
    var ra = $('rA');
    if (ra) ra.addEventListener('input', function () { state.k = Number(ra.value); update(); });
    var rb = $('rB');
    if (rb) rb.addEventListener('input', function () { state.scale = Number(rb.value); update(); });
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
