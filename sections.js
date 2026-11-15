/* DiagnosticarBCN — sections.js
   Coche de segunda mano (el cuadro limpio que deja de estarlo al conectar el equipo) y centralitas
   (banco de pruebas, reparación, clonado). El contenido por defecto ya está en el HTML. */
(function () {
  "use strict";

  var B = window.__BRAND__ || {};
  var ECU = {
    "banco": {
      "k": "Probar antes de gastar",
      "t": "Banco de pruebas",
      "w": "Sacamos la centralita del coche y la conectamos al banco. Le damos alimentación y las señales que recibiría en marcha, y comprobamos que enciende, se comunica y responde como debe.",
      "c": "Cuando no está claro si falla la centralita o el coche: un fallo que va y viene, un módulo que no comunica o una pieza nueva que sigue dando la misma avería.",
      "g": "Cambiar piezas a ciegas. Y si la reparamos, vuelve a pasar por el banco antes de devolvértela.",
      "m": "Hola, quería probar una centralita en banco para saber si es ella la que falla."
    },
    "reparar": {
      "k": "Arreglar la tuya",
      "t": "Reparación",
      "w": "Abrimos la unidad, localizamos el componente dañado en la placa y lo sustituimos. Después la probamos antes de montarla.",
      "c": "Cuando la avería está en un componente concreto: una salida de inyector o de bobina, la alimentación, la comunicación o daños por humedad.",
      "g": "Una centralita nueva y su programación. La tuya conserva los datos del coche, así que se monta y funciona.",
      "m": "Hola, tengo una centralita averiada y quería saber si se puede reparar."
    },
    "clonar": {
      "k": "Cuando la tuya no tiene arreglo",
      "t": "Clonado",
      "w": "Leemos todos los datos de tu centralita (programación, codificación e inmovilizador) y los grabamos en otra igual. La de recambio queda como la original.",
      "c": "Cuando la placa está demasiado dañada para repararla, o ya tienes una centralita de segunda mano que el coche no reconoce.",
      "g": "Codificar la centralita y las llaves en la casa oficial. En la mayoría de los casos se monta y el coche arranca.",
      "m": "Hola, necesito clonar una centralita en otra. ¿Me decís si se puede con la mía?"
    }
  };

  function waUrl(msg) { return "https://wa.me/" + (B.whatsapp || "") + "?text=" + encodeURIComponent(msg || ""); }

  function initUsed() {
    var box = document.querySelector("[data-used]");
    if (!box) return;
    var go = box.querySelector("[data-used-go]"), lcd = box.querySelector("[data-used-lcd]"), sub = box.querySelector("[data-used-sub]");
    var n = box.querySelectorAll(".used-found li").length;
    go.addEventListener("click", function () {
      var scan = box.getAttribute("data-state") !== "scan";
      box.setAttribute("data-state", scan ? "scan" : "ad");
      lcd.textContent = scan ? n + " avisos guardados" : "Cuadro limpio";
      sub.textContent = scan ? "Lo que lee el equipo de diagnosis" : "Lo que ves tú al dar el contacto";
      go.textContent = scan ? "↺ Volver al anuncio" : "Conectar el equipo";
    });
  }

  function initEcu() {
    var sec = document.querySelector("[data-ecu]");
    if (!sec) return;
    var stage = sec.querySelector(".ecu-stage"), panel = sec.querySelector(".ecu-panel");
    var tabs = Array.prototype.slice.call(sec.querySelectorAll("[data-ecu-tab]"));
    var wa = sec.querySelector("[data-ecu-wa]");
    var out = {};
    ["k", "t", "w", "c", "g"].forEach(function (k) { out[k] = sec.querySelector("[data-ecu-" + k + "]"); });
    var narrow = window.matchMedia("(max-width: 1000px)");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var id = tab.getAttribute("data-ecu-tab"), d = ECU[id];
        if (!d) return;
        tabs.forEach(function (o) {
          var on = o === tab;
          o.classList.toggle("is-active", on);
          o.setAttribute("aria-selected", on ? "true" : "false");
        });
        stage.setAttribute("data-mode", id);
        Object.keys(out).forEach(function (k) { if (out[k]) out[k].textContent = d[k]; });
        if (wa) { wa.setAttribute("data-wa-msg", d.m); wa.href = waUrl(d.m); }
        panel.classList.remove("is-swap"); void panel.offsetWidth; panel.classList.add("is-swap");
      });
    });
  }

  // "Deja la cita pedida" desde una sección ya marca ese servicio en el formulario
  function initBookLinks() {
    Array.prototype.slice.call(document.querySelectorAll("[data-book]")).forEach(function (a) {
      a.addEventListener("click", function () {
        var want = a.getAttribute("data-book");
        var radios = document.querySelectorAll('#book-form input[name="servicio"]');
        for (var i = 0; i < radios.length; i++) {
          if (radios[i].value === want) {
            radios[i].checked = true;
            radios[i].dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
      });
    });
  }

  function init() {
    [initUsed, initEcu, initBookLinks].forEach(function (fn) {
      try { fn(); } catch (e) { if (window.console) console.warn("[DiagBCN] secciones:", e); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
