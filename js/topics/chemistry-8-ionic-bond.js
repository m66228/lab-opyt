/* Химия 8 — Ионная связь. */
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
  var lab = null, parts = { label: {}, label2: {}, ready: false, objs: [], na: null, cl: null, electron: null, neX: 0, neY: 0, clX: 0, builtKey: '' };
  var graph = null;

  var MODES = ["образование ионов", "решётка", "сравнение"];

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

  // Удаление всех построенных объектов сцены.
  function clearObjs() {
    if (!lab) return;
    for (var i = 0; i < parts.objs.length; i++) lab.remove(parts.objs[i]);
    parts.objs = [];
    parts.na = null; parts.cl = null; parts.electron = null;
  }

  // Атом Na отдаёт электрон, атом Cl принимает; сдвиг центра задаётся ox.
  function makePair(ox, s) {
    var naX = ox - 2.2 * s, clX = ox + 2.2 * s, ay = 1.2;
    parts.neX = naX; parts.neY = ay; parts.clX = clX;
    parts.na = lab.addSphere({ radius: 0.72, color: 0xcbd5e1, x: naX, y: ay, z: 0 });
    parts.cl = lab.addSphere({ radius: 0.62, color: 0x22c55e, x: clX, y: ay, z: 0 });
    parts.electron = lab.addSphere({ radius: 0.16, color: 0xfacc15, x: naX, y: ay, z: 0, emissive: 0xfacc15 });
    parts.objs.push(parts.na, parts.cl, parts.electron);
    parts.objs.push(lab.addLine([[naX, ay, 0], [clX, ay, 0]], { color: 0x94a3b8, opacity: 0.45 }));
    parts.objs.push(lab.addLabel('Na⁺', { x: naX, y: ay + 1.05, z: 0, height: 0.3 }));
    parts.objs.push(lab.addLabel('Cl⁻', { x: clX, y: ay + 1.05, z: 0, height: 0.3 }));
  }

  // Кубическая решётка NaCl: чередование катионов Na⁺ (синие) и анионов Cl⁻ (зелёные).
  function makeLattice(ox, s) {
    var m = 4, sp = 0.9 * s, half = (m - 1) / 2;
    for (var i = 0; i < m; i++) {
      for (var j = 0; j < m; j++) {
        for (var k = 0; k < m; k++) {
          var isNa = (i + j + k) % 2 === 0;
          var mesh = lab.addSphere({
            radius: 0.22, color: isNa ? 0x3b82f6 : 0x22c55e,
            x: ox + (i - half) * sp, y: 0.7 + j * sp, z: (k - half) * sp
          });
          parts.objs.push(mesh);
        }
      }
    }
  }

  function drawGraph(ctx, w, h, c) {
    // Столбцы «отдано e⁻» и «принято e⁻»: при ионной связи они равны (электронейтральность).
    var g = frame(ctx, w, h, {
      c: c, xMin: 0, xMax: 2, xStep: 1, yMin: 0, yMax: 10,
      xLabel: 'обмен электронами', yLabel: 'количество e⁻',
      xFmt: function () { return ''; }
    });
    if (g.plotW <= 10) return;
    var items = [
      { v: state.a, color: 0x94a3b8, cat: 'отдано (Na)' },
      { v: state.a, color: 0x22c55e, cat: 'принято (Cl)' }
    ];
    var slot = g.plotW / items.length, bw = slot * 0.5, i, cx, top, base;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    for (i = 0; i < items.length; i++) {
      cx = g.padL + slot * (i + 0.5);
      top = g.yOf(Math.min(10, items[i].v)); base = g.yOf(0);
      ctx.fillStyle = '#' + ('000000' + items[i].color.toString(16)).slice(-6);
      ctx.fillRect(cx - bw / 2, top, bw, base - top);
      ctx.fillStyle = c.strong; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(items[i].v, 0), cx, top - 4);
      ctx.textBaseline = 'top';
      ctx.fillText(items[i].cat, cx, base + 8);
    }
  }

  function update() {
    if ($('rAOut')) $('rAOut').textContent = fmt(state.a, 0);
    if ($('rBOut')) $('rBOut').textContent = fmt(state.b, 0);
    if ($('lvMode')) $('lvMode').textContent = MODES[state.mode] || '—';
    if ($('lvA')) $('lvA').textContent = 'ионных пар: ' + fmt(state.a, 0);
    if ($('lvB')) $('lvB').textContent = 'перенесено e⁻: ' + fmt(state.a, 0);
    if ($('lvResult')) $('lvResult').textContent = 'Na⁺ : Cl⁻ = 1 : 1';
    if ($('lvEq')) $('lvEq').textContent = 'Na − e⁻ → Na⁺ ; Cl + e⁻ → Cl⁻';
    state.animT = 0;
    updateScene();
    if (graph) graph.redraw();
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;
    lab = window.Physics3D.create(stage, { radius: 10, theta: 0.5, phi: 1.0, target: [0, 1.2, 0] });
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
    // Электрон летит по дуге от Na к Cl в повторяющемся цикле
    if (parts.electron) {
      var t = (state.animT * 0.55) % 1;
      parts.electron.position.x = parts.neX + (parts.clX - parts.neX) * t;
      parts.electron.position.y = parts.neY + 1.0 * Math.sin(Math.PI * t);
      parts.electron.position.z = 0;
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    var key = state.mode + ':' + state.b;
    if (key !== parts.builtKey) {
      clearObjs();
      var s = 0.7 + state.b * 0.06;
      if (state.mode === 1) {
        makeLattice(0, s);
      } else if (state.mode === 2) {
        makePair(-3.4 * s, s);
        makeLattice(3.2, s * 0.7);
      } else {
        makePair(0, s);
      }
      parts.builtKey = key;
    }
    animate();
    var cap;
    if (state.mode === 1) cap = 'Ионная решётка NaCl';
    else if (state.mode === 2) cap = 'Сравнение: ионы Na⁺/Cl⁻ и ионная решётка';
    else cap = 'Образование ионов: перенос e⁻ от Na к Cl';
    setLabel(lab, parts.label, cap, 0, 4.2, 0, 0.3);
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
