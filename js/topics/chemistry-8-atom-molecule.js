/* Химия 8 — Атом. Химический элемент. Молекула. Простые и сложные вещества. */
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
  var state = { mode: 0, n: 5, scale: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, groups: [] };
  var graph = null;

  var MODES = ["простое вещество", "сложное вещество", "сравнение"];

  // Модели молекул: локальные координаты атомов и связи между ними
  var MODELS = {
    simple: { name: 'O₂', atoms: [{ el: 'O', x: -0.34, y: 0, z: 0 }, { el: 'O', x: 0.34, y: 0, z: 0 }], bonds: [[0, 1]] },
    complex: {
      name: 'H₂O',
      atoms: [{ el: 'O', x: 0, y: 0.12, z: 0 }, { el: 'H', x: -0.58, y: -0.2, z: 0 }, { el: 'H', x: 0.58, y: -0.2, z: 0 }],
      bonds: [[0, 1], [0, 2]]
    }
  };

  function elColor(el) {
    if (el === 'O') return 0xef4444;   // кислород — красный
    if (el === 'H') return 0xf1f5f9;   // водород — белый
    if (el === 'C') return 0x334155;   // углерод — тёмный
    if (el === 'N') return 0x3b82f6;   // азот — синий
    return 0x94a3b8;
  }
  function elRadius(el) {
    if (el === 'H') return 0.2;
    if (el === 'C') return 0.33;
    if (el === 'N') return 0.32;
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

  function addGroup(model, x, y, z, ms, phase) {
    var g = buildMolecule(model, ms);
    g.position.set(x, y, z);
    parts.groups.push({ g: g, base: [x, y, z], phase: phase, speed: 0.5 + (parts.groups.length % 3) * 0.2 });
  }

  function rebuild() {
    if (!lab || !parts.ready) return;
    clearGroups();
    var ms = 0.95 + state.scale * 0.05;
    if (state.mode === 2) {
      addGroup(MODELS.simple, -1.7, 1.0, 0, ms, 0);
      addGroup(MODELS.complex, 1.7, 1.0, 0, ms, 1.4);
    } else {
      var model = state.mode === 1 ? MODELS.complex : MODELS.simple;
      for (var i = 0; i < state.n; i++) {
        var c = i % 5, r = Math.floor(i / 5);
        addGroup(model, (c - 2) * 1.5, 1.0, (r - 0.5) * 1.6, ms, i * 0.7);
      }
    }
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
    var text;
    if (state.mode === 0) text = 'O₂ — простое вещество';
    else if (state.mode === 1) text = 'H₂O — сложное вещество';
    else text = 'O₂ (простое) и H₂O (сложное)';
    setLabel(lab, parts.label, text, 0, 2.6, 0, 0.3);
    setLabel(lab, parts.label2, 'молекул: ' + fmt(state.n, 0), 0, 2.2, 0, 0.26);
  }

  function drawGraph(ctx, w, h, c) {
    var atomsIn = (state.mode === 1) ? 3 : 2;
    var items, yMax;
    if (state.mode === 2) {
      items = [
        { cat: 'O₂', v: 2, color: 0xef4444 },
        { cat: 'H₂O', v: 3, color: 0x3b82f6 }
      ];
      yMax = 6;
    } else {
      items = [
        { cat: 'в молекуле', v: atomsIn, color: 0x3b82f6 },
        { cat: 'всего', v: state.n * atomsIn, color: 0x22c55e }
      ];
      yMax = 30;
    }
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 2, xStep: 1, yMin: 0, yMax: yMax, yStep: yMax / 6,
      xFmt: function () { return ''; }, xLabel: 'молекула / элемент', yLabel: 'число атомов'
    });
    if (g.plotW <= 10) return;
    var slot = g.plotW / items.length, bw = slot * 0.5, i, cx, top, base;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (i = 0; i < items.length; i++) {
      cx = g.padL + slot * (i + 0.5);
      top = g.yOf(Math.min(yMax, items[i].v));
      base = g.yOf(0);
      ctx.fillStyle = '#' + ('000000' + items[i].color.toString(16)).slice(-6);
      ctx.fillRect(cx - bw / 2, top, bw, base - top);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(items[i].v, 0), cx, top - 4);
      ctx.textBaseline = 'top';
      ctx.fillText(items[i].cat, cx, base + 8);
    }
  }

  function update() {
    var atomsIn = (state.mode === 1) ? 3 : 2;
    if ($('rAOut')) $('rAOut').textContent = fmt(state.n, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.scale, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'Число молекул: ' + fmt(state.n, 0);
    if ($('lvB')) $('lvB').textContent = 'Атомов в молекуле: ' + atomsIn;
    if ($('lvResult')) $('lvResult').textContent = 'Всего атомов: ' + fmt(state.n, 0) + '·' + atomsIn + ' = ' + fmt(state.n * atomsIn, 0);
    if ($('lvEq')) {
      if (state.mode === 0) $('lvEq').textContent = 'O₂ — простое вещество: 2 атома одного элемента O';
      else if (state.mode === 1) $('lvEq').textContent = 'H₂O — сложное вещество: 2 атома H + 1 атом O';
      else $('lvEq').textContent = 'O₂ — простое (2 атома O); H₂O — сложное (2 H + 1 O)';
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
    if (ra) ra.addEventListener('input', function () { state.n = Number(ra.value); update(); });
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
