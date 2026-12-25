/* ==========================================================================
   Общий 3D-движок сайта «3D-Лаборатория „Опыт“»
   Сцена, камера, свет, сетка, вращение камеры мышью, resize и примитивы.

   Использование:
     var lab = Physics3D.create(container, {
       radius: 11,        // расстояние от камеры до цели
       theta: 0.35,       // поворот вокруг оси Y (радианы)
       phi: 1.1,          // наклон камеры (0 — сверху, 1.57 — сбоку)
       target: [0, 1, 0], // точка, куда смотрит камера
       fov: 45,
       autoRotate: true
     });

     lab.addBox({ width: 1, height: 1, depth: 1, color: 0x4f46e5, x: 0, y: 0.5, z: 0 });
     lab.addSphere({ radius: 0.5, color: 0xef4444, x: 1, y: 0.5, z: 0 });
     lab.addCylinder({ radius: 0.3, height: 1.5, color: 0x38bdf8, opacity: 0.5 });
     lab.addCone({ radius: 0.4, height: 1, color: 0xf59e0b });
     lab.addTorus({ radius: 0.5, tube: 0.12, color: 0x22c55e });
     lab.addLine([[0, 0, 0], [1, 1, 0]], { color: 0x0f172a });
     lab.addLabel('Текст', { x: 0, y: 2, z: 0 });
     lab.onFrame(function (dt) { ... });
   ========================================================================== */
