/* Химия 8 — Классификация элементов: металлы и неметаллы. §35–36 */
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
  var state = { mode: 0, a: 1, b: 1, running: true, animT: 0 };
  var lab = null, parts = { label: {}, ready: false, objs: [], items: [] };
  var graph = null;

  var MODES = ["металл", "неметалл", "сравнение"];
  var METALS = [
    { sym: "Na", name: "Натрий", color: 0xe2e8f0, cond: 8 },
    { sym: "Mg", name: "Магний", color: 0xe2e8f0, cond: 8 },
    { sym: "Al", name: "Алюминий", color: 0xcbd5e1, cond: 9 },
    { sym: "Fe", name: "Железо", color: 0x9ca3af, cond: 7 },
    { sym: "Cu", name: "Медь", color: 0xf59e0b, cond: 10 },
    { sym: "Zn", name: "Цинк", color: 0xd1d5db, cond: 7 }
  ];
  var NONMETALS = [
    { sym: "O₂", name: "Кислород", color: 0xef4444, atoms: 2, cond: 1 },
    { sym: "H₂", name: "Водород", color: 0xf1f5f9, atoms: 2, cond: 0 },
    { sym: "N₂", name: "Азот", color: 0x60a5fa, atoms: 2, cond: 0 },
    { sym: "Cl₂", name: "Хлор", color: 0x22c55e, atoms: 2, cond: 1 },
    { sym: "S", name: "Сера", color: 0xfacc15, atoms: 8, cond: 0 },
    { sym: "P", name: "Фосфор", color: 0xf97316, atoms: 4, cond: 1 }
  ];

  function clamp(i) { return Math.max(0, Math.min(5, i)); }
  function metal() { return METALS[clamp(state.a - 1)]; }
  function nonmetal() { return NONMETALS[clamp(state.b - 1)]; }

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

  // Сравнительная диаграмма свойств: металл и неметалл
  function drawGraph(ctx, w, h, c) {
    var props = ['Блеск', 'Пласт.', 'Эл.пр.', 'Тепл.пр.'];
    var xFmt = function (v) { var idx = Math.round(v - 0.5); return props[idx] || ''; };
    var g = frame(ctx, w, h, { c: c, xMin: -0.5, xMax: 3.5, xStep: 1, yMin: 0, yMax: 10, yStep: 2, xFmt: xFmt, xLabel: 'свойство', yLabel: 'балл (0–10)' });
    if (g.plotW <= 10) return;
    var m = metal(), nm = nonmetal();
    var mV = [9, 8, m.cond, m.cond];
    var nV = [1, 1, nm.cond, nm.cond];
    var showM = state.mode !== 1;
    var showN = state.mode !== 0;
    for (var i = 0; i < 4; i++) {
      var cat = i + 0.5;
      if (showM) {
        ctx.fillStyle = c.accent;
        ctx.fillRect(g.xOf(cat - 0.32), g.yOf(Math.min(10, mV[i])), g.xOf(cat - 0.02) - g.xOf(cat - 0.32), g.yOf(0) - g.yOf(Math.min(10, mV[i])));
      }
      if (showN) {
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(g.xOf(cat + 0.02), g.yOf(Math.min(10, nV[i])), g.xOf(cat + 0.32) - g.xOf(cat + 0.02), g.yOf(0) - g.yOf(Math.min(10, nV[i])));
      }
    }
  }

  function sphere(o) { var m = lab.addSphere(o); parts.objs.push(m); return m; }
  function lineObj(pts, o) { var m = lab.addLine(pts, o); parts.objs.push(m); return m; }

  function buildMetal(mt, xOff) {
    for (var ix = -1; ix <= 1; ix++) {
      for (var iy = 0; iy <= 2; iy++) {
        for (var iz = -1; iz <= 1; iz++) {
          var x = xOff + ix * 0.52, y = 0.5 + iy * 0.52, z = iz * 0.52;
          var s = sphere({ radius: 0.17, color: mt.color, x: x, y: y, z: z, metalness: 0.7, roughness: 0.3 });
          parts.items.push({ mesh: s, orbit: false, x0: x, z0: z, y: y, bob: 0.02, wob: 6, phase: ix + iy + iz });
        }
      }
    }
    // «электронный газ»
    for (var e = 0; e < 18; e++) {
      var ang = e / 18 * Math.PI * 2;
      var r = 0.35 + (e % 4) * 0.22;
      var es = sphere({ radius: 0.07, color: 0xfde047, x: xOff + Math.cos(ang) * r, y: 1.1, z: Math.sin(ang) * r, emissive: 0xfacc15 });
      parts.items.push({ mesh: es, orbit: true, base: ang, r: r, y: 1.0 + (e % 5) * 0.18, bob: 0.25, wob: 3, speed: 1.5 + e * 0.05, phase: e });
    }
  }

  function buildNonmetal(nm, xOff) {
    if (nm.atoms === 2) {
      var a1 = sphere({ radius: 0.34, color: nm.color, x: xOff - 0.4, y: 1.0, z: 0 });
      var a2 = sphere({ radius: 0.34, color: nm.color, x: xOff + 0.4, y: 1.0, z: 0 });
      lineObj([[xOff - 0.4, 1.0, 0], [xOff + 0.4, 1.0, 0]], { color: 0x64748b });
      parts.items.push({ mesh: a1, orbit: false, x0: xOff - 0.4, z0: 0, y: 1.0, bob: 0.08, wob: 2, phase: 0 });
      parts.items.push({ mesh: a2, orbit: false, x0: xOff + 0.4, z0: 0, y: 1.0, bob: 0.08, wob: 2, phase: 3 });
    } else {
      for (var i = 0; i < nm.atoms; i++) {
        var ang = i / nm.atoms * Math.PI * 2;
        var s = sphere({ radius: 0.26, color: nm.color, x: xOff + Math.cos(ang) * 0.5, y: 1.0, z: Math.sin(ang) * 0.5 });
        parts.items.push({ mesh: s, orbit: false, x0: xOff + Math.cos(ang) * 0.5, z0: Math.sin(ang) * 0.5, y: 1.0, bob: 0.08, wob: 2, phase: i });
      }
    }
  }

  function clearScene() {
    if (!lab) return;
    for (var i = 0; i < parts.objs.length; i++) lab.remove(parts.objs[i]);
    parts.objs = [];
    parts.items = [];
  }

  function buildTopic() {
    clearScene();
    var side = state.mode === 2;
    if (state.mode === 0 || side) buildMetal(metal(), side ? -1.7 : 0);
    if (state.mode === 1 || side) buildNonmetal(nonmetal(), side ? 1.7 : 0);
  }

  function update() {
    var m = metal(), nm = nonmetal();
    if ($('rAOut')) $('rAOut').textContent = m.sym;
    if ($('rBOut')) $('rBOut').textContent = nm.sym;
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = m.sym + ' (' + m.name + ')';
    if ($('lvB')) $('lvB').textContent = nm.sym + ' (' + nm.name + ')';
    if ($('lvResult')) {
      if (state.mode === 0) $('lvResult').textContent = m.name + ' — металл: блеск, пластичность, тепло- и электропроводность';
      else if (state.mode === 1) $('lvResult').textContent = nm.name + ' — неметалл: нет металлического блеска, плохой проводник';
      else $('lvResult').textContent = m.sym + ' — металл; ' + nm.sym + ' — неметалл';
    }
    if ($('lvEq')) {
      if (state.mode === 0) $('lvEq').textContent = m.sym + '⁰ − n e⁻ → ' + m.sym + 'ⁿ⁺ (отдаёт электроны)';
      else if (state.mode === 1) $('lvEq').textContent = nm.sym + ' + n e⁻ → ' + nm.sym + 'ⁿ⁻ (принимает электроны)';
      else $('lvEq').textContent = 'металлы отдают e⁻, неметаллы принимают e⁻';
    }
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 9, theta: 0.6, phi: 1.05, target: [0, 1.0, 0] });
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
    for (var i = 0; i < parts.items.length; i++) {
      var p = parts.items[i], x, z;
      if (p.orbit) {
        var a = p.base + state.animT * p.speed;
        x = Math.cos(a) * p.r;
        z = Math.sin(a) * p.r;
      } else {
        x = p.x0 || 0;
        z = p.z0 || 0;
      }
      p.mesh.position.x = x;
      p.mesh.position.z = z;
      p.mesh.position.y = p.y + (p.bob || 0) * Math.sin(state.animT * (p.wob || 2) + p.phase);
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    buildTopic();
    animate();
    var text = state.mode === 0 ? metal().name + ' — металл'
      : state.mode === 1 ? nonmetal().name + ' — неметалл'
      : metal().sym + ' (металл) и ' + nonmetal().sym + ' (неметалл)';
    setLabel(lab, parts.label, text, 0, 2.7, 0, 0.3);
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
