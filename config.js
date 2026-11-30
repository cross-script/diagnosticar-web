/* ==========================================================================
   DiagnosticarBCN · CONFIGURACIÓN
   Edita SOLO este archivo para cambiar contacto, horario y reservas.
   ========================================================================== */
(function () {
  "use strict";
  window.__BRAND__ = {
    name: "DiagnosticarBCN",

    // --- Contacto ------------------------------------------------------------
    whatsapp: "34634445183",            // con prefijo de país, sin + ni espacios
    phoneDisplay: "+34 634 445 183",
    email: "hola@diagnosticarbcn.com",
    instagram: "diagnosticar_bcn",      // usuario sin @

    // --- Logo -----------------------------------------------------------------
    logo: "assets/img/logo.webp",

    // --- Zona y horario ------------------------------------------------------
    area: "Barcelona y alrededores",              // fuera de Barcelona, con un coste adicional
    hours: "Sábados · 9:00–20:00",

    // --- Reservas ------------------------------------------------------------
    // Si tienes Cal.com, pon aquí tu enlace (ej. "lorenzo/diagnostico").
    // Mientras esté vacío, el formulario envía la solicitud por WhatsApp.
    calLink: "",

    // Franjas horarias que ofrece el formulario cuando no hay Cal.com
    slots: ["09:00", "10:30", "12:00", "13:30", "16:00", "17:30", "19:00"],
    closedDays: [0],                    // 0 = domingo
    // Lorenzo, 2026-11-30: por ahora solo se dan citas los sábados.
    // Para abrir más días, añade su número (1 = lunes ... 6 = sábado) o borra la línea.
    openDays: [6]
  };
})();
