/* DiagnosticarBCN — main.js (IIFE, sin módulos) */
(function () {
  "use strict";

  var B = window.__BRAND__ || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn("[DiagBCN] " + name + " falló:", e); }
  }

  function waUrl(msg) {
    return "https://wa.me/" + (B.whatsapp || "") + "?text=" + encodeURIComponent(msg || "");
  }

  /* ---------- Datos de marca en el HTML ---------- */
  function initBrand() {
    $$("[data-brand]").forEach(function (el) {
      var k = el.getAttribute("data-brand");
      if (B[k]) el.textContent = B[k];
    });
    $$("[data-wa]").forEach(function (a) {
      a.href = waUrl(a.getAttribute("data-wa-msg"));
      a.target = "_blank"; a.rel = "noopener";
    });
    $$("[data-ig]").forEach(function (a) { a.href = "https://instagram.com/" + (B.instagram || ""); });
    $$("[data-tel]").forEach(function (a) { a.href = "tel:+" + (B.whatsapp || ""); });
    $$("[data-mail-link]").forEach(function (a) { a.href = "mailto:" + (B.email || ""); });
    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
    if (B.logo) {
      $$("[data-logo]").forEach(function (el) {
        if (el.querySelector("img")) return;
        var img = new Image();
        img.alt = ""; img.src = B.logo;
        img.onload = function () { el.innerHTML = ""; el.appendChild(img); };
      });
    }
  }

  /* ---------- Splash ---------- */
  function initSplash() {
    var s = $(".splash");
    if (!s) return;
    var seen = false;
    try { seen = sessionStorage.getItem("dbcn-splash") === "1"; } catch (e) {}
    var hide = function (e) {
      if (s.classList.contains("is-done")) return;
      if (e && e.type) {
        // Saltada antes de tiempo: el logo y la luz del titulo se encienden ya, sin esperar
        document.body.classList.add("is-loaded");
        $$(".cp-logo, .cp-title em").forEach(function (el) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
      }
      s.classList.add("is-done");
      document.dispatchEvent(new Event("dbcn:intro-done"));
      try { sessionStorage.setItem("dbcn-splash", "1"); } catch (e) {}
    };
    if (seen) { document.body.classList.add("is-loaded"); hide(); return; }
    setTimeout(hide, 1500);
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (ev) {
      window.addEventListener(ev, hide, { once: true, passive: true });
    });
  }

  /* ---------- Nav ---------- */
  function initNav() {
    var nav = $("[data-nav]"), t = $("[data-nav-toggle]");
    var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 30); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    t.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      t.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("is-open"); t.setAttribute("aria-expanded", "false"); });
    });
  }

  /* ---------- Cursor: el logo por piezas (un solo rAF) ----------
     El retrovisor del logo va pegado al puntero. Las otras cinco piezas lo siguen
     en cadena y, cuando el ratón se para, vuelven a formar el logo entero. */
  function initPointer() {
    var cursor = $(".cursor");
    if (!cursor || !canHover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var root = document.documentElement;
    var parts = [].slice.call(cursor.querySelectorAll(".cl")).sort(function (a, b) { return a.className < b.className ? -1 : 1; });
    // a quién sigue cada pieza: 0 retrovisor, 1 ventanilla, 2 techo, 3 capó, 4 faro, 5 parachoques
    var PARENT = [-1, 0, 1, 1, 3, 4], K = [1, 0.34, 0.26, 0.26, 0.24, 0.22];
    var mx = 0, my = 0, P = parts.map(function () { return { x: 0, y: 0 }; });
    var on = false, ticking = false, restT = 0;

    function show(e) {
      mx = e.clientX; my = e.clientY;
      if (!on) {
        on = true;
        P.forEach(function (p) { p.x = mx; p.y = my; });
        cursor.classList.add("is-ready"); root.classList.add("cur-on");
      }
      cursor.classList.remove("is-rest"); clearTimeout(restT);
      if (!ticking) { ticking = true; requestAnimationFrame(loop); }
    }
    function hide() {
      on = false; clearTimeout(restT);
      cursor.classList.remove("is-ready"); root.classList.remove("cur-on");
    }
    window.addEventListener("mousemove", show, { passive: true });
    document.documentElement.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);

    function loop() {
      var still = true;
      P[0].x = mx; P[0].y = my;
      for (var i = 0; i < parts.length; i++) {
        var p = P[i];
        if (i) {
          var t = P[PARENT[i]];
          p.x += (t.x - p.x) * K[i]; p.y += (t.y - p.y) * K[i];
          if (Math.abs(mx - p.x) > 0.2 || Math.abs(my - p.y) > 0.2) still = false; else { p.x = mx; p.y = my; }
        }
        parts[i].style.transform = "translate3d(" + p.x.toFixed(2) + "px," + p.y.toFixed(2) + "px,0)";
      }
      if (still) {
        ticking = false;
        // ya está completo: al rato se atenúa para no tapar lo que se lee
        restT = setTimeout(function () { cursor.classList.add("is-rest"); }, 1300);
        return;
      }
      requestAnimationFrame(loop);
    }

    document.addEventListener("mouseover", function (e) {
      var hit = e.target.closest && e.target.closest("a, button, label, summary");
      cursor.classList.toggle("is-hover", !!hit);
    });
  }

  /* ---------- Botones magnéticos ---------- */
  function initMagnetic() {
    if (!canHover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    $$("[data-magnetic]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = "translate(" + x * 0.22 + "px," + y * 0.3 + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- Reveal ---------- */
  function initReveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add("is-in"); }); }, 6000);
  }

  /* ---------- Acordeón de servicios ---------- */
  function initAccordion() {
    $$("[data-acc] .svc-row").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", open ? "false" : "true");
      });
    });
  }

  /* ---------- Reserva ---------- */
  var DOW = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  var MON = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  function initBooking() {
    var form = $("#book-form");
    if (!form) return;

    // Cal.com si está configurado
    if (B.calLink) {
      var box = $("#cal-embed");
      box.hidden = false; form.hidden = true;
      (function (C, A, L) { var p = function (a, ar) { a.q.push(ar); }; var d = C.document; C.Cal = C.Cal || function () { var cal = C.Cal; var ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { var api = function () { p(api, arguments); }; var namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
      window.Cal("init", { origin: "https://cal.com" });
      window.Cal("inline", { elementOrSelector: "#cal-embed", calLink: B.calLink, layout: "month_view" });
      window.Cal("ui", { theme: "dark", styles: { branding: { brandColor: "#1f6fe5" } }, hideEventTypeDetails: false });
      return;
    }

    var daysBox = $("[data-days]"), slotsBox = $("[data-slots]"), summary = $("[data-summary]"), err = $("[data-error]");
    var okBox = $("[data-ok]");
    var closed = B.closedDays || [0];
    var slots = B.slots || [];

    if (daysBox.children.length === 0) {
      var now = new Date();
      // openDays (config.js): si existe, solo se ofrecen esos días de la semana (6 = sábado)
      var open = B.openDays && B.openDays.length ? B.openDays : null;
      var shown = 0;
      for (var i = 0; i < (open ? 42 : 14) && shown < (open ? 4 : 14); i++) {
        var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
        if (open && open.indexOf(d.getDay()) === -1) continue;
        // hoy solo se ofrece si todavía queda alguna hora (con 90 min de margen)
        if (i === 0 && slots.length && slots.every(function (s) { var q = s.split(":"); return +q[0] * 60 + +q[1] < now.getHours() * 60 + now.getMinutes() + 90; })) continue;
        shown++;
        var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        var lab = document.createElement("label");
        var off = closed.indexOf(d.getDay()) !== -1;
        lab.innerHTML = '<input type="radio" name="dia" value="' + iso + '"' + (off ? " disabled" : "") + '>' +
          "<span><small>" + (i === 0 ? "Hoy" : i === 1 ? "Mañana" : DOW[d.getDay()]) + "</small><b>" + d.getDate() + "</b><small>" + MON[d.getMonth()] + "</small></span>";
        lab.querySelector("input").dataset.label = DOW[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()];
        daysBox.appendChild(lab);
      }
    }

    function renderSlots() {
      slotsBox.innerHTML = "";
      var day = form.querySelector('input[name="dia"]:checked');
      if (!day) return;
      var t = new Date();
      var isToday = day.value === t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
      var nowMin = new Date().getHours() * 60 + new Date().getMinutes() + 90;
      slots.forEach(function (s) {
        var p = s.split(":"), m = +p[0] * 60 + +p[1];
        var lab = document.createElement("label");
        var off = isToday && m < nowMin;
        lab.innerHTML = '<input type="radio" name="hora" value="' + s + '"' + (off ? " disabled" : "") + "><span>" + s + "</span>";
        slotsBox.appendChild(lab);
      });
    }

    function data() {
      var f = new FormData(form);
      var day = form.querySelector('input[name="dia"]:checked');
      return {
        servicio: f.get("servicio"), dia: day ? day.dataset.label : "", hora: f.get("hora") || "",
        nombre: (f.get("nombre") || "").trim(), telefono: (f.get("telefono") || "").trim(),
        coche: (f.get("coche") || "").trim(), direccion: (f.get("direccion") || "").trim(), problema: (f.get("problema") || "").trim()
      };
    }

    function updateSummary() {
      var v = data();
      summary.textContent = v.dia ? ("› " + v.servicio + " · " + v.dia + (v.hora ? " · " + v.hora : " · elige hora")) : "Elige día y hora";
    }

    form.addEventListener("change", function (e) {
      if (e.target.name === "dia") renderSlots();
      updateSummary();
      err.textContent = "";
      if (okBox) okBox.hidden = true;
    });

    function validate() {
      var v = data(), ok = true;
      ["nombre", "telefono", "coche", "direccion"].forEach(function (n) {
        var inp = form.elements[n], bad = !inp.value.trim();
        inp.parentNode.classList.toggle("is-invalid", bad);
        if (bad) ok = false;
      });
      if (!v.dia || !v.hora) { err.textContent = "Elige un día y una hora."; return null; }
      if (!ok) { err.textContent = "Completa los campos marcados."; return null; }
      return v;
    }

    function message(v) {
      return "Hola, quiero reservar una cita con DiagnosticarBCN.\n\n" +
        "• Servicio: " + v.servicio + "\n• Día: " + v.dia + " a las " + v.hora + "\n" +
        "• Nombre: " + v.nombre + "\n• Teléfono: " + v.telefono + "\n• Coche: " + v.coche + "\n" +
        "• Dirección: " + v.direccion + (v.problema ? "\n• Problema: " + v.problema : "");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = validate(); if (!v) return;
      var a = document.createElement("a"); a.href = waUrl(message(v)); a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
      // Sin esto el cliente puede creer que la cita ya está pedida sin haber enviado el WhatsApp
      if (okBox) {
        okBox.textContent = "Se ha abierto WhatsApp con tu cita ya escrita. Pulsa enviar allí: hasta que no la envías, no nos llega. ";
        var again = document.createElement("a"); again.href = a.href; again.target = "_blank"; again.rel = "noopener"; again.textContent = "¿No se ha abierto? Ábrelo aquí.";
        okBox.appendChild(again); okBox.hidden = false;
      }
    });
    $("[data-mail]").addEventListener("click", function () {
      var v = validate(); if (!v) return;
      location.href = "mailto:" + B.email + "?subject=" + encodeURIComponent("Cita: " + v.servicio + " · " + v.dia + " " + v.hora) + "&body=" + encodeURIComponent(message(v));
    });
  }

  /* ---------- Barra de progreso de scroll ---------- */
  function initScan() {
    var sec = $("[data-scan]"), bar = $("[data-progress]");
    var status = $("[data-scan-status]"), pct = $("[data-scan-pct]");
    var hs = sec ? $$(".hs", sec) : [];
    var msgs = [[0, "Conectando al puerto OBD…"], [0.06, "Leyendo módulos del vehículo…"], [0.5, "Analizando códigos de avería…"], [0.97, "Informe listo · 1 aviso · 3 OK"]];
    var ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0).toFixed(4) + ")";
      if (!sec) return;
      var r = sec.getBoundingClientRect();
      var total = sec.offsetHeight - innerHeight;
      var p = Math.max(0, Math.min(1, (-r.top) / (total * 0.85)));
      sec.style.setProperty("--scan", p.toFixed(4));
      sec.style.setProperty("--beam", (p > 0.005 && p < 0.995) ? "1" : "0");
      pct.textContent = Math.round(p * 100) + "%";
      hs.forEach(function (h) { h.classList.toggle("is-on", p >= parseFloat(h.getAttribute("data-at"))); });
      var m = msgs[0][1];
      msgs.forEach(function (x) { if (p >= x[0]) m = x[1]; });
      if (status.textContent !== m) status.textContent = m;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- WhatsApp flotante ---------- */
  function initFloat() {
    var f = $(".wa-float");
    var on = function () { f.classList.toggle("is-visible", window.scrollY > innerHeight * 0.6); };
    on(); window.addEventListener("scroll", on, { passive: true });
  }

  function boot() {
    safe(initBrand, "brand");
    safe(initSplash, "splash");
    safe(initNav, "nav");
    safe(initPointer, "pointer");
    safe(initMagnetic, "magnetic");
    safe(initReveal, "reveal");
    safe(initAccordion, "accordion");
    safe(initBooking, "booking");
    safe(initScan, "scan");
    safe(initFloat, "float");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
