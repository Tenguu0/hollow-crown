/* Hollow Crown v3.9 — lapisan figur 3D anime (Three.js di belakang Phaser).
   Model: Broadside2037 CC0 1.0 (VRM anime, uji 8 hero: 4 utama + 4 musuh),
   dikonversi tools-v39/build-anime-assets.py — tekstur maks 512, morph
   ekspresi dibuang, ~9-10rb segitiga/figur, cel-shaded MeshToonMaterial.
   Animasi UAL di-retarget offline ke tulang humanoid VRM
   (anims-anime.glb). Quaternius v3.8 tidak dicampur di battle yang sama.
   Battle: dua tim HADAP-HADAPAN (party kiri menghadap kanan, musuh kanan
   menghadap kiri). Lobby: hero DUDUK di akademi sihir prosedural
   (rak buku, jendela melengkung, meja+buku, lampu sihir) dengan klip
   Sitting_Idle/Talking UAL. Skill: gerakan cast/attack per kelas +
   proyektil/partikel/ring; damage (onImpact) tepat saat impact visual.
   Tanpa shadow map (blob shadow), pixelRatio cap 1.5, render cap 30fps,
   material Lambert — target realme C53 (Mali-G57 MP1, 720x1600). */
(function () {
  'use strict';
  var HC3D = window.HC3D = {
    ready: false, failed: false, mode: null, units: {}, clips: {},
    onProject: null, _loading: null,
  };
  var T = null, renderer, scene, camera, clock, raf = 0;
  var arena = null, academy = null, backdropMat = null, particles = null;
  var floorMat = null, innerMat = null, crystals = null;
  var camBase = { x: 0, y: 3.4, z: 11 }, camLook = { x: 0, y: 0.9, z: 0 };
  var modelCache = {}, texCache = {}, fxList = [];

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  HC3D.ensure = function () {
    if (HC3D.ready) return Promise.resolve(true);
    if (HC3D.failed) return Promise.resolve(false);
    if (HC3D._loading) return HC3D._loading;
    HC3D._loading = Promise.all([
      window.HC3Dlib ? Promise.resolve() : loadScript('assets/lib/three-bundle.min.js'),
      window.gsap ? Promise.resolve() : loadScript('assets/lib/gsap.min.js').catch(function () {}),
    ]).then(function () { init(); return loadAssets(); })
      .then(function () { HC3D.ready = true; return true; })
      .catch(function (e) {
        console.warn('[HC3D] gagal memuat 3D, fallback 2D:', e && e.message);
        HC3D.failed = true; HC3D.hide(); return false;
      });
    return HC3D._loading;
  };

  function init() {
    T = window.HC3Dlib.THREE;
    renderer = new T.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25)); // anime ~10rb tris/figur: cap lebih ringan buat realme C53
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = T.SRGBColorSpace;
    var cv = renderer.domElement;
    cv.id = 'hc3d';
    cv.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;display:none;';
    document.body.insertBefore(cv, document.body.firstChild);
    scene = new T.Scene();
    scene.background = new T.Color(0x140a26);
    scene.fog = new T.Fog(0x140a26, 16, 34);
    camera = new T.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(camBase.x, camBase.y, camBase.z);
    camera.lookAt(camLook.x, camLook.y, camLook.z);
    clock = new T.Clock();
    scene.add(new T.HemisphereLight(0xffe9c4, 0x2c1c4d, 1.25));
    var sun = new T.DirectionalLight(0xfff2dd, 1.9);
    sun.position.set(4, 8, 6); scene.add(sun);
    var rim = new T.DirectionalLight(0x9a7bff, 0.8);
    rim.position.set(-5, 4, -6); scene.add(rim);
    buildArena();
    buildAcademy();
    window.addEventListener('resize', function () {
      if (!renderer) return;
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      layoutUnits();
    });
  }

  function backdropTex(path) {
    if (texCache[path]) return texCache[path];
    var tex = new T.Texture();
    tex.colorSpace = T.SRGBColorSpace;
    texCache[path] = tex;
    var img = new Image();
    img.onload = function () {
      var sc = Math.min(1, 1024 / img.width);
      var cv = document.createElement('canvas');
      cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      tex.image = cv; tex.needsUpdate = true;
    };
    img.src = path;
    return tex;
  }

  function buildArena() {
    arena = new T.Group(); scene.add(arena);
    backdropMat = new T.MeshBasicMaterial({ color: 0x9a8ab5, fog: false });
    var back = new T.Mesh(new T.PlaneGeometry(46, 26), backdropMat);
    back.position.set(0, 5.2, -13); arena.add(back);
    floorMat = new T.MeshLambertMaterial({ color: 0x2e1c4a });
    var floor = new T.Mesh(new T.CircleGeometry(8.2, 48), floorMat);
    floor.rotation.x = -Math.PI / 2; arena.add(floor);
    innerMat = new T.MeshLambertMaterial({ color: 0x3a2560 });
    var inner = new T.Mesh(new T.CircleGeometry(5.8, 48), innerMat);
    inner.rotation.x = -Math.PI / 2; inner.position.y = 0.01; arena.add(inner);
    [5.8, 4.4, 2.4].forEach(function (r, i) {
      var ring = new T.Mesh(new T.RingGeometry(r - 0.05, r + 0.05, 64),
        new T.MeshBasicMaterial({ color: i === 0 ? 0xd4af37 : 0x8a6fd6, transparent: true, opacity: 0.85 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02 + i * 0.004; arena.add(ring);
    });
    crystals = new T.Group(); arena.add(crystals);
    var crystalMat = new T.MeshLambertMaterial({ color: 0xf0c75e, emissive: 0x8a5f10 });
    [[-6.4, -3.4, 1.9], [6.4, -3.4, 1.9], [-7.2, -0.6, 1.2], [7.2, -0.6, 1.2],
     [-5.6, -5.2, 2.6], [5.6, -5.2, 2.6]].forEach(function (p) {
      var c = new T.Mesh(new T.ConeGeometry(0.42, p[2], 6), crystalMat);
      c.position.set(p[0], p[2] / 2, p[1]);
      c.rotation.z = (p[0] < 0 ? 1 : -1) * 0.16; crystals.add(c);
    });
    var n = 140, pos = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 1] = Math.random() * 5.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    particles = new T.Points(g, new T.PointsMaterial({
      color: 0xf0c75e, size: 0.055, transparent: true, opacity: 0.75 }));
    arena.add(particles);
  }

  /* Akademi sihir low-poly prosedural (dibuat sendiri, tanpa aset luar):
     dinding + 3 jendela melengkung bercahaya, rak buku dua sisi, meja +
     buku + lampu sihir melayang, kursi tempat hero duduk, karpet, pilar. */
  function buildAcademy() {
    academy = new T.Group(); academy.visible = false; scene.add(academy);
    var wood = new T.MeshLambertMaterial({ color: 0x5d3d24 });
    var woodDark = new T.MeshLambertMaterial({ color: 0x3f2817 });
    var stone = new T.MeshLambertMaterial({ color: 0x5d4a7d });
    var stoneDark = new T.MeshLambertMaterial({ color: 0x45355f });
    var gold = new T.MeshLambertMaterial({ color: 0xd4af37, emissive: 0x4a3405 });
    function box(w, h, d, mat, x, y, z, parent) {
      var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); (parent || academy).add(m); return m;
    }
    // lantai kayu + karpet ungu
    box(16, 0.1, 12, wood, 0, -0.05, 0.5);
    for (var i = -5; i <= 5; i++) box(0.06, 0.012, 12, woodDark, i * 1.45, 0.006, 0.5);
    var rug = new T.Mesh(new T.CircleGeometry(2.5, 40),
      new T.MeshLambertMaterial({ color: 0x3a2560 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.015, 0.2); academy.add(rug);
    var rugRing = new T.Mesh(new T.RingGeometry(2.28, 2.42, 48),
      new T.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.8 }));
    rugRing.rotation.x = -Math.PI / 2; rugRing.position.set(0, 0.025, 0.2); academy.add(rugRing);
    // dinding belakang + panel
    box(16, 8, 0.3, stoneDark, 0, 4, -3.1);
    box(16, 0.5, 0.36, stone, 0, 0.25, -3.08);
    box(16, 0.35, 0.36, gold, 0, 5.6, -3.08);
    // jendela melengkung: bidang cahaya (persegi + setengah lingkaran) + bingkai
    var winMat = new T.MeshBasicMaterial({ color: 0x8fb8e8, fog: false });
    var winMat2 = new T.MeshBasicMaterial({ color: 0xb39ddb, fog: false });
    [-2.7, 0, 2.7].forEach(function (x, wi) {
      var grp = new T.Group(); grp.position.set(x, -0.55, -2.92); academy.add(grp);
      var pane = new T.Mesh(new T.PlaneGeometry(1.7, 3.1), wi === 1 ? winMat2 : winMat);
      pane.position.y = 2.85; grp.add(pane);
      var arch = new T.Mesh(new T.CircleGeometry(0.85, 24, 0, Math.PI), wi === 1 ? winMat2 : winMat);
      arch.position.y = 4.4; grp.add(arch);
      var frame = new T.Mesh(new T.TorusGeometry(0.88, 0.07, 8, 24, Math.PI), gold);
      frame.position.y = 4.4; grp.add(frame);
      box(0.09, 3.2, 0.06, woodDark, -0.88, 2.85, 0.02, grp);
      box(0.09, 3.2, 0.06, woodDark, 0.88, 2.85, 0.02, grp);
      box(0.07, 3.9, 0.05, woodDark, 0, 3.15, 0.03, grp);
      box(1.85, 0.08, 0.05, woodDark, 0, 2.85, 0.03, grp);
      box(1.95, 0.12, 0.22, stone, 0, 1.26, 0.06, grp);
    });
    // rak buku kiri/kanan dengan buku warna-warni (InstancedMesh 1 draw call)
    var bookCols = [0x8e3b46, 0x2e5e4e, 0x35507a, 0x7a5a2e, 0x5a3d7a, 0x946b4a, 0x3d6b6b];
    var bookGeo = new T.BoxGeometry(0.09, 0.34, 0.24);
    var bookMat = new T.MeshLambertMaterial({ color: 0xffffff });
    var placements = [];
    [-4.35, 4.35].forEach(function (sx) {
      box(2.0, 4.4, 0.5, woodDark, sx, 2.2, -2.6);
      for (var s = 0; s < 5; s++) {
        var y = 0.45 + s * 0.82;
        box(1.84, 0.07, 0.44, wood, sx, y, -2.52);
        var bx = sx - 0.82;
        while (bx < sx + 0.78) {
          if (Math.random() < 0.12) { bx += 0.16; continue; }
          placements.push({ x: bx, y: y + 0.21, z: -2.52,
            c: bookCols[Math.floor(Math.random() * bookCols.length)],
            h: 0.85 + Math.random() * 0.35 });
          bx += 0.105;
        }
      }
    });
    var books = new T.InstancedMesh(bookGeo, bookMat, placements.length);
    var dummy = new T.Object3D(), col = new T.Color();
    placements.forEach(function (p, i) {
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(1, p.h, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      books.setMatrixAt(i, dummy.matrix);
      books.setColorAt(i, col.set(p.c));
    });
    academy.add(books);
    // pilar + banner
    [-3.75, 3.75].forEach(function (x) {
      var pil = new T.Mesh(new T.CylinderGeometry(0.26, 0.32, 5.6, 10), stone);
      pil.position.set(x, 2.8, -2.2); academy.add(pil);
      box(0.75, 0.22, 0.75, gold, x, 5.55, -2.2);
      box(0.75, 0.3, 0.75, stoneDark, x, 0.15, -2.2);
    });
    var banner = box(0.85, 1.7, 0.04, new T.MeshLambertMaterial({ color: 0x4a2c7a }), 0, 4.1, -2.78);
    banner.visible = false; // jendela tengah tidak ditutup banner
    // kursi hero (dudukan 0.46) — hero duduk di sini
    var chair = new T.Group(); chair.name = 'academy-chair'; academy.add(chair);
    box(0.62, 0.08, 0.58, wood, 0, 0.46, -0.02, chair);
    box(0.56, 0.05, 0.5, new T.MeshLambertMaterial({ color: 0x6b2d4a }), 0, 0.525, -0.02, chair);
    [[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.2], [0.26, 0.2]].forEach(function (p) {
      box(0.07, 0.46, 0.07, woodDark, p[0], 0.23, p[1], chair);
    });
    box(0.62, 0.82, 0.07, wood, 0, 0.92, -0.3, chair);
    box(0.46, 0.62, 0.04, new T.MeshLambertMaterial({ color: 0x6b2d4a }), 0, 0.94, -0.26, chair);
    [-0.26, 0.26].forEach(function (fx) {
      var finial = new T.Mesh(new T.SphereGeometry(0.055, 12, 10), gold);
      finial.position.set(fx, 1.38, -0.3); chair.add(finial);
    });
    // meja samping + buku terbuka + lampu sihir
    var table = new T.Group(); table.name = 'academy-table'; table.position.set(1.25, 0, 0.55); academy.add(table);
    box(1.15, 0.07, 0.7, wood, 0, 0.72, 0, table);
    [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]].forEach(function (p) {
      box(0.07, 0.72, 0.07, woodDark, p[0], 0.36, p[1], table);
    });
    var pageMat = new T.MeshLambertMaterial({ color: 0xf5e9c8 });
    var coverMat = new T.MeshLambertMaterial({ color: 0x8e3b46 });
    var bk = box(0.52, 0.035, 0.38, coverMat, -0.12, 0.775, 0, table); bk.rotation.y = 0.4;
    var pg = box(0.48, 0.02, 0.34, pageMat, -0.12, 0.8, 0, table); pg.rotation.y = 0.4;
    var bk2 = box(0.4, 0.09, 0.3, new T.MeshLambertMaterial({ color: 0x35507a }), 0.32, 0.8, -0.12, table);
    bk2.rotation.y = -0.25;
    var bk3 = box(0.36, 0.08, 0.27, new T.MeshLambertMaterial({ color: 0x2e5e4e }), 0.32, 0.885, -0.12, table);
    bk3.rotation.y = 0.15;
    // lampu sihir melayang (bola bercahaya + cincin emas, berdenyut di tick)
    academy.userData.lamps = [];
    [[-1.35, 2.35, -1.0, 0x7dd3fc], [1.45, 2.7, -1.4, 0xf0c75e], [0, 3.35, -1.8, 0xb39ddb],
     [-2.2, 1.8, 0.4, 0xf0c75e], [2.3, 2.0, 0.2, 0x7dd3fc]].forEach(function (p) {
      var lamp = new T.Group(); lamp.position.set(p[0], p[1], p[2]);
      var orb = new T.Mesh(new T.SphereGeometry(0.13, 16, 12),
        new T.MeshBasicMaterial({ color: p[3], fog: false }));
      lamp.add(orb);
      var halo = new T.Mesh(new T.SphereGeometry(0.21, 16, 12),
        new T.MeshBasicMaterial({ color: p[3], transparent: true, opacity: 0.22, fog: false }));
      lamp.add(halo);
      var ring = new T.Mesh(new T.TorusGeometry(0.2, 0.018, 8, 28), gold);
      ring.rotation.x = Math.PI / 2.4; lamp.add(ring);
      lamp.userData.baseY = p[1];
      academy.add(lamp);
      academy.userData.lamps.push(lamp);
    });
    // tumpukan buku di lantai + gulungan
    [[-1.15, 0.09, 0.75, 0x5a3d7a], [-1.12, 0.26, 0.78, 0x8e3b46], [-1.18, 0.42, 0.72, 0x35507a]]
      .forEach(function (p) {
        var b = box(0.46, 0.15, 0.34, new T.MeshLambertMaterial({ color: p[3] }), p[0], p[1], p[2]);
        b.rotation.y = (Math.random() - 0.5) * 0.5;
      });
  }

  var MODELS = ['anime-kael', 'anime-lyra', 'anime-mira', 'anime-ryn',
    'anime-enemy1', 'anime-enemy2', 'anime-enemy3', 'anime-enemy4'];

  /* Varian figur anime uji 8: 4 hero utama + 4 musuh Broadside CC0.
     Hero lain meminjam model sekelas + tint (belum komitmen 110). */
  var VARIANTS = {
    kael:    { base: 'anime-kael', weapon: 'sword', shield: true, idle: 'Sword_Idle' },
    lyra:    { base: 'anime-lyra', weapon: 'staff', idle: 'Idle_Loop' },
    mira:    { base: 'anime-mira', weapon: 'bow', idle: 'Idle_Loop' },
    ryn:     { base: 'anime-ryn', weapon: 'dagger', idle: 'Idle_Loop' },
    heroMelee:  { base: 'anime-kael', tint: 0xffe0c0, weapon: 'axe', idle: 'Sword_Idle' },
    heroMage:   { base: 'anime-lyra', tint: 0xffd0e8, weapon: 'staff', idle: 'Idle_Loop' },
    heroRanger: { base: 'anime-mira', tint: 0xfff2cc, weapon: 'bow', idle: 'Idle_Loop' },
    heroRogue:  { base: 'anime-ryn', tint: 0xa8c8b8, weapon: 'dagger', idle: 'Idle_Loop' },
    enemyMinion:  { base: 'anime-enemy2', weapon: 'blade', idle: 'Idle_Loop' },
    enemyWarrior: { base: 'anime-enemy1', weapon: 'sword', idle: 'Sword_Idle' },
    enemyMage:    { base: 'anime-enemy3', weapon: 'staff', idle: 'Idle_Loop' },
    enemyRogue:   { base: 'anime-enemy4', weapon: 'dagger', idle: 'Idle_Loop' },
  };
  var toonGradient = null;
  function celMaterial(srcMat, tint) {
    if (!toonGradient) {
      var data = new Uint8Array([90, 160, 230, 255]);
      toonGradient = new T.DataTexture(data, 4, 1, T.RedFormat);
      toonGradient.minFilter = toonGradient.magFilter = T.NearestFilter;
      toonGradient.needsUpdate = true;
    }
    var m = new T.MeshToonMaterial({
      map: srcMat.map || null,
      gradientMap: toonGradient,
      side: T.DoubleSide,
      transparent: srcMat.transparent || false,
      alphaTest: srcMat.alphaTest || 0,
    });
    if (tint) m.color = new T.Color(tint);
    return m;
  }

  function loadAssets() {
    var loader = new window.HC3Dlib.GLTFLoader();
    var jobs = MODELS.map(function (m) {
      return loader.loadAsync('assets/3d/' + m + '.glb').then(function (g) { modelCache[m] = g.scene; });
    });
    jobs.push(loader.loadAsync('assets/3d/anims-anime.glb').then(function (g) {
      g.animations.forEach(function (c) { HC3D.clips[c.name] = c; });
    }));
    return Promise.all(jobs);
  }

  /* Senjata prosedural menempel di tulang hand_r (figur Quaternius datang
     tanpa senjata). Ukuran dewasa: pedang ~0.95m, staff 1.5m, busur 1.3m. */
  function weapon(kind) {
    var grp = new T.Group();
    var steel = new T.MeshLambertMaterial({ color: 0xd8dee9 });
    var gold = new T.MeshLambertMaterial({ color: 0xd4af37, emissive: 0x4a3405 });
    var wood = new T.MeshLambertMaterial({ color: 0x6b4423 });
    function box(w, h, d, mat, x, y, z) {
      var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x || 0, y || 0, z || 0); grp.add(m); return m;
    }
    if (kind === 'sword' || kind === 'blade') {
      box(0.045, 0.85, 0.11, steel, 0, 0.58, 0);
      box(0.045, 0.22, 0.05, steel, 0, 1.1, 0);
      box(0.28, 0.05, 0.07, gold, 0, 0.14, 0);
      box(0.055, 0.2, 0.055, wood, 0, 0, 0);
      var pom = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), gold);
      pom.position.y = -0.13; grp.add(pom);
    } else if (kind === 'axe') {
      box(0.055, 0.95, 0.055, wood, 0, 0.42, 0);
      box(0.05, 0.42, 0.46, steel, 0, 0.78, 0.18);
    } else if (kind === 'staff') {
      box(0.05, 1.5, 0.05, wood, 0, 0.55, 0);
      var orb = new T.Mesh(new T.SphereGeometry(0.13, 16, 12),
        new T.MeshLambertMaterial({ color: 0x7dd3fc, emissive: 0x1c5f8a }));
      orb.position.y = 1.38; grp.add(orb);
      var ring = new T.Mesh(new T.TorusGeometry(0.18, 0.02, 8, 24), gold);
      ring.position.y = 1.38; ring.rotation.x = Math.PI / 2.6; grp.add(ring);
    } else if (kind === 'bow') {
      var arc = new T.Mesh(new T.TorusGeometry(0.62, 0.035, 8, 24, Math.PI * 1.15), wood);
      arc.rotation.z = -Math.PI * 0.07; grp.add(arc);
      box(0.014, 1.14, 0.014, steel, -0.53, 0, 0);
    } else if (kind === 'dagger') {
      box(0.04, 0.48, 0.08, steel, 0, 0.36, 0);
      box(0.2, 0.05, 0.06, gold, 0, 0.11, 0);
      box(0.05, 0.18, 0.05, wood, 0, 0, 0);
    }
    return grp;
  }
  function shield() {
    var grp = new T.Group();
    var face = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.05, 20),
      new T.MeshLambertMaterial({ color: 0x35507a }));
    face.rotation.x = Math.PI / 2; grp.add(face);
    var rim = new T.Mesh(new T.TorusGeometry(0.34, 0.03, 8, 28),
      new T.MeshLambertMaterial({ color: 0xd4af37, emissive: 0x4a3405 }));
    grp.add(rim);
    var boss = new T.Mesh(new T.SphereGeometry(0.09, 12, 10),
      new T.MeshLambertMaterial({ color: 0xd4af37, emissive: 0x4a3405 }));
    boss.position.z = 0.05; grp.add(boss);
    return grp;
  }

  function makeFigure(variantKey, tintOverride) {
    var v = VARIANTS[variantKey] || VARIANTS.kael;
    var root = window.HC3Dlib.SkeletonUtils.clone(modelCache[v.base]);
    root.traverse(function (o) {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      o.material = celMaterial(o.material, tintOverride || v.tint);
    });
    var handR = root.getObjectByName('RightHand');
    if (handR && v.weapon) {
      var w = weapon(v.weapon);
      w.name = 'hc-weapon';
      w.scale.setScalar(0.85);
      w.rotation.x = Math.PI / 2;
      handR.add(w);
    }
    if (v.shield) {
      var handL = root.getObjectByName('LeftHand');
      if (handL) {
        var sh = shield();
        sh.name = 'hc-weapon';
        sh.scale.setScalar(0.85);
        sh.position.set(0, 0.05, 0.08);
        handL.add(sh);
      }
    }
    var blob = new T.Mesh(new T.CircleGeometry(0.42, 24),
      new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03;
    var holder = new T.Group();
    holder.add(root); holder.add(blob);
    return { holder: holder, root: root, mixer: new T.AnimationMixer(root),
      actions: {}, current: null, blob: blob, variant: v };
  }

  function play(fig, clipName, opts) {
    opts = opts || {};
    var clip = HC3D.clips[clipName];
    if (!clip) return null;
    var act = fig.actions[clipName];
    if (!act) { act = fig.mixer.clipAction(clip); fig.actions[clipName] = act; }
    act.reset();
    act.setLoop(opts.loop ? T.LoopRepeat : T.LoopOnce, opts.loop ? Infinity : 1);
    act.clampWhenFinished = !!opts.clamp;
    act.timeScale = opts.speed || 1;
    if (opts.offset) act.time = opts.offset % clip.duration;
    act.fadeIn(opts.fade == null ? 0.16 : opts.fade);
    act.play();
    if (fig.current && fig.current !== act) fig.current.fadeOut(opts.fade == null ? 0.16 : opts.fade);
    fig.current = act;
    return act;
  }

  function idleOf(fig) {
    play(fig, fig.variant.idle || 'Idle_Loop', { loop: true, offset: Math.random() * 1.6 });
  }

  function clearUnits() {
    Object.keys(HC3D.units).forEach(function (uid) {
      scene.remove(HC3D.units[uid].fig.holder);
    });
    HC3D.units = {};
    fxList.forEach(function (fx) { if (fx.obj) scene.remove(fx.obj); });
    fxList = [];
  }

  /* Battle HADAP-HADAPAN: party di kiri menghadap kanan (+X, rotY=+90°),
     musuh di kanan menghadap kiri (-X, rotY=-90°). Baris diagonal z agar
     4 figur per tim terbaca di portrait maupun landscape. */
  function layoutUnits() {
    if (!HC3D.mode) return;
    var land = window.innerWidth > window.innerHeight * 1.05;
    var heroes = [], enemies = [], lobby = null;
    Object.keys(HC3D.units).forEach(function (uid) {
      var u = HC3D.units[uid];
      if (u.side === 'hero') heroes.push(u);
      else if (u.side === 'enemy') enemies.push(u);
      else lobby = u;
    });
    if (HC3D.mode === 'battle') {
      camBase = land ? { x: 0, y: 3.2, z: 11.4 } : { x: 0, y: 5.4, z: 19.5 };
      camLook = { x: 0, y: land ? 0.75 : 0.45, z: 0 };
      var place = function (list, sideSign) {
        list.forEach(function (u, i) {
          // formasi 2x2: depan dekat tengah, belakang lebih jauh;
          // slot genap = atas (z+), ganjil = bawah (z-)
          var slot = (u.slot != null ? u.slot : i);
          var front = slot < 2;
          var x = sideSign * (front ? (land ? 1.55 : 0.98) : (land ? 2.8 : 1.88));
          var z = (slot % 2 === 0 ? 1 : -1) * (land ? 0.88 : 1.02);
          u.home = new T.Vector3(x, 0, z);
          u.faceY = sideSign < 0 ? Math.PI / 2 : -Math.PI / 2;
          if (!u.busy) {
            u.fig.holder.position.copy(u.home);
            u.fig.holder.rotation.y = u.faceY;
          }
          u.fig.holder.scale.setScalar((u.scale || 1) * (front ? 1.04 : 0.96) * (land ? 1 : 1.22));
        });
      };
      place(heroes, -1);
      place(enemies, 1);
    } else if (HC3D.mode === 'lobby' && lobby) {
      camBase = land ? { x: -0.4, y: 1.8, z: 6.2 } : { x: 0, y: 1.95, z: 7.0 };
      camLook = { x: land ? -0.9 : 0, y: 1.0, z: 0 };
      lobby.home = new T.Vector3(land ? -1.35 : 0, 0, 0);
      // duduk DI DEPAN sandaran kursi, sedikit terangkat ke dudukan
      lobby.fig.holder.position.set(lobby.home.x, 0.14, 0.48);
      lobby.fig.holder.rotation.y = Math.PI - 0.38; // klip duduk menghadap -Z, putar ke kamera
      lobby.fig.holder.scale.setScalar(1);
      if (academy) {
        // portrait sempit: kompres akademi horizontal agar rak buku +
        // jendela samping masuk frame (hero tidak ikut terkompres)
        academy.scale.set(land ? 1 : 0.6, 1, 1);
        var chair = academy.getObjectByName('academy-chair');
        if (chair) chair.position.copy(lobby.home);
        var table = academy.getObjectByName('academy-table');
        if (table) table.position.set(lobby.home.x + 1.25, 0, 0.55);
      }
    }
    camera.position.set(camBase.x, camBase.y, camBase.z);
    camera.lookAt(camLook.x, camLook.y, camLook.z);
  }

  /* ---------- FX skill 3D (proyektil, burst, ring, slash, heal) ---------- */
  function fxBurst(pos, color, n, speed, up) {
    var p = new Float32Array(n * 3), vel = [];
    for (var i = 0; i < n; i++) {
      p[i * 3] = pos.x; p[i * 3 + 1] = pos.y; p[i * 3 + 2] = pos.z;
      var a = Math.random() * Math.PI * 2, e = (Math.random() - 0.3) * 1.6;
      var s = speed * (0.4 + Math.random() * 0.9);
      vel.push([Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + (up || 0), Math.sin(a) * Math.cos(e) * s]);
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    var pts = new T.Points(g, new T.PointsMaterial({ color: color, size: 0.09,
      transparent: true, opacity: 1, depthWrite: false }));
    scene.add(pts);
    fxList.push({ obj: pts, t: 0, dur: 0.55, update: function (dt) {
      var arr = g.attributes.position.array;
      for (var i = 0; i < n; i++) {
        vel[i][1] -= 3.2 * dt;
        arr[i * 3] += vel[i][0] * dt;
        arr[i * 3 + 1] += vel[i][1] * dt;
        arr[i * 3 + 2] += vel[i][2] * dt;
      }
      g.attributes.position.needsUpdate = true;
      pts.material.opacity = 1 - this.t / this.dur;
    } });
  }
  function fxRing(pos, color, maxR, dur) {
    var ring = new T.Mesh(new T.RingGeometry(0.85, 1, 40),
      new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9,
        side: T.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 0.06, pos.z);
    scene.add(ring);
    fxList.push({ obj: ring, t: 0, dur: dur || 0.6, update: function () {
      var k = this.t / this.dur;
      ring.scale.setScalar(0.3 + k * maxR);
      ring.material.opacity = 0.9 * (1 - k);
    } });
  }
  function fxRise(pos, color) {
    fxBurst(new T.Vector3(pos.x, 0.25, pos.z), color, 26, 0.55, 1.7);
    fxRing(pos, color, 0.85, 0.7);
  }
  function fxSlash(pos, color, faceY) {
    var arc = new T.Mesh(new T.TorusGeometry(0.75, 0.045, 8, 24, Math.PI * 1.1),
      new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.95, depthWrite: false }));
    arc.position.set(pos.x, 1.15, pos.z);
    arc.rotation.y = faceY + Math.PI / 2;
    arc.rotation.z = -0.7;
    scene.add(arc);
    fxList.push({ obj: arc, t: 0, dur: 0.3, update: function () {
      arc.material.opacity = 0.95 * (1 - this.t / this.dur);
      arc.scale.setScalar(1 + this.t * 1.6);
    } });
  }
  function fxProjectile(from, to, color, dur, onArrive, arrow) {
    var mesh;
    if (arrow) {
      mesh = new T.Group();
      var shaft = new T.Mesh(new T.BoxGeometry(0.025, 0.025, 0.62),
        new T.MeshLambertMaterial({ color: 0xe8e0c8 }));
      mesh.add(shaft);
      var tip = new T.Mesh(new T.ConeGeometry(0.045, 0.14, 8),
        new T.MeshLambertMaterial({ color: 0xd8dee9 }));
      tip.rotation.x = Math.PI / 2; tip.position.z = 0.38; mesh.add(tip);
    } else {
      mesh = new T.Group();
      var orb = new T.Mesh(new T.SphereGeometry(0.14, 16, 12),
        new T.MeshBasicMaterial({ color: color, fog: false }));
      mesh.add(orb);
      var halo = new T.Mesh(new T.SphereGeometry(0.23, 16, 12),
        new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.3, fog: false }));
      mesh.add(halo);
    }
    mesh.position.copy(from);
    mesh.lookAt(to);
    scene.add(mesh);
    var fx = { obj: mesh, t: 0, dur: dur, update: function () {
      var k = Math.min(1, this.t / this.dur);
      var e = k * k * (3 - 2 * k);
      mesh.position.lerpVectors(from, to, e);
      mesh.position.y += Math.sin(k * Math.PI) * 0.35;
      if (!arrow && Math.random() < 0.8) fxBurst(mesh.position.clone(), color, 2, 0.25, 0.2);
      if (k >= 1 && !this.done) { this.done = true; if (onArrive) onArrive(); }
    } };
    fxList.push(fx);
    return fx;
  }
  function updateFx(dt) {
    for (var i = fxList.length - 1; i >= 0; i--) {
      var fx = fxList[i];
      fx.t += dt;
      if (fx.update) fx.update(dt);
      if (fx.t >= fx.dur) {
        scene.remove(fx.obj);
        fxList.splice(i, 1);
      }
    }
  }

  function startLoop() {
    if (raf) return;
    clock.start();
    var sway = 0, acc = 0;
    var tick = function () {
      raf = requestAnimationFrame(tick);
      var rawDt = Math.min(clock.getDelta(), 0.1);
      acc += rawDt;
      if (acc < 1 / 30) return;
      var dt = acc; acc = 0;
      sway += dt;
      Object.keys(HC3D.units).forEach(function (uid) {
        HC3D.units[uid].fig.mixer.update(dt);
      });
      updateFx(dt);
      if (particles && arena.visible) particles.rotation.y += dt * 0.02;
      if (academy && academy.visible && academy.userData.lamps) {
        academy.userData.lamps.forEach(function (lamp, i) {
          lamp.position.y = lamp.userData.baseY + Math.sin(sway * 1.3 + i * 1.7) * 0.09;
          lamp.rotation.y += dt * 0.7;
        });
      }
      if (HC3D.mode === 'lobby') {
        camera.position.x = camBase.x + Math.sin(sway * 0.32) * 0.18;
        camera.position.y = camBase.y + Math.sin(sway * 0.45) * 0.05;
        camera.lookAt(camLook.x, camLook.y, camLook.z);
      }
      renderer.render(scene, camera);
      if (HC3D.onProject) {
        var out = {};
        Object.keys(HC3D.units).forEach(function (uid) {
          var u = HC3D.units[uid];
          var v = u.fig.holder.position.clone();
          v.y += 2.05 * (u.scale || 1);
          v.project(camera);
          out[uid] = {
            x: (v.x * 0.5 + 0.5) * window.innerWidth,
            y: (-v.y * 0.5 + 0.5) * window.innerHeight,
          };
        });
        HC3D.onProject(out);
      }
    };
    tick();
  }
  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  HC3D.showBattle = function (units) {
    if (!HC3D.ready) return false;
    clearUnits();
    HC3D.mode = 'battle';
    arena.visible = true; academy.visible = false;
    backdropMat.map = backdropTex('assets/bg/hub-bg.webp');
    backdropMat.color.set(0x8d7fae); backdropMat.needsUpdate = true;
    floorMat.color.set(0x2e1c4a); innerMat.color.set(0x3a2560); crystals.visible = true;
    units.forEach(function (u) {
      var fig = makeFigure(u.model, u.tint);
      scene.add(fig.holder);
      HC3D.units[u.uid] = { uid: u.uid, side: u.side, model: u.model, slot: u.slot, row: u.row,
        scale: u.scale || 1, fig: fig, dead: false, busy: false };
      idleOf(fig);
    });
    layoutUnits();
    renderer.domElement.style.display = 'block';
    startLoop();
    return true;
  };

  HC3D.showLobby = function (model) {
    if (!HC3D.ready) return false;
    clearUnits();
    HC3D.mode = 'lobby';
    arena.visible = false; academy.visible = true;
    var fig = makeFigure(model || 'kael');
    fig.blob.visible = false;
    // duduk santai di akademi: senjata/perisai disembunyikan
    fig.root.traverse(function (o) { if (o.name === 'hc-weapon') o.visible = false; });
    scene.add(fig.holder);
    HC3D.units.lobby = { uid: 'lobby', side: 'lobby', model: model, scale: 1,
      fig: fig, dead: false, busy: false };
    // hero DUDUK santai di kursi akademi (klip duduk UAL, bukan berdiri)
    play(fig, 'Sitting_Idle_Loop', { loop: true, offset: Math.random() });
    layoutUnits();
    renderer.domElement.style.display = 'block';
    startLoop();
    return true;
  };

  HC3D.lobbyReact = function () {
    var u = HC3D.units.lobby;
    if (!u || u.busy) return;
    u.busy = true;
    play(u.fig, 'Sitting_Talking_Loop', { loop: true, fade: 0.25 });
    setTimeout(function () {
      u.busy = false;
      if (HC3D.mode === 'lobby') play(u.fig, 'Sitting_Idle_Loop', { loop: true, fade: 0.3 });
    }, 2600);
  };

  HC3D.hide = function () {
    HC3D.mode = null;
    stopLoop();
    if (renderer) renderer.domElement.style.display = 'none';
    if (scene) clearUnits();
  };

  function tweenPos(obj, to, dur, done) {
    if (window.gsap) {
      window.gsap.to(obj.position, { x: to.x, z: to.z, duration: dur, ease: 'power2.inOut', onComplete: done });
    } else {
      obj.position.copy(to); if (done) done();
    }
  }
  function chestPos(u) {
    var p = u.fig.holder.position.clone(); p.y = 1.25 * (u.scale || 1); return p;
  }

  /* kind: melee | cast | shoot | spin(AoE) | heal | buff | hit | death |
     dodge | block | cheer. opts: {color, targets:[uid]} untuk FX skill.
     onImpact dipanggil TEPAT saat proyektil/ayunan/ring mengenai target —
     damage/heal number sinkron di situ, tidak sebelum. done selalu
     dipanggil (guard timeout) supaya giliran tidak pernah macet. */
  HC3D.act = function (uid, kind, targetUid, onImpact, done, opts) {
    opts = opts || {};
    var color = opts.color || 0xf0c75e;
    var u = HC3D.units[uid];
    var finished = false, impacted = false;
    function impact() { if (!impacted) { impacted = true; if (onImpact) onImpact(); } }
    function finish() { if (!finished) { finished = true; impact(); if (done) done(); } }
    if (!u || HC3D.mode !== 'battle') { finish(); return; }
    setTimeout(finish, 3400);
    var fig = u.fig, tgt = targetUid && HC3D.units[targetUid];
    var targetUids = opts.targets && opts.targets.length ? opts.targets
      : (targetUid ? [targetUid] : []);
    if (kind === 'hit') {
      if (!u.dead) {
        play(fig, Math.random() < 0.5 ? 'Hit_Chest' : 'Hit_Head', { speed: 1.2 });
        setTimeout(function () { if (!u.dead && HC3D.units[uid]) idleOf(fig); }, 620);
      }
      impact(); finish(); return;
    }
    if (kind === 'death') {
      u.dead = true;
      play(fig, 'Death01', { clamp: true, speed: 1 });
      // fix-1928 monster mati hilang total dimanapun: sesudah animasi
      // death, figur 3D disembunyikan penuh (revive menampilkannya lagi).
      setTimeout(function () { if (u.dead && fig.holder) fig.holder.visible = false; }, 1500);
      fxBurst(chestPos(u), 0xb39ddb, 18, 1.1, 0.6);
      impact(); finish(); return;
    }
    if (kind === 'dodge') {
      play(fig, 'Roll', { speed: 1.25 });
      setTimeout(function () { if (!u.dead && HC3D.units[uid]) idleOf(fig); }, 800);
      impact(); finish(); return;
    }
    if (kind === 'block') {
      play(fig, 'Sword_Idle', { speed: 1.6 });
      fxRing(u.fig.holder.position, 0x7dd3fc, 0.8, 0.55);
      setTimeout(function () { if (!u.dead && HC3D.units[uid]) idleOf(fig); }, 700);
      impact(); finish(); return;
    }
    if (kind === 'cheer') {
      play(fig, 'Dance_Loop', { loop: true, speed: 1 });
      fxRise(u.fig.holder.position, 0xf0c75e);
      impact(); finish(); return;
    }
    u.busy = true;
    var home = u.home.clone();
    var faceHome = u.faceY;
    function backToIdle() {
      u.busy = false;
      fig.holder.rotation.y = faceHome;
      if (!u.dead && HC3D.units[uid]) idleOf(fig);
      finish();
    }
    if (kind === 'cast' || kind === 'shoot' || kind === 'heal' || kind === 'buff') {
      if (tgt && kind !== 'buff') fig.holder.lookAt(tgt.fig.holder.position.x, 0, tgt.fig.holder.position.z);
      if (kind === 'shoot') {
        play(fig, 'Pistol_Shoot', { speed: 1.1 });
        setTimeout(function () {
          if (tgt) fxProjectile(chestPos(u), chestPos(tgt), color, 0.3, function () {
            fxBurst(chestPos(tgt), color, 16, 1.6, 0.5); impact();
          }, true);
          else impact();
        }, 260);
        setTimeout(backToIdle, 900);
      } else if (kind === 'heal' || kind === 'buff') {
        play(fig, 'Spell_Simple_Idle_Loop', { loop: true, speed: 1.15 });
        fxBurst(chestPos(u), color, 14, 0.7, 1.0);
        setTimeout(function () {
          targetUids.forEach(function (tid) {
            var tu = HC3D.units[tid];
            if (tu) fxRise(tu.fig.holder.position, color);
          });
          if (!targetUids.length) fxRise(u.fig.holder.position, color);
          impact();
        }, 520);
        setTimeout(backToIdle, 1150);
      } else { // cast: proyektil sihir elemen ke target
        play(fig, 'Spell_Simple_Shoot', { speed: 1.05 });
        setTimeout(function () {
          if (tgt) fxProjectile(chestPos(u), chestPos(tgt), color, 0.42, function () {
            fxBurst(chestPos(tgt), color, 24, 2.0, 0.7);
            fxRing(tgt.fig.holder.position, color, 0.9, 0.5);
            impact();
          }, false);
          else impact();
        }, 300);
        setTimeout(backToIdle, 1150);
      }
      return;
    }
    // melee / spin(AoE): lari ke depan target (atau tengah kerumunan),
    // ayun pedang / putaran AoE, impact saat ayunan kena, lari pulang.
    var dest = home.clone(), center = null;
    if (kind === 'spin' && targetUids.length) {
      center = new T.Vector3();
      targetUids.forEach(function (tid) {
        var tu = HC3D.units[tid];
        if (tu) center.add(tu.fig.holder.position);
      });
      center.multiplyScalar(1 / targetUids.length); center.y = 0;
      var dirC = home.clone().sub(center); dirC.y = 0; dirC.normalize();
      dest = center.clone().add(dirC.multiplyScalar(1.5)); dest.y = 0;
      fig.holder.lookAt(center.x, 0, center.z);
    } else if (tgt) {
      var tp = tgt.fig.holder.position;
      var dir = home.clone().sub(tp); dir.y = 0; dir.normalize();
      dest = tp.clone().add(dir.multiplyScalar(1.0)); dest.y = 0;
      fig.holder.lookAt(tp.x, 0, tp.z);
    }
    play(fig, 'Sprint_Loop', { loop: true, speed: 1.35 });
    tweenPos(fig.holder, dest, 0.38, function () {
      if (kind === 'spin') {
        play(fig, 'Sword_Attack', { speed: 1.15 });
        if (window.gsap) window.gsap.to(fig.holder.rotation,
          { y: fig.holder.rotation.y + Math.PI * 2, duration: 0.62, ease: 'power2.out' });
        setTimeout(function () {
          var c = center || dest;
          fxRing(c, color, 2.6, 0.75);
          targetUids.forEach(function (tid) {
            var tu = HC3D.units[tid];
            if (tu) fxBurst(chestPos(tu), color, 18, 1.8, 0.6);
          });
          impact();
        }, 430);
        setTimeout(function () {
          play(fig, 'Sprint_Loop', { loop: true, speed: 1.35 });
          fig.holder.lookAt(home.x, 0, home.z);
          tweenPos(fig.holder, home, 0.36, backToIdle);
        }, 880);
      } else {
        play(fig, Math.random() < 0.72 ? 'Sword_Attack' : 'Punch_Cross', { speed: 1.25 });
        setTimeout(function () {
          if (tgt) {
            fxSlash(chestPos(tgt), color, fig.holder.rotation.y);
            fxBurst(chestPos(tgt), color, 16, 1.7, 0.5);
          }
          impact();
        }, 520);
        setTimeout(function () {
          play(fig, 'Sprint_Loop', { loop: true, speed: 1.35 });
          fig.holder.lookAt(home.x, 0, home.z);
          tweenPos(fig.holder, home, 0.36, backToIdle);
        }, 950);
      }
    });
  };

  HC3D.setDead = function (uid) {
    var u = HC3D.units[uid];
    if (u && !u.dead) HC3D.act(uid, 'death', null, null, null);
  };
  HC3D.revive = function (uid) {
    var u = HC3D.units[uid];
    if (u) { u.dead = false; if (u.fig.holder) u.fig.holder.visible = true; idleOf(u.fig); fxRise(u.fig.holder.position, 0xf0c75e); }
  };
  HC3D.debug = function () {
    var d = { ready: HC3D.ready, failed: HC3D.failed, mode: HC3D.mode,
      units: Object.keys(HC3D.units), clips: Object.keys(HC3D.clips) };
    if (scene) {
      d.sceneChildren = scene.children.length;
      d.cam = camera.position.toArray().map(function (v) { return +v.toFixed(2); });
      d.unitPos = {}; d.unitRotY = {};
      Object.keys(HC3D.units).forEach(function (uid) {
        var h = HC3D.units[uid].fig.holder;
        d.unitPos[uid] = h.position.toArray().map(function (v) { return +v.toFixed(2); });
        d.unitRotY[uid] = +h.rotation.y.toFixed(2);
      });
      d.drawCalls = renderer.info.render.calls;
      d.tris = renderer.info.render.triangles;
      d.fx = fxList.length;
    }
    return d;
  };
})();
