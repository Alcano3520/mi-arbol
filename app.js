/* Mi Árbol v2 — árbol 3D con regalos */
(function () {
  "use strict";

  /* ====== CONFIGURACIÓN ====== */
  var CFG = {
    url: "https://syxzopyevfuwymmltbwn.supabase.co",
    key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN5eHpvcHlldmZ1d3ltbWx0YnduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzNjkwMzYsImV4cCI6MjA2Nzk0NTAzNn0.fnxkNI4Hm4GgTAR8p1gsyeI8XPbmtDl0dF9PqxiMxsM",
    donateUrl: "" // ← tu link de donaciones (PayPal.me, Ko-fi...). Vacío = botón oculto.
  };
  var OPEN = new Date("2026-12-25T00:00:00-05:00");

  var MODELS = { clasico: "Clásico", nevado: "Nevado", anillos: "Anillos", espiral: "Espiral", pino: "Pino", lowpoly: "Geométrico" };
  var COLORS = { verde: "#3f9b5f", rosa: "#f3a6bd", azul: "#6f9fe0", dorado: "#e6c25a", rojo: "#d9463b", morado: "#9b6fd6", blanco: "#f2f2f2", negro: "#2f2f35", turquesa: "#3cc4c0", plata: "#c7ccd4", menta: "#9fe3c4", coral: "#ff8a6b" };
  var DECOS = { bolas: "Bolas", luces: "Luces", estrellas: "Estrellas", dulces: "Dulces" };
  var WRAPS = { rojo: "#d9463b", azul: "#3b6fd9", dorado: "#e8b04b", verde: "#2f9e62", morado: "#8a4fd1", rosa: "#ec7fa6", plata: "#bfc5cf", negro: "#2b2b30", turquesa: "#2bb5b0", naranja: "#f08a2c" };
  var SHAPES = { caja: "Normal", alta: "Alta", cubo: "Cubo", plana: "Plana" };

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem("arbol_" + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("arbol_" + k, JSON.stringify(v)); } catch (e) {} }
  };

  function rpc(fn, body) {
    return fetch(CFG.url + "/rest/v1/rpc/" + fn, {
      method: "POST",
      headers: { apikey: CFG.key, Authorization: "Bearer " + CFG.key, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) {
        if (!r.ok) throw new Error((j && j.message) || "Error de conexión");
        if (j && j.error) throw new Error(j.error);
        return j;
      });
    }, function () { throw new Error("Sin conexión. Revisa tu internet."); });
  }

  function setDays(now) {
    var ms = OPEN - (now || new Date()), d = Math.ceil(ms / 864e5);
    $("days").textContent = ms <= 0 ? "¡Ya es Navidad!" : d > 1 ? "Faltan " + d + " días" : "¡Falta 1 día!";
  }

  /* ====== 3D ====== */
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function makeViewer(stage) {
    if (!window.THREE) { stage.insertAdjacentHTML("afterbegin", '<div class="fallback">🎄</div>'); return { set: function () {} }; }
    var T = window.THREE, renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (e) { stage.insertAdjacentHTML("afterbegin", '<div class="fallback">🎄</div>'); return { set: function () {} }; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    stage.insertBefore(renderer.domElement, stage.firstChild);

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 3.2, 10.5); camera.lookAt(0, 2.1, 0);
    scene.add(new T.HemisphereLight(0xffffff, 0x2a4a3a, 0.85));
    var sun = new T.DirectionalLight(0xfff2dd, 0.9); sun.position.set(4, 9, 6); scene.add(sun);
    var glow = new T.PointLight(0xffc977, 0, 6); glow.position.set(0, 2.2, 1.5); scene.add(glow);

    var root = new T.Group(); scene.add(root);
    var lights = [], spinners = [], snow;

    // nieve cayendo
    (function () {
      var n = 260, pos = new Float32Array(n * 3), r = rng(7);
      for (var i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * 12; pos[i * 3 + 1] = r() * 9; pos[i * 3 + 2] = (r() - 0.5) * 8; }
      var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3));
      snow = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.85 }));
      scene.add(snow);
    })();

    function mat(c, o) { o = o || {}; return new T.MeshStandardMaterial({ color: c, roughness: o.r == null ? 0.55 : o.r, metalness: o.m || 0, flatShading: !!o.flat, emissive: o.e || 0x000000, emissiveIntensity: o.ei || 1, transparent: o.op != null, opacity: o.op == null ? 1 : o.op }); }
    function shade(hex, k) { var c = new T.Color(hex); c.offsetHSL(0, 0, k); return c; }
    function mesh(g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); return o; }

    function starMesh() {
      var s = new T.Shape(), pts = 10;
      for (var i = 0; i <= pts; i++) { var a = i / pts * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.16 : 0.38; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      var g = new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
      g.center();
      return new T.Mesh(g, mat(0xf2c14e, { m: 0.6, r: 0.3, e: 0xb07a10, ei: 0.5 }));
    }

    // Construye el árbol. Devuelve { top, env(y) -> radio, y0, y1, spiral? }
    function buildBody(model, color, grp) {
      var c1 = new T.Color(color), c2 = shade(color, -0.08), i, g, m;
      if (model === "anillos") {
        for (i = 0; i < 9; i++) {
          var rb = 1.65 - i * 0.16, rt = rb - 0.12;
          g = new T.CylinderGeometry(rt, rb, 0.3, 48);
          grp.add(mesh(g, mat(i % 2 ? c1 : c2, { r: 0.45 }), 0, 0.68 + i * 0.36));
        }
        return { top: 0.68 + 9 * 0.36 + 0.05, y0: 0.6, y1: 3.6, env: function (y) { return Math.max(0.25, 1.7 - (y - 0.55) * 0.45) + 0.02; } };
      }
      if (model === "espiral") {
        grp.add(mesh(new T.ConeGeometry(1.35, 3.6, 32), mat(c2, { op: 0.35, r: 0.8 }), 0, 2.3));
        var pts = [], turns = 5.5;
        for (i = 0; i <= 240; i++) { var t = i / 240, a = t * turns * Math.PI * 2, rad = 1.7 * (1 - t) + 0.08; pts.push(new T.Vector3(Math.cos(a) * rad, 0.55 + t * 3.5, Math.sin(a) * rad)); }
        var curve = new T.CatmullRomCurve3(pts);
        grp.add(new T.Mesh(new T.TubeGeometry(curve, 300, 0.13, 10, false), mat(c1, { r: 0.35 })));
        return { top: 4.15, spiral: curve, y0: 0.6, y1: 3.9 };
      }
      if (model === "pino") {
        for (i = 0; i < 8; i++) {
          g = new T.ConeGeometry(1.35 - i * 0.14, 1.0, 9);
          m = mesh(g, mat(i % 2 ? c1 : c2, { flat: true }), 0, 0.85 + i * 0.42); m.rotation.y = i * 0.35; grp.add(m);
        }
        return { top: 0.85 + 7 * 0.42 + 0.55, y0: 0.5, y1: 3.7, env: function (y) { return Math.max(0.12, 1.38 * (4.2 - y) / 3.7); } };
      }
      if (model === "lowpoly") {
        for (i = 0; i < 3; i++) {
          g = new T.ConeGeometry(1.75 - i * 0.45, 1.7, 6);
          m = mesh(g, mat(i % 2 ? c2 : c1, { flat: true, r: 0.7 }), 0, 1.1 + i * 1.0); m.rotation.y = i * 0.5; grp.add(m);
        }
        return { top: 4.0, y0: 0.4, y1: 3.6, env: function (y) { return Math.max(0.12, 1.65 * (3.95 - y) / 3.6); } };
      }
      // clasico y nevado
      for (i = 0; i < 4; i++) {
        var r = 1.75 - i * 0.37, h = 1.55, y = 1.0 + i * 0.78;
        grp.add(mesh(new T.ConeGeometry(r, h, 40), mat(i % 2 ? c2 : c1), 0, y));
        if (model === "nevado") {
          var cap = mesh(new T.ConeGeometry(r * 0.52, h * 0.5, 40), mat(0xffffff, { r: 0.9 }), 0, y + h * 0.27);
          cap.scale.set(1.04, 1, 1.04); grp.add(cap);
          for (var k = 0; k < 10; k++) { var aa = k / 10 * Math.PI * 2 + i; grp.add(mesh(new T.SphereGeometry(0.11, 8, 6), mat(0xffffff, { r: 0.9 }), Math.cos(aa) * r * 0.97, y - h / 2 + 0.05, Math.sin(aa) * r * 0.97)); }
        }
      }
      return { top: 1.0 + 3 * 0.78 + 0.85, y0: 0.45, y1: 3.75, env: function (y) { return Math.max(0.12, 1.72 * (4.15 - y) / 3.7); } };
    }

    function ornament(deco, idx, r) {
      var cols, g, m, o;
      if (deco === "luces") {
        cols = [0xffd36b, 0xff6b6b, 0x7ad7ff, 0x9cff8a, 0xff9be6];
        var c = cols[idx % cols.length];
        m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.3 });
        o = new T.Mesh(new T.SphereGeometry(0.055, 10, 8), m); lights.push({ m: m, ph: r() * 6.28, sp: 2 + r() * 3 }); return o;
      }
      if (deco === "estrellas") {
        o = new T.Mesh(new T.OctahedronGeometry(0.1), mat(idx % 3 ? 0xf2c14e : 0xffffff, { m: 0.7, r: 0.25, e: 0x8a6110, ei: 0.4 }));
        spinners.push(o); return o;
      }
      if (deco === "dulces") {
        cols = [0xd9463b, 0xffffff, 0x2f9e62];
        var gg = new T.Group();
        gg.add(new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.22, 10), mat(cols[idx % 3], { r: 0.3 })));
        var top = new T.Mesh(new T.TorusGeometry(0.07, 0.045, 8, 16, Math.PI), mat(cols[idx % 3], { r: 0.3 })); top.position.y = 0.11; top.position.x = -0.07;
        gg.add(top); gg.rotation.z = (r() - 0.5) * 0.8; return gg;
      }
      cols = [0xd9463b, 0xe8b04b, 0x3b5b9e, 0xf7f1e3, 0x8a4fd1];
      return new T.Mesh(new T.SphereGeometry(0.11, 16, 12), mat(cols[idx % cols.length], { m: 0.5, r: 0.25 }));
    }

    function giftMesh(w, shape, r) {
      var dims = { caja: [0.5, 0.38, 0.5], alta: [0.34, 0.66, 0.34], cubo: [0.42, 0.42, 0.42], plana: [0.6, 0.2, 0.44] }[shape] || [0.5, 0.38, 0.5];
      var g = new T.Group(), col = WRAPS[w] || WRAPS.rojo, rib = (w === "dorado" || w === "plata") ? 0xd9463b : 0xf6e7b0;
      g.add(mesh(new T.BoxGeometry(dims[0], dims[1], dims[2]), mat(col, { r: 0.5 }), 0, dims[1] / 2));
      g.add(mesh(new T.BoxGeometry(dims[0] + 0.01, dims[1] + 0.01, 0.07), mat(rib, { m: 0.3 }), 0, dims[1] / 2));
      g.add(mesh(new T.BoxGeometry(0.07, dims[1] + 0.01, dims[2] + 0.01), mat(rib, { m: 0.3 }), 0, dims[1] / 2));
      for (var s = -1; s <= 1; s += 2) { var b = mesh(new T.TorusGeometry(0.07, 0.025, 6, 12), mat(rib, { m: 0.3 }), s * 0.06, dims[1] + 0.05); b.rotation.y = s * 0.6; g.add(b); }
      g.rotation.y = r() * Math.PI * 2;
      return g;
    }

    function set(model, color, deco, gifts) {
      while (root.children.length) { var ch = root.children.pop(); ch.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
      lights = []; spinners = [];
      var grp = new T.Group(); root.add(grp);
      var r = rng(42);
      grp.add(mesh(new T.CylinderGeometry(2.9, 3.0, 0.28, 64), mat(0xf4efe6, { r: 0.95 }), 0, -0.14));
      grp.add(mesh(new T.CylinderGeometry(0.22, 0.26, 0.7, 16), mat(0x5a3a22, { r: 0.9 }), 0, 0.35));
      var body = buildBody(model in MODELS ? model : "clasico", COLORS[color] || COLORS.verde, grp);
      // adornos
      var n = deco === "luces" ? 90 : 42, i;
      for (i = 0; i < n; i++) {
        var o = ornament(deco, i, r), p;
        if (body.spiral) { p = body.spiral.getPoint(Math.min(0.97, (i + 0.5) / n)); o.position.set(p.x * 1.04, p.y + 0.12, p.z * 1.04); }
        else {
          var y = body.y0 + (body.y1 - body.y0) * Math.pow(r(), 0.8), a = r() * Math.PI * 2, rad = body.env(y) * 0.98;
          o.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
        }
        grp.add(o);
      }
      var star = starMesh(); star.position.y = body.top + 0.25; grp.add(star); spinners.push(star);
      glow.intensity = deco === "luces" ? 0.9 : 0;
      // regalos
      var count = Math.min(gifts.length, 40);
      for (i = 0; i < count; i++) {
        var ring = i < 14 ? 0 : 1, k = ring ? i - 14 : i, per = ring ? 26 : 14;
        var ang = k / per * Math.PI * 2 + ring * 0.12, rr = ring ? 2.45 : 1.85;
        var gm = giftMesh(gifts[i].wrap, gifts[i].shape, r);
        gm.position.set(Math.cos(ang) * rr, 0, Math.sin(ang) * rr);
        grp.add(gm);
      }
      grp.scale.setScalar(0.001); grp.userData.grow = 0;
    }

    // interacción: arrastrar para girar
    var rotY = 0.4, vel = 0.004, drag = false, lastX = 0;
    stage.addEventListener("pointerdown", function (e) { drag = true; lastX = e.clientX; stage.style.cursor = "grabbing"; });
    window.addEventListener("pointerup", function () { drag = false; stage.style.cursor = "grab"; });
    window.addEventListener("pointermove", function (e) { if (!drag) return; var dx = e.clientX - lastX; lastX = e.clientX; vel = dx * 0.0025; rotY += dx * 0.01; });

    var visible = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);

    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight || w;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.position.z = w / h < 0.9 ? 12 : 10.5; camera.updateProjectionMatrix();
    }
    var ro = new ResizeObserver(resize); ro.observe(stage); resize();

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var clock = new T.Clock();
    (function loop() {
      requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      var dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
      if (!drag) { vel += (0.004 - vel) * 0.03; rotY += reduce ? 0 : vel; }
      root.rotation.y = rotY;
      var grp = root.children[0];
      if (grp && grp.userData.grow < 1) { grp.userData.grow = Math.min(1, grp.userData.grow + dt * 1.6); var e = 1 - Math.pow(1 - grp.userData.grow, 3); grp.scale.setScalar(Math.max(0.001, e)); }
      for (var i = 0; i < lights.length; i++) { var L = lights[i]; L.m.emissiveIntensity = 0.5 + 0.8 * (0.5 + 0.5 * Math.sin(t * L.sp + L.ph)); }
      for (i = 0; i < spinners.length; i++) spinners[i].rotation.y += dt * 1.2;
      if (!reduce) { var p = snow.geometry.attributes.position; for (i = 0; i < p.count; i++) { var y = p.getY(i) - dt * 0.6; p.setY(i, y < 0 ? 9 : y); } p.needsUpdate = true; }
      renderer.render(scene, camera);
    })();

    return { set: set };
  }

  /* ====== UI ====== */
  function swatches(el, map, cur, onPick) {
    el.innerHTML = Object.keys(map).map(function (k) { return '<button type="button" class="sw" aria-label="' + k + '" title="' + k + '" aria-pressed="' + (k === cur) + '" data-k="' + k + '" style="background:' + map[k] + '"></button>'; }).join("");
    bindPick(el, onPick);
  }
  function pills(el, map, cur, onPick) {
    el.innerHTML = Object.keys(map).map(function (k) { return '<button type="button" class="pill" aria-pressed="' + (k === cur) + '" data-k="' + k + '">' + map[k] + "</button>"; }).join("");
    bindPick(el, onPick);
  }
  function bindPick(el, onPick) {
    el.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; el.querySelectorAll("button").forEach(function (c) { c.setAttribute("aria-pressed", c === b); }); onPick(b.dataset.k); };
  }
  function show(id) { ["home", "tree", "missing"].forEach(function (s) { $(s).classList.toggle("hide", s !== id); }); }

  var DEMO = [{ wrap: "rojo", shape: "caja" }, { wrap: "dorado", shape: "alta" }, { wrap: "azul", shape: "cubo" }, { wrap: "verde", shape: "plana" }, { wrap: "rosa", shape: "caja" }];

  function home() {
    show("home"); setDays();
    var sel = { model: "clasico", color: "verde", deco: "bolas" };
    var v = makeViewer($("homeStage"));
    var redraw = function () { v.set(sel.model, sel.color, sel.deco, DEMO); };
    redraw();
    pills($("modelChips"), MODELS, sel.model, function (k) { sel.model = k; redraw(); });
    swatches($("colorChips"), COLORS, sel.color, function (k) { sel.color = k; redraw(); });
    pills($("decoChips"), DECOS, sel.deco, function (k) { sel.deco = k; redraw(); });

    $("createForm").onsubmit = function (e) {
      e.preventDefault(); var b = $("createBtn"); b.disabled = true; $("createErr").textContent = "";
      rpc("arbol_create_tree", { p_name: $("cName").value.trim(), p_color: sel.color, p_model: sel.model, p_deco: sel.deco, p_hp: $("cWeb").value })
        .then(function (r) { store.set(r.id, { code: r.code }); store.set("fresh_" + r.id, true); location.search = "?a=" + encodeURIComponent(r.id); })
        .catch(function (err) { $("createErr").textContent = err.message; b.disabled = false; });
    };
    $("loginForm").onsubmit = function (e) {
      e.preventDefault(); var b = $("loginBtn"); b.disabled = true; $("loginErr").textContent = "";
      var id = $("lId").value.trim().split(/[?=\/&#]/).filter(Boolean).pop() || "";
      id = id.toLowerCase().replace(/[^a-z0-9]/g, "");
      var code = $("lCode").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      rpc("arbol_open", { p_id: id, p_code: code })
        .then(function () { store.set(id, { code: code }); location.search = "?a=" + encodeURIComponent(id); })
        .catch(function (err) { $("loginErr").textContent = err.message; b.disabled = false; });
    };
  }

  function tree(id) {
    rpc("arbol_get_tree", { p_id: id }).then(function (t) {
      if (!t) { show("missing"); return; }
      show("tree");
      var now = new Date(t.now), open = now >= new Date(t.open_at), gifts = t.gifts || [];
      setDays(now);
      document.title = "El árbol de " + t.name;
      $("tTitle").textContent = "El árbol de " + t.name;
      var v = makeViewer($("treeStage"));
      v.set(t.model, t.color, t.deco, gifts);
      var countTxt = function (n) { return n ? n + " " + (n === 1 ? "regalo" : "regalos") + " bajo el árbol" : "Todavía no hay regalos."; };
      $("tCount").textContent = countTxt(gifts.length);
      $("tOpen").textContent = open ? "¡Ya se pueden abrir!" : "Se abren el 25 de diciembre.";

      var mine = store.get(id);
      if (mine && mine.code) {
        $("ownerBox").classList.remove("hide");
        var base = location.pathname.replace(/[^\/]*$/, ""); var url = location.origin + base + "a/" + encodeURIComponent(id);
        $("shareUrl").value = url;
        $("waBtn").href = "https://wa.me/?text=" + encodeURIComponent("Déjame un regalo en mi árbol, lo abro el 25 🎄\n" + url);
        $("copyBtn").onclick = function () {
          (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { $("copyBtn").textContent = "¡Listo!"; }, function () { $("shareUrl").select(); });
        };
        if (store.get("fresh_" + id)) { $("codeBox").classList.remove("hide"); $("codeShow").textContent = mine.code; }
        rpc("arbol_open", { p_id: id, p_code: mine.code }).then(function (o) {
          if (o.locked) return;
          $("openedCard").classList.remove("hide");
          $("msgs").innerHTML = o.gifts.length ? o.gifts.map(function (g, i) {
            return '<div class="msg" style="border-color:' + (WRAPS[g.wrap] || WRAPS.rojo) + ";animation-delay:" + (i * 0.12) + 's"><b>De: ' + esc(g.from) + "</b><p>" + esc(g.message) + "</p></div>";
          }).join("") : "<p>No llegaron regalos esta vez.</p>";
        }).catch(function () {});
        return;
      }
      if (open) return;
      var gsel = { wrap: "rojo", shape: "caja" };
      $("giftForm").classList.remove("hide");
      $("gTitle").textContent = "Déjale un regalo a " + t.name;
      swatches($("wrapChips"), WRAPS, gsel.wrap, function (k) { gsel.wrap = k; });
      pills($("shapeChips"), SHAPES, gsel.shape, function (k) { gsel.shape = k; });
      var shownAt = Date.now();
      $("giftForm").onsubmit = function (e) {
        e.preventDefault(); var b = $("giftBtn"); $("giftErr").textContent = "";
        if (Date.now() - shownAt < 2500) { $("giftErr").textContent = "Escribe tu mensaje con calma 🙂"; return; }
        b.disabled = true;
        rpc("arbol_add_gift", { p_tree: id, p_from: $("gFrom").value.trim(), p_message: $("gMsg").value.trim(), p_wrap: gsel.wrap, p_shape: gsel.shape, p_hp: $("gWeb").value })
          .then(function () {
            $("giftForm").classList.add("hide"); $("thanks").classList.remove("hide");
            gifts.push({ wrap: gsel.wrap, shape: gsel.shape }); v.set(t.model, t.color, t.deco, gifts);
            $("tCount").textContent = countTxt(gifts.length);
          })
          .catch(function (err) { $("giftErr").textContent = err.message; b.disabled = false; });
      };
    }).catch(function () { show("missing"); });
  }

  setDays();
  if (/^https:\/\//.test(CFG.donateUrl)) { var d = $("donateBtn"); d.href = CFG.donateUrl; d.style.display = "flex"; }
  var id = (new URLSearchParams(location.search).get("a") || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12);
  if (id) tree(id); else home();
})();