(function (global) {
  'use strict';

  function isDark() {
    return document.body.classList.contains('dark');
  }

  function fallback(container, message) {
    container.innerHTML = '<div class="lab-fallback">' + message + '</div>';
  }

  function create(container, options) {
    if (!container) return null;
    if (!global.THREE) {
      fallback(container, 'Не удалось загрузить Three.js. Проверьте подключение к интернету.');
      return null;
    }

    var THREE = global.THREE;
    options = options || {};

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      fallback(container, 'Ваш браузер не поддерживает WebGL. 3D-сцена недоступна.');
      return null;
    }

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(options.fov || 45, 1, 0.1, 400);

    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.domElement.className = 'lab-canvas';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    var el = renderer.domElement;

    // --- Свет -----------------------------------------------------------
    var hemi = new THREE.HemisphereLight(0xffffff, 0x64748b, 0.95);
    scene.add(hemi);

    var keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    var fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
    fillLight.position.set(-7, 5, -6);
    scene.add(fillLight);

    // --- Сетка-пол ------------------------------------------------------
    var grid = null;

    function buildGrid() {
      if (grid) {
        scene.remove(grid);
        grid.geometry.dispose();
        grid.material.dispose();
      }
      var gridColor = isDark() ? 0x475569 : 0xcbd5e1;
      grid = new THREE.GridHelper(16, 16, gridColor, gridColor);
      grid.material.transparent = true;
      grid.material.opacity = 0.5;
      grid.position.y = 0;
      scene.add(grid);
    }

    buildGrid();

    // --- Камера-орбита --------------------------------------------------
    var aspect = 1;
    var zoom = 1;
    var targetIn = options.target || [0, 1, 0];
    var orbit = {
      theta: options.theta != null ? options.theta : 0.35,
      phi: options.phi != null ? options.phi : 1.1,
      radius: options.radius || 10,
      target: Array.isArray(targetIn)
        ? new THREE.Vector3(targetIn[0], targetIn[1], targetIn[2])
        : targetIn.clone()
    };

    function updateCamera() {
      // На узких экранах отодвигаем камеру, чтобы сцена целиком помещалась
      var fit = aspect < 1.5 ? Math.min(2.6, 1.5 / Math.max(aspect, 0.4)) : 1;
      var r = orbit.radius * fit * zoom;
      var sinPhi = Math.sin(orbit.phi);
      camera.position.set(
        orbit.target.x + r * sinPhi * Math.sin(orbit.theta),
        orbit.target.y + r * Math.cos(orbit.phi),
        orbit.target.z + r * sinPhi * Math.cos(orbit.theta)
      );
      camera.lookAt(orbit.target);
    }

    function resize() {
      var w = container.clientWidth || 640;
      var h = container.clientHeight || 360;
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      updateCamera();
    }

    // --- Вращение камеры мышью и колесом --------------------------------
    var dragging = false;
    var activePointer = null;
    var lastX = 0;
    var lastY = 0;

    function onPointerDown(e) {
      if (activePointer !== null) return;
      activePointer = e.pointerId;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* не критично */ }
      }
    }

    function onPointerMove(e) {
      if (!dragging || e.pointerId !== activePointer) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      orbit.theta -= dx * 0.008;
      orbit.phi = Math.max(0.25, Math.min(1.45, orbit.phi - dy * 0.006));
      updateCamera();
    }

    function onPointerUp(e) {
      if (activePointer === null) return;
      if (e && e.pointerId !== undefined && e.pointerId !== activePointer) return;
      dragging = false;
      if (el.releasePointerCapture) {
        try { el.releasePointerCapture(activePointer); } catch (err) { /* не критично */ }
      }
      activePointer = null;
    }

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
    el.addEventListener('lostpointercapture', function () {
      dragging = false;
      activePointer = null;
    });

    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      zoom = Math.max(0.6, Math.min(2.2, zoom * (e.deltaY > 0 ? 1.08 : 0.92)));
      updateCamera();
    }, { passive: false });

    // --- Примитивы ------------------------------------------------------
    function makeMaterial(color, o) {
      var opacity = o.opacity != null ? o.opacity : 1;
      var transparent = opacity < 1 || !!o.transparent;
      var mat = new THREE.MeshStandardMaterial({
        color: color != null ? color : 0x4f46e5,
        roughness: o.roughness != null ? o.roughness : 0.55,
        metalness: o.metalness != null ? o.metalness : 0.08,
        transparent: transparent,
        opacity: opacity,
        depthWrite: o.depthWrite != null ? o.depthWrite : !transparent,
        side: o.side === 'double' ? THREE.DoubleSide : THREE.FrontSide,
        wireframe: !!o.wireframe
      });
      if (o.emissive != null) {
        mat.emissive = new THREE.Color(o.emissive);
      }
      return mat;
    }

    function place(obj, o) {
      o = o || {};
      if (o.x != null) obj.position.x = o.x;
      if (o.y != null) obj.position.y = o.y;
      if (o.z != null) obj.position.z = o.z;
      if (o.rx) obj.rotation.x = o.rx;
      if (o.ry) obj.rotation.y = o.ry;
      if (o.rz) obj.rotation.z = o.rz;
      if (o.scale != null) obj.scale.setScalar(o.scale);
      if (o.name) obj.name = o.name;
      if (o.parent) o.parent.add(obj);
      else scene.add(obj);
      return obj;
    }

    function addBox(o) {
      o = o || {};
      var geo = new THREE.BoxGeometry(
        o.width != null ? o.width : 1,
        o.height != null ? o.height : 1,
        o.depth != null ? o.depth : 1
      );
      return place(new THREE.Mesh(geo, makeMaterial(o.color, o)), o);
    }

    function addSphere(o) {
      o = o || {};
      var seg = o.segments || 28;
      var geo = new THREE.SphereGeometry(o.radius != null ? o.radius : 0.5, seg, Math.max(8, Math.round(seg * 0.7)));
      return place(new THREE.Mesh(geo, makeMaterial(o.color, o)), o);
    }

    function addCylinder(o) {
      o = o || {};
      var rDefault = o.radius != null ? o.radius : 0.4;
      var rt = o.radiusTop != null ? o.radiusTop : rDefault;
      var rb = o.radiusBottom != null ? o.radiusBottom : rDefault;
      var geo = new THREE.CylinderGeometry(rt, rb, o.height != null ? o.height : 1, o.segments || 32, 1, !!o.openEnded);
      return place(new THREE.Mesh(geo, makeMaterial(o.color, o)), o);
    }

    function addCone(o) {
      o = o || {};
      var geo = new THREE.ConeGeometry(o.radius != null ? o.radius : 0.5, o.height != null ? o.height : 1, o.segments || 32);
      return place(new THREE.Mesh(geo, makeMaterial(o.color, o)), o);
    }

    function addTorus(o) {
      o = o || {};
      var geo = new THREE.TorusGeometry(o.radius != null ? o.radius : 0.5, o.tube != null ? o.tube : 0.15, 16, 48);
      return place(new THREE.Mesh(geo, makeMaterial(o.color, o)), o);
    }

    function addLine(points, o) {
      o = o || {};
      var vecs = [];
      for (var i = 0; i < points.length; i++) {
        vecs.push(new THREE.Vector3(points[i][0], points[i][1], points[i][2]));
      }
      var geo = new THREE.BufferGeometry().setFromPoints(vecs);
      var mat = new THREE.LineBasicMaterial({
        color: o.color != null ? o.color : 0x4f46e5,
        transparent: o.opacity != null && o.opacity < 1,
        opacity: o.opacity != null ? o.opacity : 1
      });
      return place(new THREE.Line(geo, mat), o);
    }

    // --- Подписи (спрайты с текстом) ------------------------------------
    var labelSprites = [];

    function roundRectPath(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function paintLabel(sprite) {
      var text = sprite.userData.labelText;
      var canvas = sprite.userData.labelCanvas;
      var ctx = canvas.getContext('2d');
      var fontSize = 44;
      var font = '600 ' + fontSize + 'px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.font = font;
      var textW = Math.ceil(ctx.measureText(text).width);
      var padX = 30;
      var padY = 20;
      var cw = textW + padX * 2;
      var ch = fontSize + padY * 2;

      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        ctx = canvas.getContext('2d');
      }
      ctx.clearRect(0, 0, cw, ch);
      ctx.font = font;

      var dark = isDark();
      roundRectPath(ctx, 3, 3, cw - 6, ch - 6, 26);
      ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.86)' : 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.55)' : 'rgba(100, 116, 139, 0.3)';
      ctx.stroke();

      ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cw / 2, ch / 2 + 3);

      sprite.userData.labelTexture.needsUpdate = true;
      var labelH = sprite.userData.labelHeight;
      sprite.scale.set(labelH * cw / ch, labelH, 1);
    }

    function addLabel(text, o) {
      o = o || {};
      var canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      var texture = new THREE.CanvasTexture(canvas);
      var material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
        depthWrite: false
      });
      var sprite = new THREE.Sprite(material);
      sprite.userData.labelText = text;
      sprite.userData.labelCanvas = canvas;
      sprite.userData.labelTexture = texture;
      sprite.userData.labelHeight = o.height != null ? o.height : 0.3;
      sprite.renderOrder = 20;
      paintLabel(sprite);
      labelSprites.push(sprite);
      return place(sprite, o);
    }

    // --- Удаление объектов ----------------------------------------------
    function disposeObject(obj) {
      obj.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          var mats = Array.isArray(o.material) ? o.material : [o.material];
          for (var i = 0; i < mats.length; i++) mats[i].dispose();
        }
      });
    }

    function remove(obj) {
      if (!obj) return;
      if (obj.parent) obj.parent.remove(obj);
      disposeObject(obj);
    }

    // --- Слежение за темой (светлая / тёмная) ---------------------------
    var themeObserver = null;
    if (global.MutationObserver) {
      themeObserver = new global.MutationObserver(function () {
        buildGrid();
        for (var i = 0; i < labelSprites.length; i++) paintLabel(labelSprites[i]);
      });
      themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    // --- Анимация --------------------------------------------------------
    var callbacks = [];
    var rafId = 0;
    var lastTime = 0;
    var running = true;
    var autoRotate = options.autoRotate !== false;
    var rotateSpeed = options.rotateSpeed != null ? options.rotateSpeed : 0.12;

    function tick(now) {
      if (!running) return;
      rafId = global.requestAnimationFrame(tick);
      var dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;

      if (autoRotate && !dragging) {
        orbit.theta += rotateSpeed * dt;
        updateCamera();
      }

      for (var i = 0; i < callbacks.length; i++) {
        try {
          callbacks[i](dt, now);
        } catch (err) {
          // Ошибка в одном кадре не должна останавливать сцену
        }
      }

      renderer.render(scene, camera);
    }

    // --- Resize ----------------------------------------------------------
    var resizeObserver = null;
    if (global.ResizeObserver) {
      resizeObserver = new global.ResizeObserver(function () { resize(); });
      resizeObserver.observe(container);
    }
    global.addEventListener('resize', resize);

    // --- Освобождение ресурсов ------------------------------------------
    function dispose() {
      running = false;
      if (rafId) global.cancelAnimationFrame(rafId);
      global.removeEventListener('resize', resize);
      if (resizeObserver) resizeObserver.disconnect();
      if (themeObserver) themeObserver.disconnect();
      disposeObject(scene);
      renderer.dispose();
      if (el.parentNode) el.parentNode.removeChild(el);
    }

    resize();
    rafId = global.requestAnimationFrame(tick);

    return {
      THREE: THREE,
      scene: scene,
      camera: camera,
      renderer: renderer,
      canvas: el,
      addBox: addBox,
      addSphere: addSphere,
      addCylinder: addCylinder,
      addCone: addCone,
      addTorus: addTorus,
      addLine: addLine,
      addLabel: addLabel,
      remove: remove,
      onFrame: function (fn) {
        if (typeof fn === 'function') callbacks.push(fn);
      },
      resize: resize,
      setAutoRotate: function (value) { autoRotate = !!value; },
      setTarget: function (x, y, z) {
        orbit.target.set(x, y, z);
        updateCamera();
      },
      setOrbit: function (theta, phi, radius) {
        if (theta != null) orbit.theta = theta;
        if (phi != null) orbit.phi = phi;
        if (radius != null) orbit.radius = radius;
        updateCamera();
      },
      dispose: dispose
    };
  }

  global.Physics3D = { create: create };
})(window);
