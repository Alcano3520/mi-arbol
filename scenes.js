/* Escenas 3D: Navidad, Año Viejo, Cápsula del tiempo y Cumpleaños */
(function () {
  "use strict";
  var COLORS = { verde: "#3f9b5f", rosa: "#f3a6bd", azul: "#6f9fe0", dorado: "#e6c25a", rojo: "#d9463b", morado: "#9b6fd6", blanco: "#f2f2f2", negro: "#2f2f35", turquesa: "#3cc4c0", plata: "#c7ccd4", menta: "#9fe3c4", coral: "#ff8a6b" };
  var WRAPS = { rojo: "#d9463b", azul: "#3b6fd9", dorado: "#e8b04b", verde: "#2f9e62", morado: "#8a4fd1", rosa: "#ec7fa6", plata: "#bfc5cf", negro: "#2b2b30", turquesa: "#2bb5b0", naranja: "#f08a2c" };

  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function fallback(stage) { stage.insertAdjacentHTML("afterbegin", '<div class="fallback">🎁</div>'); return { set: function () {}, burn: function (cb) { if (cb) cb(); }, fireworks: function () {} }; }

  function makeViewer(stage) {
    var T = window.THREE, renderer;
    if (!T) return fallback(stage);
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return fallback(stage); }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    stage.insertBefore(renderer.domElement, stage.firstChild);

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
    var camY = 3.2, lookY = 2.1;
    scene.add(new T.HemisphereLight(0xffffff, 0x2a4a3a, 0.85));
    var sun = new T.DirectionalLight(0xfff2dd, 0.9); sun.position.set(4, 9, 6); scene.add(sun);
    var glow = new T.PointLight(0xffb347, 0, 7); glow.position.set(0, 2, 1.8); scene.add(glow);
    var root = new T.Group(); scene.add(root);
    var st = { lights: [], spin: [], flames: [], floaters: [], burnable: null, float: null, topY: 3, burnT: -1 };

    var snow = (function () {
      var n = 260, pos = new Float32Array(n * 3), r = rng(7);
      for (var i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * 12; pos[i * 3 + 1] = r() * 9; pos[i * 3 + 2] = (r() - 0.5) * 8; }
      var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3));
      var p = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.85 }));
      scene.add(p); return p;
    })();

    // fuego (partículas)
    var fire = (function () {
      var n = 500, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), life = new Float32Array(n);
      var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3));
      var p = new T.Points(g, new T.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
      p.visible = false; scene.add(p);
      return { p: p, life: life, n: n, on: 0 };
    })();

    // fuegos artificiales (premium)
    var fw = { list: [], on: false, next: 0 };
    function burst() {
      var n = 90, pos = new Float32Array(n * 3), vel = [], cols = [0xff4d6d, 0xffd166, 0x4cc9f0, 0x80ffdb, 0xf72585, 0xffffff];
      var cx = (Math.random() - 0.5) * 7, cy = 5 + Math.random() * 2.5, cz = -2 - Math.random() * 2;
      for (var i = 0; i < n; i++) { pos[i * 3] = cx; pos[i * 3 + 1] = cy; pos[i * 3 + 2] = cz; var a = Math.random() * 6.28, b = Math.acos(2 * Math.random() - 1), sp = 2 + Math.random() * 1.5; vel.push([Math.sin(b) * Math.cos(a) * sp, Math.cos(b) * sp, Math.sin(b) * Math.sin(a) * sp]); }
      var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3));
      var p = new T.Points(g, new T.PointsMaterial({ color: cols[Math.floor(Math.random() * cols.length)], size: 0.13, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false }));
      scene.add(p); fw.list.push({ p: p, v: vel, t: 0 });
    }
    function fwStep(dt, t) {
      if (fw.on && t > fw.next) { burst(); fw.next = t + 0.5 + Math.random() * 0.9; }
      for (var k = fw.list.length - 1; k >= 0; k--) {
        var f = fw.list[k], pos = f.p.geometry.attributes.position; f.t += dt;
        for (var i = 0; i < pos.count; i++) { var v = f.v[i]; v[1] -= 1.6 * dt; v[0] *= 0.985; v[1] *= 0.985; v[2] *= 0.985; pos.setXYZ(i, pos.getX(i) + v[0] * dt, pos.getY(i) + v[1] * dt, pos.getZ(i) + v[2] * dt); }
        pos.needsUpdate = true; f.p.material.opacity = Math.max(0, 1 - f.t / 2.2);
        if (f.t > 2.2) { scene.remove(f.p); f.p.geometry.dispose(); f.p.material.dispose(); fw.list.splice(k, 1); }
      }
    }
    function fireworks(on) { fw.on = on !== false; }

    function mat(c, o) { o = o || {}; return new T.MeshStandardMaterial({ color: c, roughness: o.r == null ? 0.55 : o.r, metalness: o.m || 0, flatShading: !!o.flat, emissive: o.e || 0x000000, emissiveIntensity: o.ei || 1, transparent: o.op != null, opacity: o.op == null ? 1 : o.op, side: o.ds ? T.DoubleSide : T.FrontSide }); }
    function shade(hex, k) { var c = new T.Color(hex); c.offsetHSL(0, 0, k); return c; }
    function mesh(g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); return o; }
    function canvasTex(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }

    function starMesh(sz) {
      sz = sz || 1;
      var s = new T.Shape(), pts = 10;
      for (var i = 0; i <= pts; i++) { var a = i / pts * Math.PI * 2 + Math.PI / 2, rr = (i % 2 ? 0.16 : 0.38) * sz; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      var g = new T.ExtrudeGeometry(s, { depth: 0.08 * sz, bevelEnabled: true, bevelSize: 0.03 * sz, bevelThickness: 0.03 * sz, bevelSegments: 2 }); g.center();
      return new T.Mesh(g, mat(0xf2c14e, { m: 0.6, r: 0.3, e: 0xb07a10, ei: 0.5 }));
    }
    function heartMesh(sz, color) {
      var s = new T.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.35); s.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
      var g = new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); g.center(); g.scale(sz, sz, sz);
      return new T.Mesh(g, mat(color, { r: 0.35 }));
    }
    function base(grp, color) { grp.add(mesh(new T.CylinderGeometry(2.9, 3.0, 0.28, 64), mat(color || 0xf4efe6, { r: 0.95 }), 0, -0.14)); }

    /* ---------- NAVIDAD ---------- */
    function navidad(grp, c, model, deco, r) {
      var c1 = new T.Color(c), c2 = shade(c, -0.08), i, g, m, body;
      grp.add(mesh(new T.CylinderGeometry(0.22, 0.26, 0.7, 16), mat(0x5a3a22, { r: 0.9 }), 0, 0.35));
      if (model === "cristal") {
        var glassM = new T.MeshStandardMaterial({ color: c1, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0.2, emissive: c1, emissiveIntensity: 0.25, flatShading: true });
        for (i = 0; i < 4; i++) { m = mesh(new T.ConeGeometry(1.75 - i * 0.37, 1.55, 8), glassM, 0, 1.0 + i * 0.78); m.rotation.y = i * 0.4; grp.add(m); }
        for (i = 0; i < 30; i++) { var lm = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3c4, emissiveIntensity: 1 }); st.lights.push({ m: lm, ph: r() * 6, sp: 1 + r() * 2 }); var yy0 = 0.6 + r() * 3, rr0 = Math.max(0.1, 1.5 * (4.1 - yy0) / 3.7) * r(), aa0 = r() * 6.28; grp.add(mesh(new T.SphereGeometry(0.05, 8, 6), lm, Math.cos(aa0) * rr0, yy0, Math.sin(aa0) * rr0)); }
        glow.intensity = 1;
        body = { top: 4.19, y0: 0.45, y1: 3.75, env: function (y) { return Math.max(0.12, 1.72 * (4.15 - y) / 3.7); } };
      } else if (model === "anillos") {
        for (i = 0; i < 9; i++) { var rb = 1.65 - i * 0.16; grp.add(mesh(new T.CylinderGeometry(rb - 0.12, rb, 0.3, 48), mat(i % 2 ? c1 : c2, { r: 0.45 }), 0, 0.68 + i * 0.36)); }
        body = { top: 3.97, y0: 0.6, y1: 3.6, env: function (y) { return Math.max(0.25, 1.7 - (y - 0.55) * 0.45) + 0.02; } };
      } else if (model === "espiral") {
        grp.add(mesh(new T.ConeGeometry(1.35, 3.6, 32), mat(c2, { op: 0.35, r: 0.8 }), 0, 2.3));
        var pts = [];
        for (i = 0; i <= 240; i++) { var t = i / 240, a = t * 5.5 * Math.PI * 2, rad = 1.7 * (1 - t) + 0.08; pts.push(new T.Vector3(Math.cos(a) * rad, 0.55 + t * 3.5, Math.sin(a) * rad)); }
        var curve = new T.CatmullRomCurve3(pts);
        grp.add(new T.Mesh(new T.TubeGeometry(curve, 300, 0.13, 10, false), mat(c1, { r: 0.35 })));
        body = { top: 4.15, spiral: curve, y0: 0.6, y1: 3.9 };
      } else if (model === "pino") {
        for (i = 0; i < 8; i++) { m = mesh(new T.ConeGeometry(1.35 - i * 0.14, 1.0, 9), mat(i % 2 ? c1 : c2, { flat: true }), 0, 0.85 + i * 0.42); m.rotation.y = i * 0.35; grp.add(m); }
        body = { top: 4.19, y0: 0.5, y1: 3.7, env: function (y) { return Math.max(0.12, 1.38 * (4.2 - y) / 3.7); } };
      } else if (model === "lowpoly") {
        for (i = 0; i < 3; i++) { m = mesh(new T.ConeGeometry(1.75 - i * 0.45, 1.7, 6), mat(i % 2 ? c2 : c1, { flat: true, r: 0.7 }), 0, 1.1 + i * 1.0); m.rotation.y = i * 0.5; grp.add(m); }
        body = { top: 4.0, y0: 0.4, y1: 3.6, env: function (y) { return Math.max(0.12, 1.65 * (3.95 - y) / 3.6); } };
      } else {
        for (i = 0; i < 4; i++) {
          var rr = 1.75 - i * 0.37, h = 1.55, y = 1.0 + i * 0.78;
          grp.add(mesh(new T.ConeGeometry(rr, h, 40), mat(i % 2 ? c2 : c1), 0, y));
          if (model === "nevado") {
            var cap = mesh(new T.ConeGeometry(rr * 0.52, h * 0.5, 40), mat(0xffffff, { r: 0.9 }), 0, y + h * 0.27); cap.scale.set(1.04, 1, 1.04); grp.add(cap);
            for (var k = 0; k < 10; k++) { var aa = k / 10 * Math.PI * 2 + i; grp.add(mesh(new T.SphereGeometry(0.11, 8, 6), mat(0xffffff, { r: 0.9 }), Math.cos(aa) * rr * 0.97, y - h / 2 + 0.05, Math.sin(aa) * rr * 0.97)); }
          }
        }
        body = { top: 4.19, y0: 0.45, y1: 3.75, env: function (y) { return Math.max(0.12, 1.72 * (4.15 - y) / 3.7); } };
      }
      var n = deco === "luces" ? 90 : 42;
      for (i = 0; i < n; i++) {
        var o = ornament(deco, i, r), p;
        if (body.spiral) { p = body.spiral.getPoint(Math.min(0.97, (i + 0.5) / n)); o.position.set(p.x * 1.04, p.y + 0.12, p.z * 1.04); }
        else { var yy = body.y0 + (body.y1 - body.y0) * Math.pow(r(), 0.8), an = r() * Math.PI * 2, ra = body.env(yy) * 0.98; o.position.set(Math.cos(an) * ra, yy, Math.sin(an) * ra); }
        grp.add(o);
      }
      var star = starMesh(); star.position.y = body.top + 0.25; grp.add(star); st.spin.push(star);
      if (model !== "cristal") glow.intensity = deco === "luces" ? 0.9 : 0;
    }
    function ornament(deco, idx, r) {
      var cols, o, m;
      if (deco === "luces") { cols = [0xffd36b, 0xff6b6b, 0x7ad7ff, 0x9cff8a, 0xff9be6]; var c = cols[idx % 5]; m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.3 }); st.lights.push({ m: m, ph: r() * 6.28, sp: 2 + r() * 3 }); return new T.Mesh(new T.SphereGeometry(0.055, 10, 8), m); }
      if (deco === "estrellas") { o = new T.Mesh(new T.OctahedronGeometry(0.1), mat(idx % 3 ? 0xf2c14e : 0xffffff, { m: 0.7, r: 0.25, e: 0x8a6110, ei: 0.4 })); st.spin.push(o); return o; }
      if (deco === "dulces") {
        cols = [0xd9463b, 0xffffff, 0x2f9e62]; var gg = new T.Group();
        gg.add(new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.22, 10), mat(cols[idx % 3], { r: 0.3 })));
        var tp = new T.Mesh(new T.TorusGeometry(0.07, 0.045, 8, 16, Math.PI), mat(cols[idx % 3], { r: 0.3 })); tp.position.set(-0.07, 0.11, 0); gg.add(tp); gg.rotation.z = (r() - 0.5) * 0.8; return gg;
      }
      cols = [0xd9463b, 0xe8b04b, 0x3b5b9e, 0xf7f1e3, 0x8a4fd1];
      return new T.Mesh(new T.SphereGeometry(0.11, 16, 12), mat(cols[idx % 5], { m: 0.5, r: 0.25 }));
    }

    /* ---------- AÑO VIEJO (monigote) ---------- */
    function faceTex(expr) {
      return canvasTex(256, 256, function (x, w, h) {
        x.fillStyle = "#f1c9a0"; x.fillRect(0, 0, w, h);
        x.fillStyle = "#e9a6a0"; x.beginPath(); x.arc(70, 150, 22, 0, 7); x.arc(186, 150, 22, 0, 7); x.fill();
        x.fillStyle = "#1c1c1c"; x.strokeStyle = "#1c1c1c"; x.lineWidth = 9; x.lineCap = "round";
        function eye(cx, cy) { x.beginPath(); x.arc(cx, cy, expr === "asustado" ? 18 : 12, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(cx + 4, cy - 4, 4, 0, 7); x.fill(); x.fillStyle = "#1c1c1c"; }
        if (expr === "picaro") { eye(85, 110); x.beginPath(); x.moveTo(150, 112); x.quadraticCurveTo(172, 100, 192, 112); x.stroke(); }
        else { eye(85, 110); eye(171, 110); }
        if (expr === "bravo") { x.beginPath(); x.moveTo(60, 78); x.lineTo(110, 92); x.moveTo(196, 78); x.lineTo(146, 92); x.stroke(); }
        x.beginPath();
        if (expr === "feliz") { x.arc(128, 160, 42, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
        else if (expr === "bravo") { x.arc(128, 200, 38, 1.2 * Math.PI, 1.8 * Math.PI); x.stroke(); }
        else if (expr === "asustado") { x.ellipse(128, 185, 20, 28, 0, 0, 7); x.fill(); }
        else { x.moveTo(95, 175); x.quadraticCurveTo(140, 200, 170, 160); x.stroke(); }
        // bigote
        x.fillStyle = "#3a2618"; x.beginPath(); x.ellipse(108, 148, 24, 9, 0.3, 0, 7); x.ellipse(148, 148, 24, 9, -0.3, 0, 7); x.fill();
      });
    }
    function signTex(text, year) {
      return canvasTex(512, 256, function (x, w, h) {
        x.fillStyle = "#f6e7b0"; x.fillRect(0, 0, w, h); x.strokeStyle = "#5a3a22"; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14);
        x.fillStyle = "#2b1a10"; x.textAlign = "center"; x.font = "bold 54px Georgia, serif"; x.fillText("AÑO VIEJO " + year, w / 2, 100);
        x.font = "italic 40px Georgia, serif"; x.fillText(String(text).slice(0, 22), w / 2, 180);
      });
    }
    function anioviejo(grp, c, model, deco, r, opt) {
      var shirt = mat(c, { r: 0.85 }), pants = mat(0x2f3e5c, { r: 0.9 }), straw = mat(0xd8b25a, { r: 0.95 }), i;
      var man = new T.Group(); grp.add(man); st.burnable = man;
      // silla
      var wood = mat(0x6b4a2b, { r: 0.85 });
      man.add(mesh(new T.BoxGeometry(1.4, 0.12, 1.2), wood, 0, 0.95, 0));
      [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]].forEach(function (p) { man.add(mesh(new T.BoxGeometry(0.1, 0.95, 0.1), wood, p[0], 0.47, p[1])); });
      man.add(mesh(new T.BoxGeometry(1.4, 1.3, 0.1), wood, 0, 1.65, -0.58));
      // piernas (sentado)
      for (i = -1; i <= 1; i += 2) {
        var th = mesh(new T.CylinderGeometry(0.2, 0.22, 0.9, 14), pants, i * 0.26, 1.15, 0.1); th.rotation.x = Math.PI / 2; man.add(th);
        man.add(mesh(new T.CylinderGeometry(0.18, 0.2, 0.95, 14), pants, i * 0.26, 0.6, 0.55));
        man.add(mesh(new T.BoxGeometry(0.3, 0.16, 0.45), mat(0x2a1a10), i * 0.26, 0.08, 0.65));
        man.add(mesh(new T.SphereGeometry(0.06, 6, 6), straw, i * 0.26 + 0.12, 0.2, 0.6));
      }
      // torso
      man.add(mesh(new T.CylinderGeometry(0.55, 0.5, 1.15, 20), shirt, 0, 1.75, -0.1));
      for (i = 0; i < 4; i++) man.add(mesh(new T.SphereGeometry(0.04, 8, 6), mat(0xffffff), 0, 2.15 - i * 0.24, 0.43));
      // brazos
      for (i = -1; i <= 1; i += 2) {
        var arm = mesh(new T.CylinderGeometry(0.15, 0.17, 0.95, 12), shirt, i * 0.7, 1.75, 0.05); arm.rotation.z = i * 0.35; arm.rotation.x = -0.5; man.add(arm);
        man.add(mesh(new T.SphereGeometry(0.14, 12, 10), mat(0xf1c9a0), i * 0.86, 1.33, 0.38));
        for (var k = 0; k < 4; k++) man.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.2, 4), straw, i * 0.88 + (k - 1.5) * 0.04, 1.22, 0.42));
      }
      // cabeza con careta
      var head = mesh(new T.SphereGeometry(0.5, 32, 24), mat(0xf1c9a0, { r: 0.7 }), 0, 2.75, -0.05);
      man.add(head);
      var face = mesh(new T.CircleGeometry(0.42, 32), new T.MeshStandardMaterial({ map: faceTex(deco), roughness: 0.7, transparent: true }), 0, 2.75, 0.46);
      man.add(face);
      // sombrero
      if (model === "gorra") {
        man.add(mesh(new T.SphereGeometry(0.52, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd9463b), 0, 2.98, -0.05));
        var vis = mesh(new T.CylinderGeometry(0.45, 0.45, 0.04, 24, 1, false, -Math.PI / 2, Math.PI), mat(0xd9463b), 0, 2.98, 0.2); man.add(vis);
      } else if (model === "peluca") {
        for (i = 0; i < 26; i++) { var a = r() * Math.PI * 2, b = r() * 1.2; man.add(mesh(new T.SphereGeometry(0.16, 8, 6), mat(0xffcc00, { r: 0.9 }), Math.cos(a) * 0.42 * Math.sin(b), 2.95 + Math.cos(b) * 0.3, -0.05 + Math.sin(a) * 0.42 * Math.sin(b) - 0.05)); }
      } else if (model === "charro") {
        var felt = mat(0x1d1d22, { r: 0.8 }), gold = mat(0xf2c14e, { m: 0.6, r: 0.3 });
        var brim = mesh(new T.CylinderGeometry(1.45, 1.45, 0.06, 48), felt, 0, 3.0, -0.05); man.add(brim);
        man.add(mesh(new T.TorusGeometry(1.45, 0.06, 8, 48), gold, 0, 3.03, -0.05).rotateX(Math.PI / 2));
        man.add(mesh(new T.ConeGeometry(0.5, 0.85, 32), felt, 0, 3.45, -0.05));
        man.add(mesh(new T.CylinderGeometry(0.47, 0.5, 0.12, 32), gold, 0, 3.12, -0.05));
        for (i = 0; i < 12; i++) { var ch = i / 12 * Math.PI * 2; man.add(mesh(new T.SphereGeometry(0.05, 6, 6), gold, Math.cos(ch) * 1.1, 3.05, -0.05 + Math.sin(ch) * 1.1)); }
      } else if (model === "corona") {
        var cr = mesh(new T.CylinderGeometry(0.42, 0.42, 0.3, 16, 1, true), mat(0xf2c14e, { m: 0.7, r: 0.3, ds: true }), 0, 3.25, -0.05); man.add(cr);
        for (i = 0; i < 8; i++) { var aa = i / 8 * Math.PI * 2; man.add(mesh(new T.ConeGeometry(0.08, 0.22, 6), mat(0xf2c14e, { m: 0.7, r: 0.3 }), Math.cos(aa) * 0.42, 3.5, -0.05 + Math.sin(aa) * 0.42)); }
      } else {
        man.add(mesh(new T.CylinderGeometry(0.95, 0.95, 0.05, 32), straw, 0, 3.05, -0.05));
        man.add(mesh(new T.CylinderGeometry(0.42, 0.5, 0.45, 24), straw, 0, 3.28, -0.05));
        man.add(mesh(new T.CylinderGeometry(0.51, 0.51, 0.1, 24), mat(0x2b2b30), 0, 3.12, -0.05));
      }
      // cartel
      var sign = mesh(new T.PlaneGeometry(1.5, 0.75), new T.MeshStandardMaterial({ map: signTex(opt.name || "", opt.year), roughness: 0.9, side: T.DoubleSide }), 0, 1.45, 0.62);
      sign.rotation.x = -0.25; man.add(sign);
      // pirotecnia de adorno
      for (i = 0; i < 6; i++) { var aa2 = i / 6 * Math.PI * 2 + 0.4; var cam = mesh(new T.CylinderGeometry(0.05, 0.05, 0.3, 8), mat(i % 2 ? 0xd9463b : 0x3b6fd9), Math.cos(aa2) * 1.4, 0.15, Math.sin(aa2) * 1.4); cam.rotation.z = 1.4; cam.rotation.y = aa2; man.add(cam); }
      if (opt.burned) { man.visible = false; ashes(grp, r); }
    }
    function ashes(grp, r) {
      for (var i = 0; i < 40; i++) { var a = r() * 6.28, d = r() * 0.9; grp.add(mesh(new T.DodecahedronGeometry(0.06 + r() * 0.12), mat(i % 7 ? 0x2a2a2a : 0xff5a1f, { flat: true, e: i % 7 ? 0 : 0xff3300, ei: 0.8 }), Math.cos(a) * d, 0.05, Math.sin(a) * d)); }
      var smokeN = 0; st.embers = true; return smokeN;
    }

    /* ---------- CÁPSULA DEL TIEMPO ---------- */
    function capsula(grp, c, model, deco, r) {
      var metal = mat(c, { m: 0.3, r: 0.35 }), i, o;
      var g = new T.Group(); grp.add(g);
      if (model === "cofre") {
        g.add(mesh(new T.BoxGeometry(2.2, 1.1, 1.4), mat(0x7a4b26, { r: 0.8 }), 0, 0.55));
        var lid = mesh(new T.CylinderGeometry(0.7, 0.7, 2.2, 24, 1, false, 0, Math.PI), mat(0x7a4b26, { r: 0.8 }), 0, 1.1, 0); lid.rotation.z = Math.PI / 2; lid.rotation.y = Math.PI / 2; g.add(lid);
        for (i = -1; i <= 1; i++) { var band = mesh(new T.BoxGeometry(0.12, 1.15, 1.45), metal, i * 0.8, 0.56); g.add(band); }
        g.add(mesh(new T.BoxGeometry(0.3, 0.35, 0.08), metal, 0, 0.9, 0.72));
        st.topY = 2.2;
      } else if (model === "botella") {
        var glass = new T.MeshStandardMaterial({ color: new T.Color(c).lerp(new T.Color(0xffffff), 0.5), transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 });
        var b = mesh(new T.CylinderGeometry(0.75, 0.75, 2.4, 32), glass, 0, 0.8); b.rotation.z = Math.PI / 2; g.add(b);
        var neck = mesh(new T.CylinderGeometry(0.28, 0.6, 0.6, 24), glass, 1.5, 0.8); neck.rotation.z = -Math.PI / 2; g.add(neck);
        var cork = mesh(new T.CylinderGeometry(0.26, 0.26, 0.35, 16), mat(0xb08050, { r: 0.9 }), 1.95, 0.8); cork.rotation.z = Math.PI / 2; g.add(cork);
        var paper = mesh(new T.CylinderGeometry(0.25, 0.25, 1.6, 16), mat(0xf6e7b0), 0, 0.8); paper.rotation.z = Math.PI / 2; g.add(paper);
        g.add(mesh(new T.TorusGeometry(0.26, 0.04, 8, 16), mat(0xd9463b), 0, 0.8).rotateY(Math.PI / 2));
        g.rotation.y = 0.5; st.topY = 1.8;
      } else if (model === "cohete") {
        var rk = new T.Group(), white = mat(0xf4f4f4, { m: 0.2, r: 0.35 });
        rk.add(mesh(new T.CylinderGeometry(0.6, 0.6, 2.0, 32), white));
        rk.add(mesh(new T.ConeGeometry(0.6, 1.0, 32), metal, 0, 1.5));
        rk.add(mesh(new T.CircleGeometry(0.25, 24), mat(0x9fd8ff, { e: 0x3a7aa0, ei: 0.6 }), 0, 0.4, 0.61));
        for (i = 0; i < 3; i++) { var fa = i / 3 * Math.PI * 2, fin = mesh(new T.BoxGeometry(0.08, 0.7, 0.6), metal, Math.cos(fa) * 0.7, -0.75, Math.sin(fa) * 0.7); fin.rotation.y = -fa; rk.add(fin); }
        var fm2 = new T.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff6600, emissiveIntensity: 1.6 });
        var flame = mesh(new T.ConeGeometry(0.38, 0.9, 16), fm2, 0, -1.45); flame.rotation.x = Math.PI; rk.add(flame); st.flames.push(flame); st.lights.push({ m: fm2, ph: 0, sp: 15 });
        rk.position.y = 1.9; g.add(rk); st.float = rk; st.topY = 3.5; glow.intensity = 0.8;
      } else if (model === "reloj") {
        var sand = mat(0xe8c27a, { r: 0.9 });
        var gl = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.05 });
        g.add(mesh(new T.CylinderGeometry(1.1, 1.1, 0.18, 32), metal, 0, 0.09)); g.add(mesh(new T.CylinderGeometry(1.1, 1.1, 0.18, 32), metal, 0, 3.4));
        g.add(mesh(new T.CylinderGeometry(0.85, 0.08, 1.55, 32), gl, 0, 2.5)); g.add(mesh(new T.CylinderGeometry(0.08, 0.85, 1.55, 32), gl, 0, 0.95));
        g.add(mesh(new T.ConeGeometry(0.75, 0.7, 32), sand, 0, 0.55)); g.add(mesh(new T.CylinderGeometry(0.55, 0.12, 0.6, 32), sand, 0, 2.05));
        for (i = 0; i < 3; i++) { var aa = i / 3 * Math.PI * 2; g.add(mesh(new T.CylinderGeometry(0.07, 0.07, 3.3, 10), metal, Math.cos(aa) * 1.0, 1.75, Math.sin(aa) * 1.0)); }
        st.topY = 3.8;
      } else {
        var cap = new T.Group();
        cap.add(mesh(new T.CylinderGeometry(0.8, 0.8, 2.0, 40), metal));
        cap.add(mesh(new T.SphereGeometry(0.8, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), metal, 0, 1.0));
        cap.add(mesh(new T.SphereGeometry(0.8, 40, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), metal, 0, -1.0));
        cap.add(mesh(new T.TorusGeometry(0.81, 0.06, 10, 40), mat(0x222222, { m: 0.6 })).rotateX(Math.PI / 2));
        var win = mesh(new T.CircleGeometry(0.3, 24), mat(0x9fd8ff, { e: 0x3a7aa0, ei: 0.6 }), 0, 0.5, 0.81); cap.add(win);
        cap.rotation.z = 0.35; cap.position.y = 1.9; g.add(cap); st.float = cap; st.topY = 3.5;
      }
      var n = deco === "luces" ? 60 : 36;
      for (i = 0; i < n; i++) {
        var a = r() * Math.PI * 2, rad = 1.3 + r() * 1.2, y = 0.6 + r() * 3.2;
        if (deco === "estrellas") { o = new T.Mesh(new T.OctahedronGeometry(0.09), mat(0xf2c14e, { m: 0.7, r: 0.25, e: 0x8a6110, ei: 0.5 })); st.spin.push(o); }
        else if (deco === "luces") { var col = [0xffd36b, 0x7ad7ff, 0xff9be6][i % 3], lm = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1 }); st.lights.push({ m: lm, ph: r() * 6, sp: 2 + r() * 3 }); o = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), lm); }
        else { o = new T.Mesh(new T.PlaneGeometry(0.12, 0.07), mat([0xd9463b, 0xf2c14e, 0x3b6fd9, 0x2f9e62, 0xec7fa6][i % 5], { ds: true })); o.rotation.set(r() * 6, r() * 6, 0); st.spin.push(o); }
        o.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad); o.userData.fy = y; o.userData.fp = r() * 6; st.floaters.push(o); grp.add(o);
      }
    }

    /* ---------- CUMPLEAÑOS (pastel) ---------- */
    function cumple(grp, c, model, deco, r) {
      var cream = mat(c, { r: 0.6 }), sponge = mat(shade(c, 0.12), { r: 0.7 }), i, k;
      grp.add(mesh(new T.CylinderGeometry(2.0, 2.0, 0.08, 48), mat(0xffffff, { m: 0.4, r: 0.3 }), 0, 0.04));
      var tiers = model === "p5" ? [[1.7, 0.6], [1.4, 0.55], [1.1, 0.5], [0.8, 0.45], [0.5, 0.4]] : model === "p3" ? [[1.55, 0.9], [1.1, 0.8], [0.7, 0.7]] : model === "p2" ? [[1.5, 1.0], [0.95, 0.9]] : model === "p1" ? [[1.5, 1.2]] : null;
      var y = 0.08, topR, topY;
      if (tiers) {
        tiers.forEach(function (t, idx) {
          grp.add(mesh(new T.CylinderGeometry(t[0], t[0], t[1], 48), idx % 2 ? sponge : cream, 0, y + t[1] / 2));
          grp.add(mesh(new T.TorusGeometry(t[0], 0.08, 10, 48), mat(0xffffff, { r: 0.5 }), 0, y + t[1]).rotateX(Math.PI / 2));
          for (k = 0; k < 14; k++) { var a = k / 14 * Math.PI * 2; grp.add(mesh(new T.SphereGeometry(0.1, 10, 8), mat(0xffffff, { r: 0.5 }), Math.cos(a) * t[0], y + t[1] - 0.1 - (k % 2) * 0.1, Math.sin(a) * t[0])); }
          y += t[1]; topR = t[0];
        });
        topY = y;
      } else {
        grp.add(mesh(new T.CylinderGeometry(1.1, 0.8, 1.2, 24, 1, true), mat(0xf6e7b0, { ds: true, flat: true }), 0, 0.7));
        grp.add(mesh(new T.CylinderGeometry(0.8, 0.8, 0.05, 24), mat(0x7a4b26), 0, 0.12));
        var top = mesh(new T.SphereGeometry(1.15, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), cream, 0, 1.3); top.scale.y = 0.8; grp.add(top);
        var top2 = mesh(new T.SphereGeometry(0.8, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), cream, 0, 1.85); top2.scale.y = 0.8; grp.add(top2);
        grp.add(mesh(new T.SphereGeometry(0.18, 16, 12), mat(0xd9463b, { r: 0.3 }), 0, 2.55));
        topR = 0.75; topY = 2.2;
      }
      var n = deco === "velas" ? 7 : 22;
      for (i = 0; i < n; i++) {
        var ang = i / n * Math.PI * 2, rad = deco === "velas" ? topR * 0.55 : topR * (0.3 + r() * 0.6), x = Math.cos(ang) * rad, z = Math.sin(ang) * rad;
        if (deco === "velas") {
          grp.add(mesh(new T.CylinderGeometry(0.06, 0.06, 0.5, 10), mat([0xec7fa6, 0x3b6fd9, 0xf2c14e, 0x2f9e62][i % 4]), x, topY + 0.25, z));
          var fm = new T.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff8800, emissiveIntensity: 1.5 });
          var fl = mesh(new T.ConeGeometry(0.06, 0.18, 8), fm, x, topY + 0.6, z); grp.add(fl); st.flames.push(fl); st.lights.push({ m: fm, ph: r() * 6, sp: 8 + r() * 6 });
        } else if (deco === "chispas") {
          var sp = mesh(new T.CylinderGeometry(0.025, 0.025, 0.14, 6), mat([0xd9463b, 0x3b6fd9, 0xf2c14e, 0x2f9e62, 0xffffff][i % 5]), x, topY + 0.03, z); sp.rotation.set(Math.PI / 2, 0, r() * 3); grp.add(sp);
        } else if (deco === "fresas") {
          if (i % 2) continue;
          grp.add(mesh(new T.SphereGeometry(0.16, 12, 10), mat(0xd62839, { r: 0.4 }), x, topY + 0.14, z));
          grp.add(mesh(new T.ConeGeometry(0.1, 0.08, 6), mat(0x2f9e62), x, topY + 0.3, z));
        } else {
          if (i % 2) continue;
          var h = heartMesh(0.25, 0xd9463b); h.position.set(x, topY + 0.18, z); h.rotation.y = -ang; grp.add(h);
        }
      }
      glow.intensity = deco === "velas" ? 0.8 : 0;
      st.topY = topY;
    }

    /* ---------- regalos / papelitos ---------- */
    function giftMesh(w, shape, r) {
      var dims = { caja: [0.5, 0.38, 0.5], alta: [0.34, 0.66, 0.34], cubo: [0.42, 0.42, 0.42], plana: [0.6, 0.2, 0.44] }[shape] || [0.5, 0.38, 0.5];
      var g = new T.Group(), col = WRAPS[w] || WRAPS.rojo, rib = (w === "dorado" || w === "plata") ? 0xd9463b : 0xf6e7b0;
      g.add(mesh(new T.BoxGeometry(dims[0], dims[1], dims[2]), mat(col, { r: 0.5 }), 0, dims[1] / 2));
      g.add(mesh(new T.BoxGeometry(dims[0] + 0.01, dims[1] + 0.01, 0.07), mat(rib, { m: 0.3 }), 0, dims[1] / 2));
      g.add(mesh(new T.BoxGeometry(0.07, dims[1] + 0.01, dims[2] + 0.01), mat(rib, { m: 0.3 }), 0, dims[1] / 2));
      for (var s = -1; s <= 1; s += 2) { var b = mesh(new T.TorusGeometry(0.07, 0.025, 6, 12), mat(rib, { m: 0.3 }), s * 0.06, dims[1] + 0.05); b.rotation.y = s * 0.6; g.add(b); }
      g.rotation.y = r() * Math.PI * 2; return g;
    }
    function scrollMesh(w, r) {
      var g = new T.Group();
      var p = mesh(new T.CylinderGeometry(0.09, 0.09, 0.5, 12), mat(0xf6efd9, { r: 0.9 }), 0, 0.09); p.rotation.z = Math.PI / 2; g.add(p);
      var t = mesh(new T.TorusGeometry(0.1, 0.025, 6, 14), mat(WRAPS[w] || WRAPS.rojo), 0, 0.09); t.rotation.y = Math.PI / 2; g.add(t);
      g.rotation.y = r() * Math.PI * 2; return g;
    }

    function clear() {
      while (root.children.length) { var ch = root.children.pop(); ch.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
      st = { lights: [], spin: [], flames: [], floaters: [], burnable: null, float: null, topY: 3, burnT: -1 };
    }

    function set(occ, model, color, deco, gifts, opt) {
      opt = opt || {}; clear();
      var grp = new T.Group(); root.add(grp);
      var r = rng(42), c = COLORS[color] || COLORS.verde;
      glow.intensity = 0; snow.visible = occ === "navidad" || occ === "capsula";
      base(grp, occ === "anioviejo" ? 0x8a7a66 : occ === "cumple" ? 0xf7d6e0 : 0xf4efe6);
      if (occ === "anioviejo") anioviejo(grp, c, model, deco, r, opt);
      else if (occ === "capsula") capsula(grp, c, model, deco, r);
      else if (occ === "cumple") cumple(grp, c, model, deco, r);
      else navidad(grp, c, model, deco, r);
      var count = Math.min(gifts.length, 40), paper = occ === "anioviejo" || occ === "capsula";
      for (var i = 0; i < count; i++) {
        var ring = i < 14 ? 0 : 1, k = ring ? i - 14 : i, per = ring ? 26 : 14;
        var ang = k / per * Math.PI * 2 + ring * 0.12, rr = ring ? 2.45 : (occ === "anioviejo" ? 1.6 : 2.05);
        var gm = paper ? scrollMesh(gifts[i].wrap, r) : giftMesh(gifts[i].wrap, gifts[i].shape, r);
        gm.position.set(Math.cos(ang) * rr, 0, Math.sin(ang) * rr); grp.add(gm);
      }
      grp.scale.setScalar(0.001); grp.userData.grow = 0;
    }

    // Quema del Año Viejo
    function burn(onDone) {
      if (!st.burnable) { if (onDone) onDone(); return; }
      st.burnT = 0; st.onBurn = onDone; fire.p.visible = true; fire.on = 1; glow.intensity = 2.5;
    }
    function fireStep(dt) {
      var pos = fire.p.geometry.attributes.position, col = fire.p.geometry.attributes.color;
      for (var i = 0; i < fire.n; i++) {
        fire.life[i] -= dt;
        if (fire.life[i] <= 0) {
          if (!fire.on) { pos.setXYZ(i, 0, -50, 0); continue; }
          fire.life[i] = 0.6 + Math.random() * 1.2;
          var a = Math.random() * 6.28, d = Math.random() * 0.9;
          pos.setXYZ(i, Math.cos(a) * d, 0.2 + Math.random() * 2.5, Math.sin(a) * d * 0.7);
        } else {
          pos.setY(i, pos.getY(i) + dt * (1.5 + Math.random()));
          pos.setX(i, pos.getX(i) * (1 - dt * 0.6));
          pos.setZ(i, pos.getZ(i) * (1 - dt * 0.6));
        }
        var l = Math.min(1, fire.life[i] / 1.2);
        col.setXYZ(i, 1, 0.3 + 0.6 * l, 0.05 * l);
      }
      pos.needsUpdate = true; col.needsUpdate = true;
      fire.p.rotation.y = root.rotation.y;
    }

    // girar con el dedo
    var rotY = 0.4, vel = 0.004, drag = false, lastX = 0;
    stage.addEventListener("pointerdown", function (e) { drag = true; lastX = e.clientX; stage.style.cursor = "grabbing"; });
    window.addEventListener("pointerup", function () { drag = false; stage.style.cursor = "grab"; });
    window.addEventListener("pointermove", function (e) { if (!drag) return; var dx = e.clientX - lastX; lastX = e.clientX; vel = dx * 0.0025; rotY += dx * 0.01; });
    var visible = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight || w;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.position.set(0, camY, w / h < 0.9 ? 12 : 10.5); camera.lookAt(0, lookY, 0); camera.updateProjectionMatrix();
    }
    var ro = new ResizeObserver(resize); ro.observe(stage); resize();
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var clock = new T.Clock();
    (function loop() {
      requestAnimationFrame(loop);
      if (!visible || document.hidden) { clock.getDelta(); return; }
      var dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime, i;
      if (!drag) { vel += (0.004 - vel) * 0.03; rotY += reduce ? 0 : vel; }
      root.rotation.y = rotY;
      var grp = root.children[0];
      if (grp && grp.userData.grow < 1) { grp.userData.grow = Math.min(1, grp.userData.grow + dt * 1.6); var e = 1 - Math.pow(1 - grp.userData.grow, 3); grp.scale.setScalar(Math.max(0.001, e)); }
      for (i = 0; i < st.lights.length; i++) { var L = st.lights[i]; L.m.emissiveIntensity = 0.5 + 0.9 * (0.5 + 0.5 * Math.sin(t * L.sp + L.ph)); }
      for (i = 0; i < st.spin.length; i++) st.spin[i].rotation.y += dt * 1.2;
      for (i = 0; i < st.flames.length; i++) st.flames[i].scale.y = 0.85 + 0.3 * Math.sin(t * 18 + i);
      for (i = 0; i < st.floaters.length; i++) { var f = st.floaters[i]; f.position.y = f.userData.fy + Math.sin(t * 1.2 + f.userData.fp) * 0.12; }
      if (st.float) st.float.position.y = 1.9 + Math.sin(t * 1.3) * 0.12;
      if (!reduce && snow.visible) { var p = snow.geometry.attributes.position; for (i = 0; i < p.count; i++) { var yy = p.getY(i) - dt * 0.6; p.setY(i, yy < 0 ? 9 : yy); } p.needsUpdate = true; }
      if (st.burnT >= 0 && st.burnable) {
        st.burnT += dt; var b = Math.min(1, st.burnT / 6);
        st.burnable.traverse(function (o) { if (o.material && o.material.color) { o.material.color.lerp(new T.Color(0x151515), dt * 0.8); if (o.material.emissive) { o.material.emissive.setRGB(0.6 * (1 - b), 0.15 * (1 - b), 0); } } });
        st.burnable.scale.set(1 - b * 0.35, Math.max(0.02, 1 - b), 1 - b * 0.35);
        glow.intensity = 2.5 * (1 - b) + 0.2 * Math.sin(t * 20);
        if (b >= 1) { st.burnable.visible = false; fire.on = 0; ashes(root.children[0], rng(3)); st.burnT = -1; glow.intensity = 0.3; if (st.onBurn) st.onBurn(); }
      }
      if (fire.p.visible) fireStep(dt);
      if (fw.on || fw.list.length) fwStep(dt, t);
      renderer.render(scene, camera);
    })();

    // foto del escenario (PNG)
    function snapshot() { renderer.render(scene, camera); return renderer.domElement.toDataURL("image/png"); }
    return { set: set, burn: burn, snapshot: snapshot, fireworks: fireworks };
  }

  window.Escenas = { makeViewer: makeViewer, COLORS: COLORS, WRAPS: WRAPS };
})();
