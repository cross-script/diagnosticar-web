/* DiagnosticarBCN — cockpit.js
   La portada es el cuadro de mandos. El cliente toca la luz que ve, se le explica qué significa
   y puede ver en el propio cuadro en qué puede acabar si sigue circulando sin revisarlo.
   El contenido por defecto ya está en el HTML; esto solo lo hace interactivo. */
(function () {
  "use strict";

  var B = window.__BRAND__ || {};

  // l = nivel (stop | care | info), v = veredicto, r = rpm x1000, k = km/h, s = nombre corto,
  // t = título, w = qué significa, n = qué hacer ahora, x = qué revisamos, d = qué pasa si se deja pasar,
  // e = en qué puede acabar (peor caso), c = testigos que se van encendiendo por el camino
  var DATA = {
    "aceite": {
      "kind": "l",
      "l": "stop",
      "v": "Para el motor ya",
      "r": 0,
      "k": 0,
      "s": "Aceite",
      "t": "Presión de aceite",
      "w": "El motor se está quedando sin presión de aceite. Sin lubricación se daña en muy poco tiempo.",
      "n": "Para en cuanto sea seguro y apaga el motor. No sigas circulando: comprueba el nivel y pide ayuda.",
      "x": "Nivel, sensor de presión y su cableado. Si el que falla es el sensor, lo vemos en la diagnosis.",
      "d": "Bastan unos segundos sin presión para rayar los cojinetes y gripar el motor. Es de las averías más caras que puede tener un coche.",
      "e": "Motor gripado",
      "c": [
        "motor",
        "temperatura",
        "bateria"
      ]
    },
    "temperatura": {
      "kind": "l",
      "l": "stop",
      "v": "Para y deja enfriar",
      "r": 0,
      "k": 0,
      "s": "Temp.",
      "t": "Temperatura del motor",
      "w": "El motor se está sobrecalentando: falta de refrigerante, ventilador, termostato o bomba de agua.",
      "n": "Para en un lugar seguro y apaga el motor. No abras el tapón del refrigerante en caliente.",
      "x": "Ventiladores, sensor de temperatura, termostato y posibles fugas.",
      "d": "Seguir con el motor caliente quema la junta de culata y puede deformar la culata.",
      "e": "Junta de culata",
      "c": [
        "motor",
        "aceite"
      ]
    },
    "bateria": {
      "kind": "l",
      "l": "stop",
      "v": "No apagues el motor",
      "r": 0.9,
      "k": 30,
      "s": "Batería",
      "t": "Carga de batería",
      "w": "El alternador no está cargando la batería. El coche funciona solo con lo que queda en ella.",
      "n": "Apaga lo que consuma (clima, luneta térmica, radio) y ve a un sitio seguro sin parar el motor: puede no volver a arrancar.",
      "x": "Medimos la tensión de carga, el alternador, la correa y el estado de la batería.",
      "d": "Cuando la batería se agota, el coche se apaga en marcha, y con él la dirección asistida y las luces. Una batería descargada a fondo suele quedar dañada.",
      "e": "Coche parado",
      "c": [
        "direccion",
        "abs",
        "esp",
        "airbag"
      ]
    },
    "frenos": {
      "kind": "l",
      "l": "stop",
      "v": "Para y comprueba",
      "r": 0,
      "k": 0,
      "s": "Frenos",
      "t": "Sistema de frenos",
      "w": "Con el freno de mano quitado, avisa de poco líquido de frenos o de un fallo en el circuito. Con poco líquido, el pedal puede irse al fondo.",
      "n": "Para en un sitio seguro y comprueba que el freno de mano está quitado del todo. Si sigue encendida o notas el pedal blando, no circules.",
      "x": "Nivel y sensor del líquido, desgaste de pastillas, fugas y la unidad ABS, que en muchos coches comparte este testigo.",
      "d": "El líquido solo baja por desgaste o por una fuga. Si es una fuga, cada frenada vacía un poco más el circuito hasta dejarte sin frenos.",
      "e": "Fallo de frenos",
      "c": [
        "abs",
        "esp",
        "pastillas"
      ]
    },
    "direccion": {
      "kind": "l",
      "l": "care",
      "v": "Volante duro",
      "r": 0.9,
      "k": 30,
      "s": "Dirección",
      "t": "Dirección asistida",
      "w": "La dirección asistida eléctrica ha fallado o trabaja limitada. El volante sigue girando, pero mucho más duro.",
      "n": "Para en un lugar seguro, apaga y vuelve a arrancar. Si sigue encendida, circula despacio y solo lo imprescindible: maniobrar cuesta mucho más.",
      "x": "Motor y módulo de la dirección, sensores de ángulo y de par del volante, y la tensión de batería, que es una causa frecuente.",
      "d": "Un fallo que va y viene suele acabar siendo fijo, y puede dejarte sin asistencia en plena maniobra.",
      "e": "Dirección dura",
      "c": [
        "esp",
        "bateria"
      ]
    },
    "airbag": {
      "kind": "l",
      "l": "care",
      "v": "Revísalo cuanto antes",
      "r": 1.6,
      "k": 50,
      "s": "Airbag",
      "t": "Airbag",
      "w": "El sistema de airbag tiene un fallo y puede no activarse en un golpe.",
      "n": "El coche circula con normalidad, pero la protección no está garantizada. Conviene revisarlo cuanto antes.",
      "x": "Módulo de airbag, conectores bajo los asientos, pretensores y el anillo del volante.",
      "d": "Mientras la luz siga encendida, los airbags pueden no saltar en un golpe. En la ITV puede contar como defecto grave.",
      "e": "No salta en un golpe",
      "c": []
    },
    "hibrido": {
      "kind": "l",
      "l": "stop",
      "v": "Para en lugar seguro",
      "r": 0,
      "k": 0,
      "s": "Híbrido",
      "t": "Sistema híbrido o eléctrico",
      "w": "El coche ha detectado un fallo en la parte de alta tensión: batería, inversor o motor eléctrico. Suele limitar la potencia o impedir que arranque.",
      "n": "Para en un sitio seguro. No toques los cables naranjas ni intentes arrancarlo con pinzas.",
      "x": "Los códigos del sistema de alta tensión, el estado de los módulos de la batería y el aislamiento.",
      "d": "El coche se protege quitando potencia hasta que deja de moverse. Un módulo de batería desequilibrado arrastra a los demás si se sigue usando.",
      "e": "Coche inmovilizado",
      "c": [
        "motor",
        "bateria"
      ]
    },
    "motor": {
      "kind": "l",
      "l": "care",
      "v": "Circula con cuidado",
      "r": 1.6,
      "k": 50,
      "s": "Motor",
      "t": "Fallo de motor",
      "w": "La centralita de motor ha detectado un fallo: un sensor, la mezcla, el encendido o las emisiones. La luz sola no dice cuál.",
      "n": "Si está fija, puedes circular con suavidad y revisarlo pronto. Si parpadea, hay fallos de encendido: reduce y para cuanto antes para no dañar el catalizador.",
      "x": "Leemos el código exacto y los datos congelados del momento del fallo, y comprobamos los valores en vivo.",
      "d": "Un fallo de encendido sostenido manda gasolina sin quemar al escape y acaba con el catalizador. Una mezcla mal ajustada dispara el consumo y ensucia la EGR y el filtro de partículas.",
      "e": "Catalizador fundido",
      "c": [
        "epc",
        "esp"
      ]
    },
    "epc": {
      "kind": "l",
      "l": "care",
      "v": "Circula con suavidad",
      "r": 1.6,
      "k": 50,
      "s": "EPC",
      "t": "EPC (Seat, Volkswagen, Audi, Skoda)",
      "w": "Indica un fallo en el control electrónico del motor: mariposa, pedal del acelerador, interruptor de freno o alguno de sus sensores.",
      "n": "Suele limitar la potencia. Circula suave; si va acompañada de tirones o de la luz de motor, no lo fuerces.",
      "x": "Códigos de la centralita de motor, mariposa motorizada, pedal del acelerador y el interruptor de la luz de freno, que es un clásico.",
      "d": "El coche puede quedarse sin respuesta al acelerador en un adelantamiento o en una incorporación.",
      "e": "Modo emergencia",
      "c": [
        "motor",
        "esp"
      ]
    },
    "calentadores": {
      "kind": "l",
      "l": "care",
      "v": "Circula con suavidad",
      "r": 1.6,
      "k": 50,
      "s": "Calent.",
      "t": "Calentadores (diésel)",
      "w": "Al dar el contacto en frío es normal: espera a que se apague para arrancar. Si parpadea en marcha, avisa de un fallo de gestión del motor.",
      "n": "Si parpadea circulando, el coche puede perder potencia. Circula suave y diagnostícalo.",
      "x": "Calentadores, su relé y los fallos guardados en la centralita de motor.",
      "d": "En frío arrancará cada vez peor, y el gasóleo mal quemado ensucia el filtro de partículas.",
      "e": "No arranca en frío",
      "c": [
        "motor",
        "dpf"
      ]
    },
    "dpf": {
      "kind": "l",
      "l": "care",
      "v": "Necesita carretera",
      "r": 2.4,
      "k": 90,
      "s": "Filtro",
      "t": "Filtro de partículas",
      "w": "El filtro de partículas del diésel se está llenando de hollín. Es típico de trayectos cortos por ciudad.",
      "n": "Circula 15 o 20 minutos por carretera a ritmo constante para que se regenere. Si no se apaga o pierde fuerza, no lo dejes pasar.",
      "x": "Nivel de saturación, sensores de presión y temperatura, y si se puede lanzar una regeneración.",
      "d": "El filtro se obstruye, el coche entra en modo emergencia y ya no se limpia solo: toca limpiarlo en taller o cambiarlo, y es una de las piezas caras de un diésel. Las regeneraciones fallidas, además, mezclan gasóleo con el aceite.",
      "e": "Filtro obstruido",
      "c": [
        "calentadores",
        "motor"
      ]
    },
    "adblue": {
      "kind": "l",
      "l": "care",
      "v": "Kilómetros contados",
      "r": 2.4,
      "k": 90,
      "s": "AdBlue",
      "t": "AdBlue",
      "w": "Queda poco AdBlue o el sistema que lo inyecta tiene un fallo. El cuadro suele mostrar una cuenta atrás de kilómetros.",
      "n": "Rellena AdBlue cuanto antes. Si el depósito está lleno y la luz sigue, es una avería del sistema y la cuenta atrás no se detiene.",
      "x": "El nivel y la calidad que lee el sensor, la bomba y el inyector de AdBlue, el calefactor del depósito y la sonda NOx.",
      "d": "Cuando la cuenta atrás llega a cero, el coche no vuelve a arrancar hasta que se repare. Lo hace así por normativa de emisiones.",
      "e": "No arranca",
      "c": [
        "motor"
      ]
    },
    "nivel_aceite": {
      "kind": "l",
      "l": "care",
      "v": "Mira el nivel hoy",
      "r": 0.9,
      "k": 30,
      "s": "Nivel",
      "t": "Nivel de aceite bajo",
      "w": "El sensor detecta poco aceite en el cárter. Todavía no es falta de presión, pero es el aviso previo.",
      "n": "Para en llano, espera unos minutos y mira la varilla. Rellena con el aceite que indica el manual.",
      "x": "Si el sensor lee bien, y si el motor consume o pierde aceite: turbo, retenes o juntas.",
      "d": "Si el nivel sigue bajando, la siguiente luz es la roja de presión, y esa ya significa daño en el motor.",
      "e": "Motor sin aceite",
      "c": [
        "aceite",
        "motor"
      ]
    },
    "cambio": {
      "kind": "l",
      "l": "care",
      "v": "Circula con suavidad",
      "r": 1.6,
      "k": 50,
      "s": "Cambio",
      "t": "Caja de cambios automática",
      "w": "El cambio automático ha detectado un fallo o se está calentando demasiado. Puede quedarse en una sola marcha para protegerse.",
      "n": "Evita acelerones y cuestas largas. Si notas golpes al cambiar o que patina, para y no lo fuerces.",
      "x": "Códigos de la centralita del cambio, temperatura y nivel de aceite, presiones y adaptaciones de embrague.",
      "d": "Un cambio que patina se come sus propios discos. Lo que hoy se arregla con aceite, un sensor o una adaptación acaba en reconstruir la caja.",
      "e": "Caja averiada",
      "c": [
        "motor"
      ]
    },
    "abs": {
      "kind": "l",
      "l": "care",
      "v": "Circula con cuidado",
      "r": 1.6,
      "k": 50,
      "s": "ABS",
      "t": "Antibloqueo de frenos (ABS)",
      "w": "El ABS está desactivado, normalmente por un sensor de rueda o su cableado.",
      "n": "El coche frena, pero las ruedas pueden bloquearse en una frenada fuerte. Deja más distancia y revísalo.",
      "x": "Leemos qué rueda o circuito falla y comprobamos el sensor y la unidad ABS.",
      "d": "Con el ABS fuera suelen caer también el ESP y el control de tracción. Y en la ITV un testigo de avería encendido puede contar como defecto grave.",
      "e": "Sin ABS ni ESP",
      "c": [
        "esp",
        "frenos"
      ]
    },
    "esp": {
      "kind": "l",
      "l": "care",
      "v": "Circula con suavidad",
      "r": 1.6,
      "k": 50,
      "s": "ESP",
      "t": "Control de estabilidad (ESP)",
      "w": "Si parpadea, está actuando: es normal en suelo deslizante. Si se queda fija, el sistema está desactivado o tiene un fallo.",
      "n": "Puedes circular, pero sin esa ayuda en curvas y en mojado. Conduce con suavidad.",
      "x": "Sensores de rueda, sensor de ángulo de volante y unidad ABS/ESP.",
      "d": "El fallo suele venir de un sensor que comparte con el ABS. Si no se mira, acabas circulando sin ninguna de las dos ayudas.",
      "e": "Sin control en curva",
      "c": [
        "abs"
      ]
    },
    "pastillas": {
      "kind": "l",
      "l": "care",
      "v": "Cámbialas pronto",
      "r": 1.6,
      "k": 50,
      "s": "Pastillas",
      "t": "Desgaste de pastillas de freno",
      "w": "El sensor de desgaste ha tocado el disco: a las pastillas les queda muy poco material.",
      "n": "Puedes circular, pero frena con previsión y cámbialas pronto.",
      "x": "Qué eje avisa, el estado de discos y pastillas y el cable testigo. En coches con freno de mano eléctrico, cambiar las traseras necesita el equipo de diagnosis.",
      "d": "Cuando se acaba la pastilla, frena metal contra metal: se raya el disco y hay que cambiarlo también.",
      "e": "Discos rayados",
      "c": [
        "frenos"
      ]
    },
    "epb": {
      "kind": "l",
      "l": "care",
      "v": "Aparca con cuidado",
      "r": 0.9,
      "k": 30,
      "s": "F. mano",
      "t": "Freno de mano eléctrico",
      "w": "En rojo y fijo solo indica que está puesto. En ámbar o parpadeando, el freno de estacionamiento eléctrico tiene un fallo.",
      "n": "Aparca en llano y con una marcha metida o en P. Puede no sujetar el coche, o no soltarse.",
      "x": "Los motores de las pinzas traseras, el pulsador, el módulo y la tensión de batería.",
      "d": "Puede quedarse bloqueado y dejar el coche clavado donde esté, o no sujetarlo en una cuesta.",
      "e": "Freno bloqueado",
      "c": [
        "frenos"
      ]
    },
    "neumaticos": {
      "kind": "l",
      "l": "care",
      "v": "Comprueba las ruedas",
      "r": 0.9,
      "k": 30,
      "s": "Ruedas",
      "t": "Presión de neumáticos",
      "w": "Alguna rueda ha perdido presión, o el sistema necesita reiniciarse después de hincharlas o cambiarlas.",
      "n": "Para y mira las ruedas. Ajusta las presiones en la gasolinera más cercana; si una se vacía rápido, no sigas.",
      "x": "Sensores de presión de cada rueda y su emparejamiento con el coche.",
      "d": "Rodar con poca presión calienta el neumático, lo gasta por los bordes y puede acabar en reventón.",
      "e": "Reventón",
      "c": []
    },
    "startstop": {
      "kind": "l",
      "l": "info",
      "v": "Puedes circular",
      "r": 2.4,
      "k": 90,
      "s": "Start-Stop",
      "t": "Start-Stop",
      "w": "En verde o blanco, el sistema está funcionando. En ámbar o tachado no está disponible, casi siempre porque a la batería ya no le queda fuerza para rearrancar.",
      "n": "Puedes circular con normalidad. El motor simplemente no se apagará en los semáforos.",
      "x": "El estado real de la batería y de su sensor, y que la batería esté dada de alta en el coche si se ha cambiado.",
      "d": "Es el primer aviso de una batería que se agota. El siguiente suele ser una mañana sin arrancar."
    },
    "traccion": {
      "kind": "l",
      "l": "care",
      "v": "Evita barro y nieve",
      "r": 1.6,
      "k": 50,
      "s": "4x4",
      "t": "Tracción 4x4",
      "w": "El sistema de tracción total tiene un fallo o se ha desconectado por temperatura. El coche se queda con tracción a un solo eje.",
      "n": "Circula normal por asfalto seco. Evita barro, nieve y remolcar hasta revisarlo.",
      "x": "El módulo del 4x4, el acoplamiento central, los sensores de rueda y si las cuatro ruedas tienen el mismo desgaste.",
      "d": "Circular con ruedas desiguales o con el acoplamiento fallando lo recalienta hasta quemarlo.",
      "e": "Sin tracción 4x4",
      "c": [
        "esp"
      ]
    },
    "radar": {
      "kind": "l",
      "l": "care",
      "v": "Sin ayudas al volante",
      "r": 2.4,
      "k": 90,
      "s": "Radar",
      "t": "Asistentes de conducción",
      "w": "El radar o la cámara delantera no funcionan: la frenada automática, el control de crucero adaptativo y los avisos de colisión quedan desactivados.",
      "n": "Limpia el frontal y el parabrisas. Si no vuelve, conduce como en un coche sin ayudas y guarda distancia.",
      "x": "Radar y cámara, su calibración (se pierde tras un golpe o un cambio de parabrisas o de suspensión) y la tensión de batería.",
      "d": "El coche no frenará solo cuando cuentes con ello. Y un radar descalibrado puede frenar cuando no toca.",
      "e": "No frena solo",
      "c": [
        "carril",
        "crucero"
      ]
    },
    "carril": {
      "kind": "l",
      "l": "info",
      "v": "Puedes circular",
      "r": 2.4,
      "k": 90,
      "s": "Carril",
      "t": "Asistente de carril",
      "w": "En verde está activo. En ámbar fijo, la cámara no ve las líneas o el sistema tiene un fallo. Si parpadea con un pitido, te estás saliendo del carril.",
      "n": "Puedes circular. Limpia el parabrisas por la zona del retrovisor.",
      "x": "La cámara delantera y su calibración, y los sensores de dirección que usa el sistema.",
      "d": "Suele compartir cámara con la frenada automática: si falla una función, conviene comprobar que no falten las demás."
    },
    "inmovilizador": {
      "kind": "l",
      "l": "care",
      "v": "Puede no arrancar",
      "r": 0,
      "k": 0,
      "s": "Llave",
      "t": "Inmovilizador",
      "w": "El coche no reconoce la llave. Con el motor parado y la luz parpadeando despacio es normal: la alarma está activa.",
      "n": "Prueba con la otra llave y cambia la pila del mando. Si arranca y se para a los dos segundos, es el inmovilizador.",
      "x": "Lectura de llaves, la antena del bombín y la comunicación entre el inmovilizador, el cuadro y la centralita de motor.",
      "d": "Suele fallar a ratos antes de fallar del todo, y cuando lo hace el coche no arranca, esté donde esté.",
      "e": "No arranca",
      "c": []
    },
    "bombilla": {
      "kind": "l",
      "l": "info",
      "v": "Revisa las luces",
      "r": 2.4,
      "k": 90,
      "s": "Bombilla",
      "t": "Bombilla fundida",
      "w": "Alguna luz exterior no funciona: cruce, freno, intermitente o matrícula.",
      "n": "Pide a alguien que mire las luces mientras las enciendes y pisas el freno.",
      "x": "Si la bombilla está bien, el fallo está en el módulo de luces o en el cableado, y ahí sí hace falta diagnosis. También aparece tras montar LED no homologados.",
      "d": "Sin luz de freno te pueden dar por detrás. Es motivo de multa y de rechazo en la ITV.",
      "e": "Sin luz de freno",
      "c": []
    },
    "servicio": {
      "kind": "l",
      "l": "info",
      "v": "Toca revisión",
      "r": 2.4,
      "k": 90,
      "s": "Servicio",
      "t": "Aviso de servicio",
      "w": "La llave inglesa avisa de que toca mantenimiento: aceite, filtros o inspección. En algunas marcas también señala una avería que no tiene testigo propio.",
      "n": "Mira el mensaje del cuadro. Si solo es la revisión, pide cita. Si viene con pérdida de potencia, trátalo como una avería.",
      "x": "Qué mantenimiento pide el coche, y dejamos el aviso reiniciado correctamente después de hacerlo.",
      "d": "El aceite viejo pierde propiedades y lo pagan el turbo y la cadena de distribución.",
      "e": "Motor desgastado",
      "c": [
        "nivel_aceite",
        "motor"
      ]
    },
    "combustible": {
      "kind": "l",
      "l": "info",
      "v": "Reposta pronto",
      "r": 1.6,
      "k": 50,
      "s": "Reserva",
      "t": "Reserva de combustible",
      "w": "Quedan pocos litros. No es una avería, salvo que se encienda con el depósito lleno o la aguja se mueva sola.",
      "n": "Reposta. En un diésel no apures: si entra aire en el circuito puede costar arrancarlo.",
      "x": "Si marca mal, el aforador del depósito y el cuadro.",
      "d": "Apurar el depósito hace trabajar a la bomba sin refrigerarse y aspira los posos del fondo.",
      "e": "Parado en el arcén",
      "c": [
        "motor"
      ]
    },
    "largas": {
      "kind": "l",
      "l": "info",
      "v": "Todo en orden",
      "r": 2.4,
      "k": 90,
      "s": "Largas",
      "t": "Luces largas",
      "w": "Solo informa: llevas encendidas las luces de carretera.",
      "n": "Quítalas cuando venga alguien de frente o lleves un coche delante.",
      "x": "Nada. Si no se encienden o se quedan fijas, miramos el mando y el módulo de luces.",
      "d": "Nada: no es una avería. Es azul para que no se te olvide que deslumbras."
    },
    "antiniebla": {
      "kind": "l",
      "l": "info",
      "v": "Todo en orden",
      "r": 1.6,
      "k": 50,
      "s": "Niebla",
      "t": "Luces antiniebla",
      "w": "Solo informa: llevas los antiniebla encendidos. El trasero se marca en ámbar.",
      "n": "Apágalos cuando mejore la visibilidad. El trasero deslumbra mucho al que va detrás.",
      "x": "Nada, salvo que no enciendan.",
      "d": "Nada: no es una avería. Llevar el trasero puesto sin niebla sí es motivo de multa."
    },
    "intermitentes": {
      "kind": "l",
      "l": "info",
      "v": "Todo en orden",
      "r": 1.6,
      "k": 50,
      "s": "Intermit.",
      "t": "Intermitentes",
      "w": "Parpadea al ritmo de los intermitentes o de las luces de emergencia.",
      "n": "Si parpadea el doble de rápido, hay una bombilla de intermitente fundida.",
      "x": "Las bombillas y, si están bien, el módulo que las gobierna.",
      "d": "Nada: no es una avería. El parpadeo rápido sí avisa de una bombilla que hay que cambiar."
    },
    "crucero": {
      "kind": "l",
      "l": "info",
      "v": "Todo en orden",
      "r": 2.4,
      "k": 120,
      "s": "Crucero",
      "t": "Control de crucero",
      "w": "En verde, el coche mantiene la velocidad que has fijado. En ámbar o parpadeando, el control de crucero tiene un fallo.",
      "n": "Se desconecta al tocar el freno. Si no se deja activar, suele faltar una señal: freno, embrague o radar.",
      "x": "Los interruptores de freno y embrague, los mandos del volante y el radar en los adaptativos.",
      "d": "En verde no es una avería. Si deja de activarse, suele ser el mismo interruptor de freno que acaba encendiendo otras luces."
    },
    "ready": {
      "kind": "l",
      "l": "info",
      "v": "Todo en orden",
      "r": 0,
      "k": 0,
      "s": "Ready",
      "t": "READY (híbridos y eléctricos)",
      "w": "El coche está encendido y listo para moverse, aunque no haga ruido.",
      "n": "Puedes circular. Recuerda que está en marcha antes de bajarte.",
      "x": "Si no aparece READY al pulsar el botón, leemos el sistema híbrido y la batería de 12 V, que suele ser la culpable.",
      "d": "Nada: no es una avería. Que no aparezca sí lo es."
    },
    "potencia": {
      "kind": "s",
      "l": "care",
      "v": "Circula con suavidad",
      "r": 1.6,
      "k": 50,
      "s": "Pierde potencia",
      "t": "Pierde potencia / modo emergencia",
      "w": "La centralita limita la potencia para protegerse por algo concreto: turbo, caudalímetro, EGR, filtro de partículas o presión de combustible.",
      "n": "Circula suave y sin exigirle. Apagar y arrancar a veces lo quita un rato, pero el fallo sigue ahí.",
      "x": "Miramos los datos en vivo con el motor trabajando para encontrar qué lo provoca.",
      "d": "Lo que provoca el modo emergencia sigue trabajando mal. Un turbo que sopla de más o un filtro saturado se rompen si se les sigue exigiendo.",
      "e": "Turbo roto",
      "c": [
        "motor",
        "dpf"
      ]
    },
    "arranque": {
      "kind": "s",
      "l": "stop",
      "v": "No lo fuerces",
      "r": 0,
      "k": 0,
      "s": "No arranca",
      "t": "No arranca o le cuesta",
      "w": "Puede ser batería, motor de arranque, sensor de cigüeñal, inmovilizador o falta de comunicación entre módulos.",
      "n": "No insistas muchas veces seguidas: agotas la batería. Vamos donde esté el coche, así que no hace falta grúa para saber qué tiene.",
      "x": "Batería y carga, sensores de cigüeñal y árbol de levas, inmovilizador y la propia centralita.",
      "d": "Cada intento descarga más la batería, y arrancar con pinzas una y otra vez sin saber el motivo puede acabar dañando alguna centralita.",
      "e": "No arranca",
      "c": [
        "bateria"
      ]
    },
    "tirones": {
      "kind": "s",
      "l": "care",
      "v": "Circula con suavidad",
      "r": 1.6,
      "k": 50,
      "s": "Da tirones",
      "t": "Tirones o ralentí inestable",
      "w": "Suele venir de fallos de encendido, bobinas, inyectores, entradas de aire o sensores de admisión.",
      "n": "Evita acelerones fuertes. Si además parpadea el testigo de motor, para.",
      "x": "Fallos de encendido por cilindro y mezcla en tiempo real, para no cambiar piezas a ciegas.",
      "d": "La gasolina que no se quema lava el aceite de los cilindros y acaba fundiendo el catalizador.",
      "e": "Catalizador fundido",
      "c": [
        "motor"
      ]
    },
    "electrico": {
      "kind": "s",
      "l": "info",
      "v": "Puedes circular",
      "r": 2.4,
      "k": 90,
      "s": "Fallos eléctricos",
      "t": "Fallos eléctricos raros",
      "w": "Cierres, luces, un cuadro que se reinicia o una batería que se descarga con el coche parado suelen apuntar a un módulo de confort o a la red de comunicación.",
      "n": "No suele impedir circular, pero una batería que se descarga sola te puede dejar tirado.",
      "x": "Escaneamos todos los módulos y la red del coche. A veces el origen es una centralita que se puede reparar.",
      "d": "Un consumo con el coche parado acaba con la batería en semanas, y un mal contacto en un módulo va a más hasta dejar algo sin funcionar.",
      "e": "Batería descargada",
      "c": [
        "bateria"
      ]
    }
  };

  var WARN = '<svg class="ti" viewBox="0 0 48 48" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M24 7 44 40H4zM24 19v10"/><circle cx="24" cy="34.5" r="2" fill="currentColor"/></svg>';
  var TOW = "<svg class=\"ti\" viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M7 34H4V23l5-8h9v13h26v6h-4M32 34H15M8.5 23h6v-4.500h-3.300zM22 28L39 9v8.500\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M39 17.500a2.800 2.800 0 1 1-2.800 2.800\"/><circle fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" cx=\"11\" cy=\"35\" r=\"4\"/><circle fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" cx=\"36\" cy=\"35\" r=\"4\"/></svg>";
  var SIM_MS = 4600;                 // lo que dura "seguir circulando"
  var GENERIC = "Hola, quería consultar una avería de mi coche.";

  function waUrl(msg) { return "https://wa.me/" + (B.whatsapp || "") + "?text=" + encodeURIComponent(msg || ""); }
  function waMsg(d) {
    if (d.kind === "s") return "Hola, mi coche tiene este problema: " + d.t.toLowerCase() + ". ¿Podéis venir a mirarlo?";
    if (!d.e) return "Hola, tengo una duda con el testigo «" + d.t + "».";
    return "Hola, se me ha encendido el testigo «" + d.t + "». ¿Podéis venir a escanear el coche?";
  }

  // Vídeo de fondo de la portada: solo se descarga con JS, en móvil la versión ligera,
  // nunca con «reducir movimiento» ni con ahorro de datos (queda la imagen fija), y se pausa fuera de pantalla.
  function initHeroVideo() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-hero-video]"), initBgVideo);
    // La pantalla de carga usa el mismo vídeo: al irse, el fondo de la portada sigue en el mismo punto
    var iv = document.querySelector("[data-ign-video]"), hv = document.querySelector(".cp-video");
    if (!iv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { iv.pause(); return; }
    document.addEventListener("dbcn:intro-done", function () {
      if (hv && hv.src && iv.currentTime > 0) { try { hv.currentTime = iv.currentTime; } catch (e) {} }
      setTimeout(function () { iv.pause(); }, 400);
    }, { once: true });
  }
  function initBgVideo(v) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var save = navigator.connection && navigator.connection.saveData;
    if (reduce || save) { v.classList.add("is-on"); return; }
    v.src = window.matchMedia("(max-width: 820px)").matches ? v.getAttribute("data-src-m") : v.getAttribute("data-src-d");
    v.addEventListener("playing", function () { v.classList.add("is-on"); }, { once: true });
    function play() { var p = v.play(); if (p && p.catch) p.catch(function () { v.classList.add("is-on"); }); }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : v.pause(); }).observe(v);
    } else play();
  }

  // Fondo de la portada: detrás del coche del logo pasan líneas de luz horizontales, como los trazos del propio logo.
  // Están quietas hasta que la simulación «conduce»; entonces corren según la velocidad. Al averiarse, parpadea en ámbar.
  function initRoad(sec) {
    var cv = sec.querySelector("[data-road]");
    if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext("2d");
    if (!ctx) return null;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var W = 0, H = 0, lines = [];
    var dist = 0, speed = 0, target = 0, broken = false, last = 0, raf = 0, onScreen = true;

    function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

    function build() {
      var r = rnd(23), big = W > 820, n = big ? 26 : 14, i;
      lines = [];
      for (i = 0; i < n; i++) {
        var depth = 0.25 + r() * 0.75;                      // 1 = cerca: más larga, más viva y más rápida
        lines.push({ x: r(), y: 0.05 + r() * 0.8, len: (80 + r() * 320) * depth * (big ? 1 : 0.6), w: 0.8 + depth * 1.7,
          a: 0.05 + depth * 0.2, k: 5 + depth * 16, white: r() > 0.82 });
      }
    }

    function resize() {
      var r = cv.getBoundingClientRect();
      var w = Math.round(r.width), h = Math.round(r.height);
      if (!w || !h || (w === W && h === H)) return;
      var dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = w; H = h;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      draw(performance.now());
    }

    function draw(t) {
      var i, g;
      ctx.clearRect(0, 0, W, H);
      for (i = 0; i < lines.length; i++) {
        var l = lines[i], L = l.len * (1 + speed / 70), span = W + L;
        var x = ((l.x * span + dist * l.k) % span) - L, y = Math.round(l.y * H), c = l.white ? "255,255,255," : "77,143,255,";
        g = ctx.createLinearGradient(x, 0, x + L, 0);
        g.addColorStop(0, "rgba(" + c + "0)"); g.addColorStop(0.3, "rgba(" + c + l.a.toFixed(2) + ")"); g.addColorStop(1, "rgba(" + c + "0)");
        ctx.fillStyle = g; ctx.fillRect(x, y, L, l.w);
      }
      // Parado en el arcén: los cuatro intermitentes
      if (broken && (reduce || Math.floor(t / 560) % 2 === 0)) {
        g = ctx.createRadialGradient(W * 0.62, H * 0.42, 0, W * 0.62, H * 0.42, Math.max(W * 0.5, 300));
        g.addColorStop(0, "rgba(255,160,20,.2)"); g.addColorStop(1, "rgba(255,160,20,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
    }

    function frame(t) {
      raf = 0;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      speed += (target - speed) * (1 - Math.exp(-dt * 1.7));
      dist += speed / 3.6 * dt;
      draw(t);
      if (onScreen && !document.hidden && (broken || speed > 0.4 || Math.abs(target - speed) > 0.4)) raf = requestAnimationFrame(frame);
    }
    function kick() {
      if (reduce) { speed = target; if (W) draw(0); return; }
      if (!raf && W) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }

    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(cv);
    else window.addEventListener("resize", resize);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        onScreen = en[en.length - 1].isIntersecting;
        if (onScreen) kick();
      }).observe(cv);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); });

    return {
      speed: function (k) { target = Math.max(0, k); kick(); },
      broken: function (b) { broken = !!b; if (W) draw(performance.now()); kick(); }
    };
  }

  // El logo acompaña como marca de agua en el resto de la web. Se apaga donde ya sale en grande: portada y contacto.
  function initSiteLogo() {
    var marks = [document.querySelector(".cp-head"), document.querySelector(".contact")].filter(Boolean);
    if (!document.querySelector(".site-logo")) return;
    if (!("IntersectionObserver" in window) || !marks.length) { document.body.classList.add("logo-bg"); return; }
    var seen = [];
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { var i = seen.indexOf(e.target); if (e.isIntersecting) { if (i < 0) seen.push(e.target); } else if (i >= 0) seen.splice(i, 1); });
      document.body.classList.toggle("logo-bg", !seen.length);
    });
    marks.forEach(function (m) { io.observe(m); });
  }

  function init() {
    initSiteLogo();
    var sec = document.querySelector("[data-lights]");
    if (!sec) return;
    var cluster = sec.querySelector(".cluster"), panel = sec.querySelector(".light-panel");
    var btns = Array.prototype.slice.call(sec.querySelectorAll("[data-light]"));
    var lamps = Array.prototype.slice.call(sec.querySelectorAll(".tl"));
    var lcdIcon = sec.querySelector("[data-lcd-icon]"), lcdText = sec.querySelector("[data-lcd-text]");
    var out = {
      badge: sec.querySelector("[data-light-badge]"), title: sec.querySelector("[data-light-title]"),
      what: sec.querySelector("[data-light-what]"), now: sec.querySelector("[data-light-now]"),
      check: sec.querySelector("[data-light-check]"), later: sec.querySelector("[data-light-later]")
    };
    var filters = Array.prototype.slice.call(sec.querySelectorAll("[data-filter]"));
    var narrow = window.matchMedia("(max-width: 1000px)");
    var dials = { rpm: sec.querySelector('[data-dial="rpm"]'), kmh: sec.querySelector('[data-dial="kmh"]') };
    var ctxLinks = Array.prototype.slice.call(document.querySelectorAll("[data-wa-ctx]"));
    var simBox = sec.querySelector("[data-sim]"), simGo = sec.querySelector("[data-sim-go]");
    var simBar = sec.querySelector("[data-sim-bar]"), simLabel = sec.querySelector("[data-sim-label]");
    var simEnd = sec.querySelector("[data-sim-end]"), simJump = sec.querySelector("[data-sim-jump]");
    var road = initRoad(sec);
    initHeroVideo();
    var current = "motor", touched = false, state = "idle", timers = [], jitter = 0;

    function needle(name, frac) {
      if (!dials[name]) return;
      frac = Math.max(0, Math.min(1, frac));
      dials[name].style.setProperty("--deg", (-135 + 270 * frac).toFixed(1) + "deg");
    }
    function lamp(id) { return sec.querySelector('.tl[data-light="' + id + '"]'); }

    // Los botones de WhatsApp ya llevan escrito qué luz se ha encendido
    function setContext(d) {
      var msg = waMsg(d), wide = touched && d.e ? msg : GENERIC;
      ctxLinks.forEach(function (a) {
        var m = a.getAttribute("data-wa-ctx") === "panel" ? msg : wide;
        a.setAttribute("data-wa-msg", m);
        a.href = waUrl(m);
      });
    }

    function setFilter(g) {
      filters.forEach(function (o) {
        var on = o.getAttribute("data-filter") === g;
        o.classList.toggle("is-active", on);
        o.setAttribute("aria-pressed", on ? "true" : "false");
      });
      lamps.forEach(function (l) { l.hidden = g !== "all" && l.getAttribute("data-group") !== g; });
    }

    /* ----- Simulador: "¿y si sigo circulando?" ----- */
    function simReset() {
      timers.forEach(clearTimeout); timers = [];
      if (jitter) { clearInterval(jitter); jitter = 0; }
      cluster.classList.remove("is-sim", "is-end");
      sec.classList.remove("is-driving", "is-broken");
      panel.classList.remove("is-alert");
      lamps.forEach(function (l) { l.classList.remove("is-cascade"); });
      if (simBar) { simBar.style.transition = "none"; simBar.style.transform = "scaleX(1)"; }
      if (simEnd) simEnd.hidden = true;
      if (simGo) { simGo.disabled = false; simGo.textContent = "▶ ¿Y si sigo circulando?"; }
      if (simJump) simJump.disabled = false;
      if (simLabel) simLabel.textContent = "Kilómetros sin revisar";
      if (road) road.broken(false);
      state = "idle";
    }

    function simRun() {
      var d = DATA[current];
      if (!d || !d.e || !simBar) return;
      simReset();
      state = "run";
      setFilter("all");
      cluster.classList.add("is-sim");
      sec.classList.add("is-driving");
      simGo.disabled = true; simGo.textContent = "Circulando…";
      if (simJump) simJump.disabled = true;
      void simBar.offsetWidth;
      simBar.style.transition = "transform " + SIM_MS + "ms linear";
      simBar.style.transform = "scaleX(0)";
      // Sigue como si nada: el coche va a su velocidad y el motor empieza a ir a trompicones
      var k0 = Math.max(d.k, 70), r0 = Math.max(d.r, 2.2);
      needle("kmh", k0 / 240); needle("rpm", r0 / 7);
      if (road) road.speed(k0);
      jitter = setInterval(function () { needle("rpm", (r0 + (Math.random() - 0.5) * 1.8) / 7); }, 230);
      // Por el camino se van encendiendo más testigos
      var casc = d.c || [];
      casc.forEach(function (id, i) {
        timers.push(setTimeout(function () {
          var l = lamp(id);
          if (l) l.classList.add("is-cascade");
          lcdText.textContent = "+ " + (DATA[id] ? DATA[id].s : "");
        }, SIM_MS * (i + 1) / (casc.length + 1.6)));
      });
      // En el último tramo el coche se va quedando
      var steps = 5;
      for (var i = 1; i <= steps; i++) (function (i) {
        timers.push(setTimeout(function () {
          var k = k0 * (1 - i / steps);
          needle("kmh", k / 240);
          if (road) road.speed(k);
        }, SIM_MS * (0.55 + 0.45 * i / steps)));
      })(i);
      timers.push(setTimeout(function () { simFinish(d); }, SIM_MS + 150));
    }

    function simFinish(d) {
      if (jitter) { clearInterval(jitter); jitter = 0; }
      state = "end";
      cluster.classList.remove("is-sim");
      cluster.classList.add("is-end");
      cluster.setAttribute("data-level", "stop");
      sec.classList.remove("is-driving");
      sec.classList.add("is-broken");
      panel.classList.add("is-alert");
      lcdIcon.innerHTML = TOW;
      lcdText.textContent = d.e;
      needle("rpm", 0); needle("kmh", 0);
      if (road) { road.speed(0); road.broken(true); }
      simLabel.textContent = "Peor caso · fin del trayecto";
      simGo.disabled = false; simGo.textContent = "↺ Volver a hoy";
      if (simJump) simJump.disabled = false;
      simEnd.hidden = false;
    }

    function simToggle() {
      if (state === "run") return;
      if (state === "end") { simReset(); select(current, false); return; }
      simRun();
    }

    function select(id, animate) {
      var d = DATA[id];
      if (!d) return;
      if (state !== "idle") simReset();
      current = id;
      btns.forEach(function (b) {
        var on = b.getAttribute("data-light") === id;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      cluster.setAttribute("data-level", d.l);
      panel.setAttribute("data-level", d.l);
      var src = sec.querySelector('.tl[data-light="' + id + '"] svg');
      lcdIcon.innerHTML = src ? src.outerHTML : WARN;
      lcdText.textContent = d.v;
      out.badge.textContent = d.v;
      out.title.textContent = d.t;
      out.what.textContent = d.w;
      out.now.textContent = d.n;
      out.check.textContent = d.x;
      if (out.later) out.later.textContent = d.d;
      needle("rpm", d.r / 7);
      needle("kmh", d.k / 240);
      if (road) road.speed(d.k);
      if (simBox) simBox.hidden = !d.e;
      if (simJump) simJump.hidden = !d.e;
      setContext(d);
      if (animate) {
        panel.classList.remove("is-swap"); void panel.offsetWidth; panel.classList.add("is-swap");
      }
    }

    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        touched = true;
        select(b.getAttribute("data-light"), true);
        // En móvil la explicación queda debajo del cuadro: la acercamos
        if (narrow.matches) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    var back = sec.querySelector("[data-light-back]");
    if (back) back.addEventListener("click", function () { cluster.scrollIntoView({ behavior: "smooth", block: "start" }); });

    if (simGo) simGo.addEventListener("click", simToggle);
    if (simJump) simJump.addEventListener("click", function () {
      if (narrow.matches) cluster.scrollIntoView({ behavior: "smooth", block: "start" });
      if (state === "end") simReset();
      // En móvil esperamos a que el cuadro esté a la vista para que se vea desde el principio
      timers.push(setTimeout(simRun, narrow.matches ? 650 : 0));
    });

    // Filtro por color: es lo primero que recuerda quien ha visto la luz
    filters.forEach(function (f) {
      f.addEventListener("click", function () { setFilter(f.getAttribute("data-filter")); });
    });

    // Al terminar la intro el cuadro hace la comprobación de luces, como al dar el contacto
    function bulbCheck() {
      if (state !== "idle") return;
      cluster.classList.add("is-check");
      needle("rpm", 1); needle("kmh", 1);
      var gap = Math.min(110, 1500 / lamps.length);
      lamps.forEach(function (l, i) {
        setTimeout(function () { l.classList.add("is-off"); }, 700 + i * gap);
      });
      setTimeout(function () {
        cluster.classList.remove("is-check");
        lamps.forEach(function (l) { l.classList.remove("is-off"); });
        if (state === "idle") select(current, false);
      }, 700 + lamps.length * gap + 250);
    }
    var splash = document.querySelector(".splash");
    if (splash && !splash.classList.contains("is-done")) {
      // La intro dura 1,5 s y se puede saltar: la comprobación de luces empieza cuando se va
      var checked = false, check = function () { if (!checked) { checked = true; setTimeout(bulbCheck, 150); } };
      document.addEventListener("dbcn:intro-done", check);
      setTimeout(check, 1700);
    } else setTimeout(bulbCheck, 300);

    // Si deja la cita pedida desde aquí, ya lleva apuntado lo que ha elegido
    var book = sec.querySelector("[data-light-book]");
    if (book) book.addEventListener("click", function () {
      var ta = document.querySelector('#book-form textarea[name="problema"]');
      var d = DATA[current];
      if (ta && d && !ta.value.trim()) ta.value = (d.kind === "l" ? "Testigo encendido: " : "") + d.t + ".";
    });

    select(current, false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
