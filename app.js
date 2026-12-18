/* Mi Árbol v3 — ocasiones: Navidad, Año Viejo, Cápsula del tiempo, Cumpleaños */
(function () {
  "use strict";

  /* ====== CONFIGURACIÓN ====== */
  var CFG = {
    url: "https://syxzopyevfuwymmltbwn.supabase.co",
    key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN5eHpvcHlldmZ1d3ltbWx0YnduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIzNjkwMzYsImV4cCI6MjA2Nzk0NTAzNn0.fnxkNI4Hm4GgTAR8p1gsyeI8XPbmtDl0dF9PqxiMxsM",
    // Donaciones: llena los que tengas. Vacío = no se muestra.
    donar: {
      kofi: "",    // ej: "https://ko-fi.com/tuusuario"
      paypal: "",  // ej: "https://paypal.me/tuusuario"
      deuna: ""    // ej: "0991234567 (Daniel P.)" → se muestra como texto para transferir por Deuna
    },
    // Premium: link de cobro (PayPal.me). Vacío = no se ofrece.
    premium: { link: "", price: "1.49" },  // ej: link: "https://paypal.me/tuusuario"
    // Publicidad (Google AdSense, requiere dominio propio). Vacío = sin anuncios.
    ads: { client: "", slot: "" }          // ej: client: "ca-pub-1234567890123456", slot: "1234567890"
  };
  var TZ = "America/Guayaquil";

  var E = window.Escenas || { COLORS: {}, WRAPS: {}, makeViewer: function () { return { set: function () {}, burn: function (cb) { if (cb) cb(); } }; } };
  var COLORS = E.COLORS, WRAPS = E.WRAPS;
  var SHAPES = { caja: "Normal", alta: "Alta", cubo: "Cubo", plana: "Plana" };

  var OCC = {
    navidad: {
      emoji: "🎄", name: "Navidad", title: "El árbol de {n}", thing: "árbol",
      hero: "Tu árbol de Navidad, lleno de mensajes.",
      models: { clasico: "Clásico", nevado: "Nevado", anillos: "Anillos", espiral: "Espiral", pino: "Pino", lowpoly: "Geométrico" },
      decos: { bolas: "Bolas", luces: "Luces", estrellas: "Estrellas", dulces: "Dulces" },
      lbl: ["Modelo", "Color", "Adornos"], def: ["clasico", "verde", "bolas"], prem: { cristal: "✨ Cristal" },
      one: "regalo", many: "regalos", done: "¡Regalo dejado! 🎉", empty: "Todavía no hay regalos.", where: "bajo el árbol",
      leave: "Déjale un regalo a {n}", btn: "Dejar mi regalo", ph: "Escribe algo bonito…", shapes: true,
      opens: "Se abren el 25 de diciembre.", share: "Déjame un regalo en mi árbol, lo abro el 25 🎄",
      pitch: "Comparte tu link. Tus amigos dejan regalos. Se abren el 25."
    },
    anioviejo: {
      emoji: "🔥", name: "Año Viejo", title: "El Año Viejo de {n}", thing: "Año Viejo",
      hero: "Arma tu propio Año Viejo.",
      models: { sombrero: "Sombrero", gorra: "Gorra", peluca: "Peluca", corona: "Corona" },
      decos: { feliz: "Feliz", picaro: "Pícaro", bravo: "Bravo", asustado: "Asustado" },
      lbl: ["Sombrero", "Camisa", "Cara"], def: ["sombrero", "rojo", "picaro"], prem: { charro: "✨ Charro" },
      one: "papelito", many: "papelitos", done: "¡Papelito echado! 🔥", empty: "Todavía nadie ha echado papelitos.", where: "para quemar",
      leave: "Échale un papelito al Año Viejo de {n}", btn: "Echar mi papelito", ph: "Lo que quieres quemar este año, un deseo, o una línea para el testamento del Año Viejo…",
      opens: "Se quema a las 12 de la noche del 31.", share: "Arma conmigo mi Año Viejo 🔥 Escribe lo que quieres quemar, se quema a la medianoche:",
      pitch: "Arma tu monigote. Tus amigos escriben lo que quieren quemar. A la medianoche, ¡se quema!"
    },
    capsula: {
      emoji: "⏳", name: "Cápsula del tiempo", title: "La cápsula del tiempo de {n}", thing: "cápsula",
      hero: "Tu cápsula del tiempo para el próximo año.",
      models: { capsula: "Cápsula", cofre: "Cofre", botella: "Botella", reloj: "Reloj de arena" },
      decos: { estrellas: "Estrellas", confeti: "Confeti", luces: "Luces" },
      lbl: ["Forma", "Color", "Efecto"], def: ["capsula", "plata", "estrellas"], prem: { cohete: "✨ Cohete" },
      one: "mensaje", many: "mensajes", done: "¡Mensaje guardado! ⏳", empty: "Todavía no hay mensajes guardados.", where: "guardados",
      leave: "Guárdale un mensaje a {n} para el futuro", btn: "Guardar mi mensaje", ph: "Un mensaje para leer en el próximo Año Nuevo: un deseo, un recuerdo, una predicción…",
      opens: "Se abre en Año Nuevo {y}.", share: "Déjame un mensaje en mi cápsula del tiempo ⏳ La abro en Año Nuevo {y}:",
      pitch: "Tus amigos te dejan mensajes y no los podrás leer hasta el Año Nuevo siguiente."
    },
    cumple: {
      emoji: "🎂", name: "Cumpleaños", title: "El cumpleaños de {n}", thing: "pastel de cumple",
      hero: "Tu cumpleaños, lleno de mensajes.",
      models: { p1: "1 piso", p2: "2 pisos", p3: "3 pisos", cupcake: "Cupcake" },
      decos: { velas: "Velas", chispas: "Chispas", fresas: "Fresas", corazones: "Corazones" },
      lbl: ["Pastel", "Crema", "Decoración"], def: ["p2", "rosa", "velas"], prem: { p5: "✨ 5 pisos" },
      one: "regalo", many: "regalos", done: "¡Regalo dejado! 🎂", empty: "Todavía no hay regalos.", where: "junto al pastel",
      leave: "Déjale un regalo a {n} por su cumple", btn: "Dejar mi regalo", ph: "Tu saludo de cumpleaños…", shapes: true, date: true,
      opens: "Se abren el {d}.", share: "Déjame un regalo por mi cumple 🎂 Los abro el {d}:",
      pitch: "Elige la fecha de tu cumple. Tus amigos dejan regalos y se abren ese día."
    }
  };

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fill = function (s, o) { return s.replace(/\{(\w)\}/g, function (_, k) { return o[k] != null ? o[k] : ""; }); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem("arbol_" + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("arbol_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  var fmtDate = function (d) { return new Intl.DateTimeFormat("es-EC", { day: "numeric", month: "long", timeZone: TZ }).format(d); };
  var yearOf = function (d) { return new Intl.DateTimeFormat("en", { year: "numeric", timeZone: TZ }).format(d); };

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

  function countdown(target, now) {
    var ms = target - now, d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5);
    if (ms <= 0) return "¡Ya llegó!";
    if (d >= 2) return "Faltan " + d + " días";
    if (h >= 1) return "Faltan " + h + " h";
    return "Falta menos de 1 h";
  }

  function bindPick(el, onPick) {
    el.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; el.querySelectorAll("button").forEach(function (c) { c.setAttribute("aria-pressed", c === b); }); onPick(b.dataset.k); };
  }
  function swatches(el, map, cur, onPick) {
    el.innerHTML = Object.keys(map).map(function (k) { return '<button type="button" class="sw" aria-label="' + k + '" title="' + k + '" aria-pressed="' + (k === cur) + '" data-k="' + k + '" style="background:' + map[k] + '"></button>'; }).join("");
    bindPick(el, onPick);
  }
  function pills(el, map, cur, onPick) {
    el.innerHTML = Object.keys(map).map(function (k) { return '<button type="button" class="pill" aria-pressed="' + (k === cur) + '" data-k="' + k + '">' + map[k] + "</button>"; }).join("");
    bindPick(el, onPick);
  }
  function show(id) { ["home", "tree", "missing"].forEach(function (s) { $(s).classList.toggle("hide", s !== id); }); }

  function donateBlock(el, text) {
    var d = CFG.donar, parts = [];
    if (/^https:\/\//.test(d.kofi)) parts.push('<a class="btn don" href="' + esc(d.kofi) + '" target="_blank" rel="noopener noreferrer">☕ Invítame un café (Ko-fi)</a>');
    if (/^https:\/\//.test(d.paypal)) parts.push('<a class="btn don alt2" href="' + esc(d.paypal) + '" target="_blank" rel="noopener noreferrer">💙 Apoyar con PayPal</a>');
    if (d.deuna) parts.push('<p class="note">📱 Deuna o transferencia: <b>' + esc(d.deuna) + "</b></p>");
    if (!parts.length) { el.classList.add("hide"); return; }
    el.innerHTML = "<h2>¿Te gustó? 💛</h2><p>" + esc(text) + "</p>" + parts.join("");
    el.classList.remove("hide");
  }

  /* ====== DESCARGAS (imágenes para el estado de WhatsApp) ====== */
  function loadImg(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function wrapLines(x, text, maxW) {
    var out = [];
    String(text).split(/\n/).forEach(function (par) {
      var line = "";
      par.split(/\s+/).forEach(function (w) {
        var test = line ? line + " " + w : w;
        if (x.measureText(test).width > maxW && line) { out.push(line); line = w; }
        else line = test;
        while (x.measureText(line).width > maxW) { var k = line.length - 1; while (k > 1 && x.measureText(line.slice(0, k)).width > maxW) k--; out.push(line.slice(0, k)); line = line.slice(k); }
      });
      out.push(line);
    });
    return out;
  }
  function bg(x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#16503f"); g.addColorStop(1, "#0a2a20"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  function saveCanvas(c, name) {
    c.toBlob(function (blob) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }, "image/png");
  }
  var SERIF = '"Instrument Serif", Georgia, serif', SANS = "Inter, system-ui, sans-serif";
  function downloadScene(v, title, line1, line2, file) {
    var shot; try { shot = v.snapshot && v.snapshot(); } catch (e) { shot = null; }
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return ready.then(function () { return shot ? loadImg(shot) : null; }).then(function (img) {
      var W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
      bg(x, W, H); x.fillStyle = "#f4efe6"; x.textAlign = "center";
      x.font = "92px " + SERIF; wrapLines(x, title, W - 140).slice(0, 3).forEach(function (l, i) { x.fillText(l, W / 2, 230 + i * 100); });
      if (img) { var s = Math.min((W - 40) / img.width, 1100 / img.height), iw = img.width * s, ih = img.height * s; x.drawImage(img, (W - iw) / 2, 470, iw, ih); }
      x.font = "64px " + SERIF; x.fillText(line1, W / 2, 1660);
      x.font = "italic 48px " + SERIF; x.globalAlpha = 0.9; x.fillText(line2, W / 2, 1735); x.globalAlpha = 1;
      x.font = "600 34px " + SANS; x.fillStyle = "#e8b04b"; x.fillText(location.host + location.pathname.replace(/[^\/]*$/, ""), W / 2, 1850);
      saveCanvas(c, file);
    });
  }
  function downloadMsgs(title, msgs, file) {
    var W = 1080, pad = 70, cardW = W - pad * 2, c = document.createElement("canvas"), x = c.getContext("2d");
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    return ready.then(function () {
      x.font = "40px " + SANS;
      var blocks = msgs.map(function (m) { return { from: m.from, color: WRAPS[m.wrap] || WRAPS.rojo, lines: wrapLines(x, m.message, cardW - 90) }; });
      var H = 330 + blocks.reduce(function (a, b) { return a + 130 + b.lines.length * 54 + 30; }, 0) + 140;
      H = Math.min(H, 16000); c.width = W; c.height = H; x = c.getContext("2d");
      bg(x, W, H); x.fillStyle = "#f4efe6"; x.textAlign = "center"; x.font = "84px " + SERIF;
      wrapLines(x, title, W - 140).slice(0, 2).forEach(function (l, i) { x.fillText(l, W / 2, 150 + i * 92); });
      var y = 330; x.textAlign = "left";
      blocks.forEach(function (b) {
        var h = 110 + b.lines.length * 54;
        if (y + h > H - 140) return;
        x.fillStyle = "#ffffff"; x.beginPath(); if (x.roundRect) x.roundRect(pad, y, cardW, h, 28); else x.rect(pad, y, cardW, h); x.fill();
        x.fillStyle = b.color; x.fillRect(pad, y + 18, 12, h - 36);
        x.fillStyle = "#13221c"; x.font = "700 38px " + SANS; x.fillText("De: " + b.from, pad + 45, y + 62);
        x.font = "40px " + SANS; b.lines.forEach(function (l, i) { x.fillText(l, pad + 45, y + 118 + i * 54); });
        y += h + 30;
      });
      x.textAlign = "center"; x.font = "600 34px " + SANS; x.fillStyle = "#e8b04b";
      x.fillText(location.host + location.pathname.replace(/[^\/]*$/, ""), W / 2, H - 60);
      saveCanvas(c, file);
    });
  }

  /* ====== PUBLICIDAD ====== */
  var adsLoaded = false;
  function adSlot(el) {
    var a = CFG.ads;
    if (!el || !/^ca-pub-\d{10,20}$/.test(a.client) || !/^\d{5,20}$/.test(a.slot)) return;
    if (!adsLoaded) { var sc = document.createElement("script"); sc.async = true; sc.crossOrigin = "anonymous"; sc.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + a.client; document.head.appendChild(sc); adsLoaded = true; }
    el.innerHTML = '<p class="adlbl">Publicidad</p><ins class="adsbygoogle" style="display:block" data-ad-client="' + a.client + '" data-ad-slot="' + a.slot + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    el.classList.remove("hide");
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
  }

  var DEMO = [{ wrap: "rojo", shape: "caja" }, { wrap: "dorado", shape: "alta" }, { wrap: "azul", shape: "cubo" }, { wrap: "verde", shape: "plana" }, { wrap: "rosa", shape: "caja" }];

  /* ====== INICIO ====== */
  function home() {
    show("home");
    var v = E.makeViewer($("homeStage"));
    var q = new URLSearchParams(location.search).get("o");
    var occ = OCC[q] ? q : "navidad", sel;

    function redraw() { v.set(occ, sel.model, sel.color, sel.deco, DEMO, { name: $("cName").value.trim() || "Tu nombre", year: yearOf(new Date()) }); }
    function setOcc(k) {
      occ = k; var O = OCC[k];
      sel = { model: O.def[0], color: O.def[1], deco: O.def[2] };
      $("homeTitle").textContent = O.hero;
      $("homePitch").textContent = O.pitch;
      $("createTitle").textContent = "Crea tu " + O.thing;
      $("createBtn").textContent = "Crear mi " + O.thing;
      $("lblModel").textContent = O.lbl[0]; $("lblColor").textContent = O.lbl[1]; $("lblDeco").textContent = O.lbl[2];
      $("dateRow").classList.toggle("hide", !O.date);
      $("cDate").required = !!O.date;
      pills($("modelChips"), O.models, sel.model, function (x) { sel.model = x; redraw(); });
      swatches($("colorChips"), COLORS, sel.color, function (x) { sel.color = x; redraw(); });
      pills($("decoChips"), O.decos, sel.deco, function (x) { sel.deco = x; redraw(); });
      $("days").textContent = O.emoji + " " + O.name;
      redraw();
    }

    var occBtns = {}; Object.keys(OCC).forEach(function (k) { occBtns[k] = OCC[k].emoji + " " + OCC[k].name; });
    pills($("occChips"), occBtns, occ, setOcc);
    var nameTimer; $("cName").addEventListener("input", function () { if (occ !== "anioviejo") return; clearTimeout(nameTimer); nameTimer = setTimeout(redraw, 500); });

    var iso = function (d) { return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }, now = Date.now();
    $("cDate").min = iso(new Date(now + 864e5)); $("cDate").max = iso(new Date(now + 365 * 864e5));
    setOcc(occ);

    $("createForm").onsubmit = function (e) {
      e.preventDefault(); var b = $("createBtn"); $("createErr").textContent = "";
      if (OCC[occ].date && !$("cDate").value) { $("createErr").textContent = "Elige la fecha de tu cumpleaños"; return; }
      b.disabled = true;
      rpc("arbol_create_tree", { p_name: $("cName").value.trim(), p_occasion: occ, p_color: sel.color, p_model: sel.model, p_deco: sel.deco, p_date: OCC[occ].date ? $("cDate").value : null, p_hp: $("cWeb").value })
        .then(function (r) { store.set(r.id, { code: r.code }); store.set("fresh_" + r.id, true); location.search = "?a=" + encodeURIComponent(r.id); })
        .catch(function (err) { $("createErr").textContent = err.message; b.disabled = false; });
    };
    $("loginForm").onsubmit = function (e) {
      e.preventDefault(); var b = $("loginBtn"); b.disabled = true; $("loginErr").textContent = "";
      var id = ($("lId").value.trim().split(/[?=\/&#]/).filter(Boolean).pop() || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      var code = $("lCode").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      rpc("arbol_open", { p_id: id, p_code: code })
        .then(function () { store.set(id, { code: code }); location.search = "?a=" + encodeURIComponent(id); })
        .catch(function (err) { $("loginErr").textContent = err.message; b.disabled = false; });
    };
    donateBlock($("donateHome"), "Esta página es gratis y la hice en Guayaquil. Si te gustó, puedes apoyarme para mantenerla.");
    adSlot($("adHome"));
  }

  /* ====== ÁRBOL / CAJITA ====== */
  function tree(id) {
    rpc("arbol_get_tree", { p_id: id }).then(function (t) {
      if (!t) { show("missing"); return; }
      show("tree");
      var O = OCC[t.occasion] || OCC.navidad, now = new Date(t.now), openAt = new Date(t.open_at), open = now >= openAt, gifts = t.gifts || [];
      var ctx = { n: t.name, y: yearOf(openAt), d: fmtDate(openAt) };
      var mine = store.get(id), isOwner = !!(mine && mine.code);
      $("days").textContent = O.emoji + " " + countdown(openAt, now);
      document.title = fill(O.title, ctx);
      $("tTitle").textContent = fill(O.title, ctx);
      $("premBadge").classList.toggle("hide", !t.premium);
      var v = E.makeViewer($("treeStage"));
      var opts = { name: t.name, year: yearOf(new Date(openAt.getTime() - 864e5)), burned: t.occasion === "anioviejo" && open && !isOwner };
      v.set(t.occasion, t.model, t.color, t.deco, gifts, opts);
      if (t.premium && open && (t.occasion !== "anioviejo" || !isOwner)) v.fireworks(true);
      var countTxt = function (n) { return n ? n + " " + (n === 1 ? O.one : O.many) + " " + O.where : O.empty; };
      $("tCount").textContent = countTxt(gifts.length);
      var slug = String(t.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "mi";
      $("dlBtn").classList.remove("hide");
      $("dlBtn").onclick = function () {
        var b = $("dlBtn"); b.disabled = true;
        downloadScene(v, fill(O.title, ctx), $("tCount").textContent, $("tOpen").textContent, t.occasion + "-" + slug + ".png")
          .then(function () { b.disabled = false; }, function () { b.disabled = false; });
      };
      $("tOpen").textContent = open ? (t.occasion === "anioviejo" ? "¡Llegó la medianoche! 🔥 Feliz Año Nuevo." : "¡Ya se pueden abrir!") : fill(O.opens, ctx);

      if (isOwner) {
        $("ownerBox").classList.remove("hide");
        var base = location.pathname.replace(/[^\/]*$/, ""), url = location.origin + base + "a/" + encodeURIComponent(id);
        $("shareUrl").value = url;
        $("waBtn").href = "https://wa.me/?text=" + encodeURIComponent(fill(O.share, ctx) + "\n" + url);
        $("copyBtn").onclick = function () {
          (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { $("copyBtn").textContent = "¡Listo!"; }, function () { $("shareUrl").select(); });
        };
        if (store.get("fresh_" + id)) { $("codeBox").classList.remove("hide"); $("codeShow").textContent = mine.code; }
        // editar estilo
        var es = { model: t.model, color: t.color, deco: t.deco }, models = {};
        Object.keys(O.models).forEach(function (k) { models[k] = O.models[k]; });
        Object.keys(O.prem || {}).forEach(function (k) { models[k] = O.prem[k] + (t.premium ? "" : " 🔒"); });
        $("styleCard").classList.remove("hide");
        $("sLblModel").textContent = O.lbl[0]; $("sLblColor").textContent = O.lbl[1]; $("sLblDeco").textContent = O.lbl[2];
        var preview = function () { v.set(t.occasion, es.model, es.color, es.deco, gifts, opts); };
        pills($("sModel"), models, es.model, function (k) {
          if (O.prem && O.prem[k] && !t.premium) { $("styleErr").textContent = "Ese modelo es Premium ✨ Mira abajo cómo activarlo."; return; }
          $("styleErr").textContent = ""; es.model = k; preview();
        });
        swatches($("sColor"), COLORS, es.color, function (k) { es.color = k; preview(); });
        pills($("sDeco"), O.decos, es.deco, function (k) { es.deco = k; preview(); });
        $("styleSave").onclick = function () {
          var b = $("styleSave"); b.disabled = true; $("styleErr").textContent = "";
          rpc("arbol_update_style", { p_id: id, p_code: mine.code, p_color: es.color, p_model: es.model, p_deco: es.deco })
            .then(function () { b.textContent = "¡Guardado! ✅"; setTimeout(function () { b.textContent = "Guardar cambios"; b.disabled = false; }, 1500); t.model = es.model; t.color = es.color; t.deco = es.deco; })
            .catch(function (err) { $("styleErr").textContent = err.message; b.disabled = false; });
        };
        // premium
        if (!t.premium && /^https:\/\//.test(CFG.premium.link)) {
          $("premCard").classList.remove("hide");
          $("premPrice").textContent = "$" + CFG.premium.price;
          $("premModel").textContent = Object.keys(O.prem || {}).map(function (k) { return O.prem[k].replace("✨ ", ""); }).join(", ") || "exclusivo";
          $("premCode").textContent = id;
          $("premBtn").href = CFG.premium.link.replace(/\/$/, "") + "/" + CFG.premium.price + "USD";
        }
        rpc("arbol_open", { p_id: id, p_code: mine.code }).then(function (o) {
          if (o.locked) return;
          var showMsgs = function () {
            $("openedCard").classList.remove("hide");
            $("openedTitle").textContent = t.occasion === "anioviejo" ? "Lo que se quemó 🔥" : t.occasion === "capsula" ? "Tus mensajes del pasado ⏳" : "Tus regalos 🎁";
            $("msgs").innerHTML = o.gifts.length ? o.gifts.map(function (g, i) {
              return '<div class="msg" style="border-color:' + (WRAPS[g.wrap] || WRAPS.rojo) + ";animation-delay:" + (i * 0.12) + 's"><b>De: ' + esc(g.from) + "</b><p>" + esc(g.message) + "</p></div>";
            }).join("") : "<p>No llegaron mensajes esta vez.</p>";
            if (o.gifts.length) {
              $("dlMsgs").classList.remove("hide");
              $("dlMsgs").onclick = function () { downloadMsgs($("openedTitle").textContent.replace(/[^\p{L}\p{N}\s]/gu, "").trim() + " · " + t.name, o.gifts, "mensajes-" + slug + ".png"); };
            }
            donateBlock($("donateOwner"), "¿Te gustaron tus mensajes? Puedes apoyar para que esta página siga gratis.");
          };
          if (t.occasion === "anioviejo") {
            $("burnBtn").classList.remove("hide");
            $("burnBtn").onclick = function () { $("burnBtn").disabled = true; $("burnBtn").textContent = "🔥 Quemando…"; v.burn(function () { $("burnBtn").classList.add("hide"); if (t.premium) v.fireworks(true); showMsgs(); }); };
          } else showMsgs();
        }).catch(function () {});
        return;
      }
      if (open) { $("lateCard").classList.remove("hide"); $("lateLink").href = "./?o=" + t.occasion; $("lateLink").textContent = "Crea tu propio " + O.thing; return; }

      var gsel = { wrap: "rojo", shape: "caja" };
      $("giftForm").classList.remove("hide");
      $("gTitle").textContent = fill(O.leave, ctx);
      $("gMsg").placeholder = O.ph;
      $("giftBtn").textContent = O.btn;
      $("lblWrap").textContent = O.shapes ? "Papel de regalo" : "Color de la cinta";
      $("shapeRow").classList.toggle("hide", !O.shapes);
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
            $("thanksTitle").textContent = O.done;
            $("thanksText").textContent = fill(O.opens, ctx) + " Mientras tanto…";
            $("ownLink").href = "./?o=" + t.occasion;
            $("ownLink").textContent = "Crea tu propio " + O.thing;
            gifts.push({ wrap: gsel.wrap, shape: gsel.shape }); v.set(t.occasion, t.model, t.color, t.deco, gifts, opts);
            $("tCount").textContent = countTxt(gifts.length);
            donateBlock($("donateThanks"), "Esta página es gratis. Si te gustó, puedes invitarme un café para mantenerla.");
            adSlot($("adThanks"));
          })
          .catch(function (err) { $("giftErr").textContent = err.message; b.disabled = false; });
      };
    }).catch(function () { show("missing"); });
  }

  var id = (new URLSearchParams(location.search).get("a") || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12);
  if (id) tree(id); else home();
})();
