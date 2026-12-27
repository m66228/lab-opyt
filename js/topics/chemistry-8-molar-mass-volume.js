/* Химия 8 — Молярная масса. Молярный объём газов. */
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
  var VM = 22.4; // молярный объём газа при н.у., л/моль
  var state = { mode: 0, n: 5, scale: 3, running: true, animT: 0 };
  var lab = null, parts = { label: {}, label2: {}, ready: false, groups: [], gas: -1 };
  var graph = null;

  var MODES = ["H₂", "O₂", "CO₂", "N₂", "Cl₂", "SO₂", "NH₃", "CH₄", "HCl", "He", "Ar"];

  // Молярные массы (г/моль) и модели молекул газов
  var GASES = [
    { name: 'H₂', M: 2, model: { atoms: [{ el: 'H', x: -0.24, y: 0, z: 0 }, { el: 'H', x: 0.24, y: 0, z: 0 }], bonds: [[0, 1]] } },
    { name: 'O₂', M: 32, model: { atoms: [{ el: 'O', x: -0.32, y: 0, z: 0 }, { el: 'O', x: 0.32, y: 0, z: 0 }], bonds: [[0, 1]] } },
    { name: 'CO₂', M: 44, model: { atoms: [{ el: 'O', x: -0.8, y: 0, z: 0 }, { el: 'C', x: 0, y: 0, z: 0 }, { el: 'O', x: 0.8, y: 0, z: 0 }], bonds: [[0, 1], [1, 2]] } },
    { name: 'N₂', M: 28, model: { atoms: [{ el: 'N', x: -0.32, y: 0, z: 0 }, { el: 'N', x: 0.32, y: 0, z: 0 }], bonds: [[0, 1]] } },
    { name: 'Cl₂', M: 71, model: { atoms: [{ el: 'Cl', x: -0.38, y: 0, z: 0 }, { el: 'Cl', x: 0.38, y: 0, z: 0 }], bonds: [[0, 1]] } },
    { name: 'SO₂', M: 64, model: { atoms: [{ el: 'O', x: -0.8, y: 0, z: 0 }, { el: 'S', x: 0, y: 0, z: 0 }, { el: 'O', x: 0.8, y: 0, z: 0 }], bonds: [[0, 1], [1, 2]] } },
    { name: 'NH₃', M: 17, model: { atoms: [{ el: 'N', x: 0, y: 0.2, z: 0 }, { el: 'H', x: -0.55, y: -0.25, z: 0.22 }, { el: 'H', x: 0.55, y: -0.25, z: 0.22 }, { el: 'H', x: 0, y: -0.25, z: -0.5 }], bonds: [[0, 1], [0, 2], [0, 3]] } },
    { name: 'CH₄', M: 16, model: { atoms: [{ el: 'C', x: 0, y: 0, z: 0 }, { el: 'H', x: 0.6, y: 0.5, z: 0.4 }, { el: 'H', x: -0.6, y: 0.5, z: -0.4 }, { el: 'H', x: 0.6, y: -0.5, z: -0.4 }, { el: 'H', x: -0.6, y: -0.5, z: 0.4 }], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] } },
    { name: 'HCl', M: 36.5, model: { atoms: [{ el: 'H', x: -0.36, y: 0, z: 0 }, { el: 'Cl', x: 0.36, y: 0, z: 0 }], bonds: [[0, 1]] } },
    { name: 'He', M: 4, model: { atoms: [{ el: 'He', x: 0, y: 0, z: 0 }], bonds: [] } },
    { name: 'Ar', M: 40, model: { atoms: [{ el: 'Ar', x: 0, y: 0, z: 0 }], bonds: [] } }
  ];

  function elColor(el) {
    if (el === 'O') return 0xef4444;
    if (el === 'H') return 0xf1f5f9;
    if (el === 'C') return 0x334155;
    if (el === 'N') return 0x3b82f6;
    if (el === 'Cl') return 0x22c55e;
    if (el === 'S') return 0xfacc15;
    if (el === 'He') return 0xc084fc;
    if (el === 'Ar') return 0x22d3ee;
    return 0x94a3b8;
  }
  function elRadius(el) {
    if (el === 'H') return 0.2;
    if (el === 'C') return 0.3;
    if (el === 'Cl') return 0.34;
    if (el === 'S') return 0.34;
    if (el === 'He') return 0.24;
    if (el === 'Ar') return 0.36;
    return 0.28;
  }

  function M() { return GASES[state.mode] ? GASES[state.mode].M : 0; }
  function V() { return state.n * VM; }
  function mass() { return state.n * M(); }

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
      cyl = lab.addCylinder({ radius: 0.05 * scale, height: len, color: 0xcbd5e1, opacity: 0.9, transparent: true, x: mid.x, y: mid.y, z: mid.z, parent: group });
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }
    return group;
  }

  function clearGroups() {
    for (var i = 0; i < parts.groups.length; i++) lab.remove(parts.groups[i].g);
    parts.groups = [];
  }

  function rebuild() {
    if (!lab || !parts.ready) return;
    clearGroups();
    var gas = GASES[state.mode];
    if (!gas) return;
    var ms = 0.95 + state.scale * 0.06;
    var pool = 30, i;
    for (i = 0; i < pool; i++) {
      var ang = i * 2.39996; // золотое сечение — равномерное распределение
      var r = 0.95 * Math.sqrt(((i % 8) + 0.5) / 8);
      var y = 0.45 + (((i * 3) % 11) / 11) * 1.1;
      var g = buildMolecule(gas.model, ms);
      g.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      parts.groups.push({ g: g, ang: ang, r: r, y: y, phase: i * 0.5, speed: 0.35 + (i % 4) * 0.1 });
    }
    parts.gas = state.mode;
    animate();
  }

  function animate() {
    if (!lab || !parts.ready) return;
    var show = Math.max(1, Math.min(parts.groups.length, Math.round(state.n * 3)));
    for (var i = 0; i < parts.groups.length; i++) {
      var it = parts.groups[i];
      var visible = i < show;
      it.g.visible = visible;
      if (!visible) continue;
      var a = it.ang + state.animT * it.speed;
      it.g.position.x = Math.cos(a) * it.r;
      it.g.position.z = Math.sin(a) * it.r;
      it.g.position.y = it.y + 0.09 * Math.sin(state.animT * 1.8 + it.phase);
      it.g.rotation.y = state.animT * (0.6 + it.speed) + it.phase;
    }
  }

  function niceMax(v) {
    if (!isFinite(v) || v <= 0) return 10;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var n = v / p;
    var m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return m * p;
  }

  function drawGraph(ctx, w, h, c) {
    // m = n·M — прямая пропорциональность, наклон зависит от газа (молярной массы)
    var yMax = niceMax(10 * M());
    var g = frame(ctx, w, h, { c: c, xMin: 0, xMax: 10, xStep: 2, yMin: 0, yMax: yMax, yStep: yMax / 5, xLabel: 'n, моль', yLabel: 'm, г' });
    if (g.plotW <= 10) return;
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(g.xOf(0), g.yOf(0));
    ctx.lineTo(g.xOf(10), g.yOf(10 * M()));
    ctx.stroke();
    var nn = Math.min(10, state.n);
    var mm = Math.min(yMax, mass());
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(g.xOf(nn), g.yOf(mm), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  }

  function update() {
    var gas = GASES[state.mode];
    if ($('rAOut')) $('rAOut').textContent = fmt(state.n, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.scale, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'n = ' + fmt(state.n, 0) + ' моль';
    if ($('lvB')) $('lvB').textContent = 'M = ' + fmt(M(), 0) + ' г/моль';
    if ($('lvResult')) $('lvResult').textContent = 'V = ' + fmt(V(), 1) + ' л; m = ' + fmt(mass(), 0) + ' г';
    if ($('lvEq')) {
      var name = gas ? gas.name : 'газ';
      $('lvEq').textContent = 'V(' + name + ') = n·Vm = ' + fmt(state.n, 0) + '·22,4 = ' + fmt(V(), 1) + ' л; m = n·M = ' + fmt(state.n, 0) + '·' + fmt(M(), 0) + ' = ' + fmt(mass(), 0) + ' г';
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.5, phi: 1.0, target: [0, 0.9, 0] });
    if (!lab) return;
    lab.addCylinder({ radius: 1.15, height: 2.0, color: 0x94a3b8, opacity: 0.2, x: 0, y: 1.0, z: 0, openEnded: true });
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

  function updateScene() {
    if (!lab || !parts.ready) return;
    if (parts.gas !== state.mode) rebuild();
    else animate();
    var gas = GASES[state.mode];
    setLabel(lab, parts.label, (gas ? gas.name : '') + ': V = ' + fmt(V(), 1) + ' л', 0, 2.7, 0, 0.28);
    setLabel(lab, parts.label2, 'n = ' + fmt(state.n, 0) + ' моль; m = ' + fmt(mass(), 0) + ' г', 0, 2.35, 0, 0.24);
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
