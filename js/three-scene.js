/* ==========================================================================
   MAVIX SOLUTIONS - THREE.JS SCENES
   Colors follow the logo: royal blue, sky blue, cyan.
   Scenes (each mounts only if its canvas exists on the page):
     #heroCanvas   - 3D "M" ribbon + speed lines + shapes + particles
     #aboutCanvas  - glowing core with orbiting rings
     #ctaCanvas    - wireframe torus knot + particles
     #pageCanvas   - inner-page hero object, chosen via data-shape:
                     cube | octa | ico | torus | knot | rings | sphere
   ========================================================================== */
(function () {
  'use strict';

  if (typeof THREE === 'undefined') return;

  var COLORS = { blue: 0x1d6fe8, sky: 0x1fb4f2, cyan: 0x14e0ff, deep: 0x2250c8, navy: 0x0f1026 };
  var EMISSIVE = { blue: 0x0a2a6e, cyan: 0x07707f, m: 0x0e3a8f };
  var isMobile = window.matchMedia('(max-width: 768px)').matches;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function webglOK() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) {
      return false;
    }
  }

  if (!webglOK()) {
    document.documentElement.classList.add('no-webgl');
    return;
  }

  /* ---------- Shared mouse state ---------- */
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!reduceMotion) {
    window.addEventListener('pointermove', function (e) {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });
  }

  /* ---------- Helpers ---------- */
  var glowTex = null;
  function circleTexture() {
    if (glowTex) return glowTex;
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.3, 'rgba(255,255,255,0.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    glowTex = new THREE.CanvasTexture(c);
    return glowTex;
  }

  function makeParticles(count, sx, sy, sz, size) {
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(count * 3);
    var col = new Float32Array(count * 3);
    var a = new THREE.Color(COLORS.blue);
    var b = new THREE.Color(COLORS.cyan);
    var tmp = new THREE.Color();
    for (var i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * sx;
      pos[i * 3 + 1] = (Math.random() - 0.5) * sy;
      pos[i * 3 + 2] = (Math.random() - 0.5) * sz;
      tmp.copy(a).lerp(b, Math.random());
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var mat = new THREE.PointsMaterial({
      size: size,
      map: circleTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    return new THREE.Points(geo, mat);
  }

  function addLights(scene) {
    scene.add(new THREE.AmbientLight(0x6f8cff, 0.65));
    var l1 = new THREE.PointLight(COLORS.cyan, 2.0, 40);
    l1.position.set(5, 4, 6);
    var l2 = new THREE.PointLight(COLORS.blue, 2.4, 40);
    l2.position.set(-6, -3, 5);
    var l3 = new THREE.DirectionalLight(0xffffff, 0.6);
    l3.position.set(0, 5, 8);
    scene.add(l1, l2, l3);
  }

  function solidMat(color, emissive) {
    return new THREE.MeshPhysicalMaterial({
      color: color,
      emissive: emissive,
      emissiveIntensity: 0.5,
      metalness: 0.3,
      roughness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.2
    });
  }

  function wireMat(opacity) {
    return new THREE.MeshBasicMaterial({ color: COLORS.cyan, wireframe: true, transparent: true, opacity: opacity });
  }

  /* ---------- Scene manager ---------- */
  var entries = [];

  function renderEntry(en) {
    en.renderer.render(en.scene, en.camera);
  }

  function mount(canvas, build, opts) {
    if (!canvas) return null;
    opts = opts || {};

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (e) {
      document.documentElement.classList.add('no-webgl');
      return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(opts.fov || 45, 1, 0.1, 100);
    camera.position.z = opts.z || 9;

    var api = build({ scene: scene, camera: camera, renderer: renderer, canvas: canvas });
    var en = { canvas: canvas, renderer: renderer, scene: scene, camera: camera, api: api, visible: true };

    function resize() {
      var w = canvas.clientWidth || 1;
      var h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (api.resize) api.resize(w, h);
      if (reduceMotion) {
        api.update(2, 0, { x: 0, y: 0 });
        renderEntry(en);
      }
    }

    resize();

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver(function (list) {
        en.visible = list[0].isIntersecting;
      }, { rootMargin: '120px' }).observe(canvas);
    }

    entries.push(en);
    return en;
  }

  var clock = new THREE.Clock();
  function loop() {
    requestAnimationFrame(loop);
    if (document.hidden) return;

    var dt = clock.getDelta();
    var t = clock.elapsedTime;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    for (var i = 0; i < entries.length; i++) {
      var en = entries[i];
      if (!en.visible) continue;
      en.api.update(t, dt, mouse);
      renderEntry(en);
    }
  }

  /* ======================================================================
     HERO SCENE
     ====================================================================== */
  function buildHero(ctx) {
    var scene = ctx.scene;
    var camera = ctx.camera;
    addLights(scene);

    var root = new THREE.Group();
    scene.add(root);

    /* --- The "M" --- */
    var pts = [
      [-2.2, -1.6], [-2.2, 1.6], [-1.4, 1.6], [0, -0.4], [1.4, 1.6], [2.2, 1.6],
      [2.2, -1.6], [1.4, -1.6], [1.4, 0.4], [0, -1.6], [-1.4, 0.4], [-1.4, -1.6]
    ];
    var shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.8,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 4,
      curveSegments: 8
    });
    geo.center();
    geo.computeBoundingBox();

    /* Vertex gradient like the logo: royal blue -> sky blue -> cyan highlight */
    var bb = geo.boundingBox;
    var posAttr = geo.attributes.position;
    var colors = new Float32Array(posAttr.count * 3);
    var cBlue = new THREE.Color(COLORS.blue);
    var cSky = new THREE.Color(COLORS.sky);
    var cCyan = new THREE.Color(COLORS.cyan);
    var tmp = new THREE.Color();
    for (var v = 0; v < posAttr.count; v++) {
      var tx = (posAttr.getX(v) - bb.min.x) / (bb.max.x - bb.min.x);
      var ty = (posAttr.getY(v) - bb.min.y) / (bb.max.y - bb.min.y);
      var g = Math.min(1, tx * 0.45 + ty * 0.55);
      if (g < 0.5) tmp.copy(cBlue).lerp(cSky, g * 2);
      else tmp.copy(cSky).lerp(cCyan, (g - 0.5) * 2);
      colors[v * 3] = tmp.r;
      colors[v * 3 + 1] = tmp.g;
      colors[v * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    var mMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      metalness: 0.2,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.2,
      emissive: EMISSIVE.m,
      emissiveIntensity: 0.45
    });
    var mMesh = new THREE.Mesh(geo, mMat);
    var edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo, 40),
      new THREE.LineBasicMaterial({ color: COLORS.cyan, transparent: true, opacity: 0.3 })
    );
    mMesh.add(edges);

    var mGroup = new THREE.Group();
    mGroup.add(mMesh);
    root.add(mGroup);

    /* --- Speed lines (from the logo) --- */
    var lineCount = isMobile ? 7 : 11;
    var lines = [];
    for (var l = 0; l < lineCount; l++) {
      var len = 0.9 + Math.random() * 1.8;
      var lm = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.07, 0.07),
        new THREE.MeshBasicMaterial({
          color: l % 2 ? COLORS.sky : COLORS.blue,
          transparent: true,
          opacity: 0
        })
      );
      lm.position.set(-7 + Math.random() * 4.4, -1.7 + (l / (lineCount - 1)) * 3.4, -0.2);
      lm.userData = { speed: 0.9 + Math.random() * 1.6, len: len };
      mGroup.add(lm);
      lines.push(lm);
    }

    /* --- Floating shapes --- */
    var floaters = [];
    function addFloater(g, x, y, z, speed) {
      var m = new THREE.Mesh(g, wireMat(0.32));
      m.position.set(x, y, z);
      m.userData = { baseY: y, speed: speed, phase: Math.random() * 6 };
      root.add(m);
      floaters.push(m);
    }
    addFloater(new THREE.IcosahedronGeometry(0.8, 0), -5.2, 2.6, -3, 0.5);
    addFloater(new THREE.TorusGeometry(0.7, 0.2, 12, 40), 5.8, -2.6, -2, 0.6);
    addFloater(new THREE.OctahedronGeometry(0.6, 0), -3.8, -3, -1.5, 0.7);
    if (!isMobile) {
      addFloater(new THREE.TetrahedronGeometry(0.55, 0), 3.2, 3.2, -2.5, 0.45);
      var solid = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 18), solidMat(COLORS.cyan, EMISSIVE.cyan));
      solid.position.set(-2.2, 3.1, -1);
      solid.userData = { baseY: 3.1, speed: 0.9, phase: 2 };
      root.add(solid);
      floaters.push(solid);
    }

    /* --- Particles --- */
    var particles = makeParticles(isMobile ? 450 : 1100, 26, 15, 14, 0.09);
    scene.add(particles);

    var baseX = 2.8;
    var baseY = 0;

    return {
      resize: function (w, h) {
        var a = w / h;
        if (a > 1.15) {
          baseX = Math.min(3.6, 1.5 + a * 0.75);
          baseY = 0;
          mGroup.scale.setScalar(1.05);
        } else {
          baseX = 0;
          baseY = 2.3;
          mGroup.scale.setScalar(0.62);
        }
        mGroup.position.x = baseX;
      },
      update: function (t, dt, m) {
        mGroup.position.y = baseY + Math.sin(t * 0.8) * 0.12;
        mGroup.rotation.y = Math.sin(t * 0.4) * 0.25 + m.x * 0.38;
        mGroup.rotation.x = -m.y * 0.22 + Math.sin(t * 0.5) * 0.05;

        for (var i = 0; i < lines.length; i++) {
          var ln = lines[i];
          ln.position.x += ln.userData.speed * dt;
          var startX = -7.5;
          var endX = -2.7;
          if (ln.position.x > endX) {
            ln.position.x = startX - Math.random() * 1.5;
            ln.position.y = -1.7 + Math.random() * 3.4;
          }
          var p = (ln.position.x - startX) / (endX - startX);
          ln.material.opacity = Math.max(0, Math.sin(Math.min(1, Math.max(0, p)) * Math.PI)) * 0.9;
        }

        for (var f = 0; f < floaters.length; f++) {
          var fl = floaters[f];
          fl.rotation.x = t * fl.userData.speed * 0.6;
          fl.rotation.y = t * fl.userData.speed;
          fl.position.y = fl.userData.baseY + Math.sin(t * fl.userData.speed + fl.userData.phase) * 0.35;
        }

        particles.rotation.y = t * 0.02;
        particles.position.x = m.x * 0.4;
        particles.position.y = m.y * 0.25;

        camera.position.x = m.x * 0.5;
        camera.position.y = m.y * 0.3;
        camera.lookAt(0, 0, 0);
      }
    };
  }

  /* ======================================================================
     ABOUT SCENE
     ====================================================================== */
  function buildAbout(ctx) {
    var scene = ctx.scene;
    addLights(scene);

    var group = new THREE.Group();
    scene.add(group);

    var core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.05, 1),
      new THREE.MeshPhysicalMaterial({
        color: COLORS.blue,
        emissive: EMISSIVE.blue,
        emissiveIntensity: 0.7,
        metalness: 0.35,
        roughness: 0.25,
        flatShading: true,
        clearcoat: 1
      })
    );
    var shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), wireMat(0.26));
    group.add(core, shell);

    var rings = [];
    for (var i = 0; i < 2; i++) {
      var ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.1 + i * 0.45, 0.018, 12, 120),
        new THREE.MeshBasicMaterial({ color: i ? COLORS.sky : COLORS.cyan, transparent: true, opacity: 0.75 })
      );
      ring.rotation.x = Math.PI / 2.6 + i * 0.7;
      ring.rotation.y = i * 0.9;
      group.add(ring);
      rings.push(ring);
    }

    var orbiters = [];
    for (var o = 0; o < 3; o++) {
      var s = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 12),
        new THREE.MeshBasicMaterial({ color: o % 2 ? COLORS.sky : COLORS.cyan })
      );
      s.userData = { r: 2.1 + (o % 2) * 0.45, speed: 0.6 + o * 0.25, phase: o * 2.1, ring: rings[o % 2] };
      group.add(s);
      orbiters.push(s);
    }

    var particles = makeParticles(isMobile ? 120 : 260, 9, 9, 6, 0.07);
    scene.add(particles);

    return {
      update: function (t, dt, m) {
        core.rotation.x = t * 0.3;
        core.rotation.y = t * 0.4;
        shell.rotation.x = -t * 0.15;
        shell.rotation.y = t * 0.2;
        rings[0].rotation.z = t * 0.2;
        rings[1].rotation.z = -t * 0.15;
        group.rotation.y = m.x * 0.5;
        group.rotation.x = -m.y * 0.35;
        for (var i = 0; i < orbiters.length; i++) {
          var ob = orbiters[i];
          var a = t * ob.userData.speed + ob.userData.phase;
          var pos = new THREE.Vector3(Math.cos(a) * ob.userData.r, Math.sin(a) * ob.userData.r, 0);
          pos.applyEuler(ob.userData.ring.rotation);
          ob.position.copy(pos);
        }
        particles.rotation.y = t * 0.05;
      },
      resize: function () {}
    };
  }

  /* ======================================================================
     CTA SCENE
     ====================================================================== */
  function buildCTA(ctx) {
    var scene = ctx.scene;
    addLights(scene);

    var knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.3, 0.42, 160, 20),
      new THREE.MeshPhysicalMaterial({
        color: COLORS.blue,
        emissive: EMISSIVE.blue,
        emissiveIntensity: 0.65,
        metalness: 0.35,
        roughness: 0.25,
        clearcoat: 1
      })
    );
    var wire = new THREE.Mesh(knot.geometry, wireMat(0.18));
    wire.scale.setScalar(1.02);
    var holder = new THREE.Group();
    holder.add(knot, wire);
    scene.add(holder);

    var particles = makeParticles(isMobile ? 160 : 380, 18, 10, 8, 0.07);
    scene.add(particles);

    var baseX = 3.4;

    return {
      resize: function (w, h) {
        var a = w / h;
        if (a > 1.3) {
          baseX = Math.min(4.2, 1.2 + a * 1.1);
          holder.scale.setScalar(1);
        } else {
          baseX = 0;
          holder.scale.setScalar(0.7);
        }
        holder.position.x = baseX;
      },
      update: function (t, dt, m) {
        holder.rotation.x = t * 0.25 - m.y * 0.4;
        holder.rotation.y = t * 0.32 + m.x * 0.5;
        holder.position.y = Math.sin(t * 0.9) * 0.2;
        particles.rotation.y = t * 0.03;
      }
    };
  }

  /* ======================================================================
     INNER PAGE SCENE (service / page heroes)
     ====================================================================== */
  function makeShape(kind) {
    var g = new THREE.Group();

    if (kind === 'rings') {
      for (var i = 0; i < 3; i++) {
        var r = new THREE.Mesh(
          new THREE.TorusGeometry(1.6 - i * 0.3, 0.07, 16, 90),
          solidMat(i % 2 ? COLORS.cyan : COLORS.blue, i % 2 ? EMISSIVE.cyan : EMISSIVE.blue)
        );
        r.rotation.set(i * 1.0, i * 0.7, 0);
        g.add(r);
      }
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), new THREE.MeshBasicMaterial({ color: COLORS.cyan })));
      return g;
    }

    var geo;
    var flat = false;
    switch (kind) {
      case 'cube':   geo = new THREE.BoxGeometry(2.2, 2.2, 2.2); flat = true; break;
      case 'octa':   geo = new THREE.OctahedronGeometry(1.8, 0); flat = true; break;
      case 'torus':  geo = new THREE.TorusGeometry(1.4, 0.5, 24, 64); break;
      case 'knot':   geo = new THREE.TorusKnotGeometry(1.2, 0.38, 140, 18); break;
      case 'sphere': geo = new THREE.SphereGeometry(1.6, 32, 24); break;
      default:       geo = new THREE.IcosahedronGeometry(1.7, 1); flat = true;
    }
    var mat = solidMat(COLORS.blue, EMISSIVE.blue);
    mat.flatShading = flat;
    var solid = new THREE.Mesh(geo, mat);
    var wire = new THREE.Mesh(geo, wireMat(0.22));
    wire.scale.setScalar(1.015);
    g.add(solid, wire);
    return g;
  }

  function buildPage(ctx) {
    var scene = ctx.scene;
    addLights(scene);

    var kind = ctx.canvas.getAttribute('data-shape') || 'ico';
    var holder = new THREE.Group();
    var obj = makeShape(kind);
    holder.add(obj);

    var orbit = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.012, 8, 140),
      new THREE.MeshBasicMaterial({ color: COLORS.cyan, transparent: true, opacity: 0.45 })
    );
    orbit.rotation.x = Math.PI / 2.4;
    holder.add(orbit);
    scene.add(holder);

    var particles = makeParticles(isMobile ? 250 : 650, 24, 14, 12, 0.08);
    scene.add(particles);

    var baseX = 3;
    var baseY = 0;

    return {
      resize: function (w, h) {
        var a = w / h;
        if (a > 1.15) {
          baseX = Math.min(3.6, 1.5 + a * 0.75);
          baseY = 0;
          holder.scale.setScalar(1);
        } else {
          baseX = 0;
          baseY = 2;
          holder.scale.setScalar(0.6);
        }
        holder.position.x = baseX;
      },
      update: function (t, dt, m) {
        obj.rotation.x = t * 0.25 - m.y * 0.45;
        obj.rotation.y = t * 0.35 + m.x * 0.55;
        orbit.rotation.z = t * 0.2;
        holder.position.y = baseY + Math.sin(t * 0.9) * 0.15;
        particles.rotation.y = t * 0.025;
        particles.position.x = m.x * 0.3;
      }
    };
  }

  /* ---------- Init ---------- */
  mount(document.getElementById('heroCanvas'), buildHero, { z: 9 });
  mount(document.getElementById('aboutCanvas'), buildAbout, { z: 7.5 });
  mount(document.getElementById('ctaCanvas'), buildCTA, { z: 8 });
  mount(document.getElementById('pageCanvas'), buildPage, { z: 9 });

  if (entries.length && !reduceMotion) loop();
})();