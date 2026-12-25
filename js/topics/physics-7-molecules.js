/* ==========================================================================
   Физика 7 класс — тема «Строение вещества. Диффузия. Три состояния» (§8–11)
   3D: молекулы в твёрдом, жидком и газообразном состоянии.
   График: средняя скорость молекул от температуры.
   ========================================================================== */
(function () {
  'use strict';

  var STATES = {
    solid: {
      name: 'Твёрдое тело',
      gap: 'очень малы',
      order: 'молекулы колеблются около своих мест'
    },
    liquid: {
      name: 'Жидкость',
      gap: 'малы, но больше, чем у твёрдых тел',
      order: 'молекулы перескакивают с места на место'
    },
    gas: {
      name: 'Газ',
      gap: 'большие, во много раз больше самих молекул',
      order: 'молекулы летят свободно и сталкиваются'
    }
  };

  var COUNT = 24;
  var state = { kind: 'solid', temp: 20, running: true };
  var lab = null, parts = { t: 0, particles: [], homes: [] };
  var graph = { canvas: null, wrap: null, w: 0, h: 0 };

  function $(id) { return document.getElementById(id); }

  function fmt(value, digits) {
    if (!isFinite(value)) return '—';
    var d = digits == null ? 2 : digits;
    var s = value.toFixed(d);
    if (s.indexOf('.') !== -1) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  }

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.body).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }

  function setLabel(holder, text, x, y, z, height) {
    if (!lab) return;
    if (holder.obj && holder.text === text) return;
    if (holder.obj) lab.remove(holder.obj);
    holder.text = text;
    holder.obj = lab.addLabel(text, { x: x, y: y, z: z, height: height || 0.32 });
  }

  // =========================================================================
  // Живой расчёт
  // =========================================================================
  function updateReadouts() {
    var st = STATES[state.kind];
    var tempOut = $('tempOut');
    if (tempOut) tempOut.textContent = fmt(state.temp, 0) + ' °C';

    $('fState').textContent = st.name;
    $('fTemp').textContent = fmt(state.temp, 0) + ' °C = ' + fmt(state.temp + 273, 0) + ' К';
    $('fSpeed').textContent = 'v = 300 + 2 · ' + fmt(state.temp, 0) + ' = ' + fmt(300 + 2 * state.temp, 0) + ' у.е.';
    $('fGap').textContent = st.gap;
    $('fOrder').textContent = st.order;

    updateScene();
    drawGraph();
  }

  function updateAnimTime() {
    var el = $('animTime');
    if (el) el.textContent = 't = ' + fmt(parts.t || 0, 1) + ' с';
  }

  // =========================================================================
  // 3D-сцена
  // =========================================================================
  function boxEdges(parent) {
    var x0 = -1.4, x1 = 1.4, y0 = 0.2, y1 = 3.2, z0 = -1.4, z1 = 1.4;
    var lines = [
      [[x0, y0, z0], [x1, y0, z0]], [[x1, y0, z0], [x1, y0, z1]],
      [[x1, y0, z1], [x0, y0, z1]], [[x0, y0, z1], [x0, y0, z0]],
      [[x0, y1, z0], [x1, y1, z0]], [[x1, y1, z0], [x1, y1, z1]],
      [[x1, y1, z1], [x0, y1, z1]], [[x0, y1, z1], [x0, y1, z0]],
      [[x0, y0, z0], [x0, y1, z0]], [[x1, y0, z0], [x1, y1, z0]],
      [[x1, y0, z1], [x1, y1, z1]], [[x0, y0, z1], [x0, y1, z1]]
    ];
    for (var i = 0; i < lines.length; i++) {
      lab.addLine(lines[i], { color: 0x94a3b8, opacity: 0.65, parent: parent });
    }
  }

  function buildScene() {
    var stage = $('scene3d');
    if (!stage || !window.Physics3D) return;

    lab = window.Physics3D.create(stage, {
      radius: 11, theta: 0.35, phi: 1.1, target: [0, 1.7, 0], fov: 45
    });
    if (!lab) return;

    var THREE = lab.THREE;

    var box = new THREE.Group();
    lab.scene.add(box);
    boxEdges(box);

    // Сетка положений молекул для твёрдого тела: 4 × 3 × 2 = 24
    var xs = [-0.9, -0.3, 0.3, 0.9];
    var ys = [0.6, 1.05, 1.5];
    var zs = [-0.3, 0.3];
    var colors = [0x60a5fa, 0x38bdf8, 0x818cf8];
    var i, ix, iy, iz;

    for (iy = 0; iy < ys.length; iy++) {
      for (iz = 0; iz < zs.length; iz++) {
        for (ix = 0; ix < xs.length; ix++) {
          var home = { x: xs[ix], y: ys[iy], z: zs[iz] };
          parts.homes.push(home);
          var mesh = lab.addSphere({
            radius: 0.12, color: colors[(ix + iy + iz) % colors.length],
            x: home.x, y: home.y, z: home.z, roughness: 0.35, metalness: 0.1
          });
          parts.particles.push({
            mesh: mesh,
            phase: Math.random() * Math.PI * 2,
            vx: 0, vy: 0, vz: 0
          });
        }
      }
    }

    parts.stateLabel = {};
    lab.addLabel('Молекулы вещества', { x: 0, y: 3.75, z: 0, height: 0.34 });

    parts.ready = true;

    // Анимация частиц
    lab.onFrame(function (dt) {
      if (!parts.ready || !parts.particles.length || !state.running) return;
      parts.t += dt;
      updateAnimTime();
      var factor = 0.5 + (state.temp / 100) * 2.0;
      var i;
      var p;
      if (state.kind === 'solid') {
        var amp = 0.03 + (state.temp / 100) * 0.05;
        for (i = 0; i < parts.particles.length; i++) {
          p = parts.particles[i];
          var home = parts.homes[i];
          p.mesh.position.x = home.x + Math.sin(parts.t * (4 + factor * 4) + p.phase) * amp;
          p.mesh.position.y = home.y + Math.cos(parts.t * (3 + factor * 3) + p.phase * 1.7) * amp;
          p.mesh.position.z = home.z + Math.sin(parts.t * (5 + factor * 3) + p.phase * 0.6) * amp;
        }
      } else {
        var sp = state.kind === 'liquid' ? 0.35 + factor * 0.4 : 0.8 + factor * 1.1;
        var bx = 1.22, bz = 1.22;
        var y0 = 0.35, y1 = state.kind === 'liquid' ? 1.85 : 3.0;
        for (i = 0; i < parts.particles.length; i++) {
          p = parts.particles[i];
          var pos = p.mesh.position;
          pos.x += p.vx * sp * dt;
          pos.y += p.vy * sp * dt;
          pos.z += p.vz * sp * dt;
          if (pos.x > bx) { pos.x = bx; p.vx = -Math.abs(p.vx); }
          if (pos.x < -bx) { pos.x = -bx; p.vx = Math.abs(p.vx); }
          if (pos.z > bz) { pos.z = bz; p.vz = -Math.abs(p.vz); }
          if (pos.z < -bz) { pos.z = -bz; p.vz = Math.abs(p.vz); }
          if (pos.y > y1) { pos.y = y1; p.vy = -Math.abs(p.vy); }
          if (pos.y < y0) { pos.y = y0; p.vy = Math.abs(p.vy); }
        }
      }
    });

    resetParticles();
    updateScene();
  }

  function randomVelocity(p) {
    var vx = Math.random() * 2 - 1;
    var vy = Math.random() * 2 - 1;
    var vz = Math.random() * 2 - 1;
    var len = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
    p.vx = vx / len;
    p.vy = vy / len;
    p.vz = vz / len;
  }

  function resetParticles() {
    var i, p, pos;
    for (i = 0; i < parts.particles.length; i++) {
      p = parts.particles[i];
      pos = p.mesh.position;
      randomVelocity(p);
      if (state.kind === 'solid') {
        pos.x = parts.homes[i].x;
        pos.y = parts.homes[i].y;
        pos.z = parts.homes[i].z;
      } else if (state.kind === 'liquid') {
        pos.x = (Math.random() * 2 - 1) * 1.15;
        pos.y = 0.4 + Math.random() * 1.4;
        pos.z = (Math.random() * 2 - 1) * 1.15;
      } else {
        pos.x = (Math.random() * 2 - 1) * 1.15;
        pos.y = 0.4 + Math.random() * 2.5;
        pos.z = (Math.random() * 2 - 1) * 1.15;
      }
    }
  }

  function updateScene() {
    if (!lab || !parts.ready) return;
    setLabel(parts.stateLabel, STATES[state.kind].name, 0, 3.75, 0, 0.34);
  }

  // =========================================================================
  // График v(T)
  // =========================================================================
  function drawGraph() {
    if (!graph.canvas || !graph.w) return;
    var w = graph.w, h = graph.h;
    var ctx = graph.canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    var textColor = cssVar('--text-muted', '#475569');
    var strongColor = cssVar('--text-main', '#0f172a');
    var lineColor = cssVar('--border-color', '#e2e8f0');
    var surfaceColor = cssVar('--bg-surface', '#ffffff');
    var accent = cssVar('--accent', '#4f46e5');

    var padL = 58, padR = 20, padT = 22, padB = 42;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    var tMax = 100;
    var vMin = 300;
    var vMax = 500;
    function xOf(t) { return padL + (t / tMax) * plotW; }
    function yOf(v) { return padT + plotH - ((v - vMin) / (vMax - vMin)) * plotH; }

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.lineWidth = 1;

    var i;
    for (i = 0; i <= 4; i++) {
      var v = vMin + (i * (vMax - vMin)) / 4;
      var y = yOf(v);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(v), padL - 8, y);
    }

    for (i = 0; i <= 4; i++) {
      var t = (i * tMax) / 4;
      var x = xOf(t);
      ctx.strokeStyle = lineColor;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(t), x, padT + plotH + 8);
    }

    ctx.strokeStyle = textColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = strongColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('температура T, °C', padL + plotW / 2, h - 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('v, у.е.', padL + plotW, 2);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xOf(0), yOf(vMin));
    ctx.lineTo(xOf(tMax), yOf(vMax));
    ctx.stroke();

    var vNow = 300 + 2 * state.temp;
    var px = xOf(state.temp);
    var py = yOf(vNow);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, padT + plotH);
    ctx.moveTo(px, py);
    ctx.lineTo(padL, py);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = surfaceColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    var label = 'T = ' + fmt(state.temp, 0) + ' °C, v = ' + fmt(vNow, 0) + ' у.е.';
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = strongColor;
    var tw = ctx.measureText(label).width;
    if (px > padL + plotW - tw - 24) {
      ctx.textAlign = 'right';
      ctx.fillText(label, px - 10, py < padT + 40 ? py + 10 : py - 24);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(label, px + 10, py < padT + 40 ? py + 10 : py - 24);
    }

    ctx.fillStyle = accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('v = 300 + 2 · T', padL + 8, padT + 4);
  }

  // =========================================================================
  // События и запуск
  // =========================================================================
  function bindEvents() {
    var stateSelect = $('stateSelect');
    if (stateSelect) {
      stateSelect.addEventListener('change', function () {
        state.kind = stateSelect.value;
        resetParticles();
        updateReadouts();
      });
    }

    var tempRange = $('tempRange');
    if (tempRange) {
      tempRange.addEventListener('input', function () {
        state.temp = Number(tempRange.value);
        updateReadouts();
      });
    }

    var animToggle = $('animToggle');
    if (animToggle) {
      animToggle.addEventListener('click', function () {
        state.running = !state.running;
        animToggle.textContent = state.running ? 'Пауза' : 'Старт';
        animToggle.setAttribute('aria-pressed', state.running ? 'true' : 'false');
      });
    }

    var solutionToggle = $('solutionToggle');
    var solutionBody = $('solutionBody');
    if (solutionToggle && solutionBody) {
      solutionToggle.addEventListener('click', function () {
        var open = solutionBody.classList.toggle('is-open');
        solutionToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        solutionToggle.textContent = open ? 'Скрыть решение' : 'Показать решение';
      });
    }
  }

  function initGraph() {
    graph.canvas = $('graphMolecules');
    if (!graph.canvas) return;
    graph.wrap = graph.canvas.parentElement;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = graph.wrap.clientWidth || 480;
      var hh = graph.wrap.clientHeight || 260;
      graph.canvas.width = Math.round(w * dpr);
      graph.canvas.height = Math.round(hh * dpr);
      graph.canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      graph.w = w;
      graph.h = hh;
    }

    resize();
    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); drawGraph(); }).observe(graph.wrap);
    }
    window.addEventListener('resize', function () { resize(); drawGraph(); });
  }

  function watchTheme() {
    if (!window.MutationObserver) return;
    new MutationObserver(function () { drawGraph(); })
      .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  function init() {
    initGraph();
    buildScene();
    bindEvents();
    updateReadouts();
    watchTheme();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
