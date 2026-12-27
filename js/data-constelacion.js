/* ==========================================================================
   CONSTELACIÓN ALMA — DATOS CURADOS
   78 Arcanos de Tarot, Mentores, Ritos, Prompts Estoicos, Biblioteca & Carta Natal.
   ========================================================================== */

function buildFullTarotDeck() {
  const majors = [
    { id: "M0", num: "0", name: "El Loco", suit: "Arcano Mayor", keyword: "Salto de fe, inicio puro, libertad sin miedo" },
    { id: "M1", num: "I", name: "El Mago", suit: "Arcano Mayor", keyword: "Voluntad, manifestación, unir ciencia y espíritu" },
    { id: "M2", num: "II", name: "La Suma Sacerdotisa", suit: "Arcano Mayor", keyword: "Silencio, intuición profunda, misterio velado" },
    { id: "M3", num: "III", name: "La Emperatriz", suit: "Arcano Mayor", keyword: "Fertilidad, belleza viva, abundancia creativa" },
    { id: "M4", num: "IV", name: "El Emperador", suit: "Arcano Mayor", keyword: "Estructura, soberanía, orden y límite firme" },
    { id: "M5", num: "V", name: "El Hierofante", suit: "Arcano Mayor", keyword: "Tradición, mentoría, transmisión de sabiduría" },
    { id: "M6", num: "VI", name: "Los Enamorados", suit: "Arcano Mayor", keyword: "Elección del corazón, unión, alineación de valores" },
    { id: "M7", num: "VII", name: "El Carro", suit: "Arcano Mayor", keyword: "Dirección, autodominio de fuerzas opuestas, avance" },
    { id: "M8", num: "VIII", name: "La Fuerza", suit: "Arcano Mayor", keyword: "Templanza suave, coraje sereno, domar el instinto" },
    { id: "M9", num: "IX", name: "El Ermitaño", suit: "Arcano Mayor", keyword: "Retiro interior, lámpara propia, búsqueda de verdad" },
    { id: "M10", num: "X", name: "La Rueda de la Fortuna", suit: "Arcano Mayor", keyword: "Ciclos del cosmos, cambio inevitable, destino" },
    { id: "M11", num: "XI", name: "La Justicia", suit: "Arcano Mayor", keyword: "Equilibrio, verdad desnuda, causa y efecto" },
    { id: "M12", num: "XII", name: "El Colgado", suit: "Arcano Mayor", keyword: "Pausa sagrada, cambiar de perspectiva, soltar control" },
    { id: "M13", num: "XIII", name: "La Muerte", suit: "Arcano Mayor", keyword: "Transformación profunda, fin de ciclo, renacimiento" },
    { id: "M14", num: "XIV", name: "La Templanza", suit: "Arcano Mayor", keyword: "Alquimia, medida justa, armonía entre opuestos" },
    { id: "M15", num: "XV", name: "El Diablo", suit: "Arcano Mayor", keyword: "Apegos, sombra, cadenas ilusorias que puedes soltar" },
    { id: "M16", num: "XVI", name: "La Torre", suit: "Arcano Mayor", keyword: "Caída de falsas estructuras, revelación súbita" },
    { id: "M17", num: "XVII", name: "La Estrella", suit: "Arcano Mayor", keyword: "Esperanza, guía celeste, sanación y claridad" },
    { id: "M18", num: "XVIII", name: "La Luna", suit: "Arcano Mayor", keyword: "Inconsciente, sueños, caminar en la niebla" },
    { id: "M19", num: "XIX", name: "El Sol", suit: "Arcano Mayor", keyword: "Vitalidad, alegría lúcida, verdad iluminada" },
    { id: "M20", num: "XX", name: "El Juicio", suit: "Arcano Mayor", keyword: "Despertar, llamado interior, reconciliación" },
    { id: "M21", num: "XXI", name: "El Mundo", suit: "Arcano Mayor", keyword: "Integración, plenitud de ciclo, totalidad cósmica" }
  ];

  const suits = [
    { key: "Bastos", elem: "Fuego · Voluntad y acción" },
    { key: "Copas", elem: "Agua · Emoción, vínculo e intuición" },
    { key: "Espadas", elem: "Aire · Mente, verdad y claridad" },
    { key: "Oros", elem: "Tierra · Materia, cuerpo y legado" }
  ];
  const ranks = [
    { n: "As", k: "Semilla pura y nuevo potencial" },
    { n: "Dos", k: "Dualidad, decisión y equilibrio" },
    { n: "Tres", k: "Expansión, expresión y fruto inicial" },
    { n: "Cuatro", k: "Estabilidad, pausa y estructura" },
    { n: "Cinco", k: "Fricción, prueba y aprendizaje" },
    { n: "Seis", k: "Armonía, tránsito y reciprocidad" },
    { n: "Siete", k: "Evaluación, coraje y discernimiento" },
    { n: "Ocho", k: "Movimiento, maestría o liberación" },
    { n: "Nueve", k: "Culminación interior y resiliencia" },
    { n: "Diez", k: "Cierre de ciclo y plenitud" },
    { n: "Sota", k: "Curiosidad, mensaje y aprendiz" },
    { n: "Caballero", k: "Impulso, búsqueda y movimiento" },
    { n: "Reina", k: "Madurez receptiva y sabiduría encarnada" },
    { n: "Rey", k: "Soberanía, dominio y dirección" }
  ];

  const minors = [];
  suits.forEach(s => {
    ranks.forEach((r, idx) => {
      minors.push({
        id: `${s.key[0]}${idx + 1}`,
        num: r.n,
        name: `${r.n} de ${s.key}`,
        suit: s.key,
        keyword: `${r.k} (${s.elem})`
      });
    });
  });

  return [...majors, ...minors];
}

const CONSTELACION_DATA = {
  tarotDeck: buildFullTarotDeck(),

  meditationPresets: [
    { id: "shamatha", name: "Shamatha (Anclaje)", mentor: "Lama Rinchen", mins: 15, mode: "calm", desc: "Observa el roce del aire en las fosas nasales. Vuelve con amabilidad cada vez que te distraigas." },
    { id: "conciencia", name: "Conciencia Abierta", mentor: "Mingyur Rinpoche", mins: 12, mode: "calm", desc: "Usa los sonidos y sensaciones como soporte de presencia sin luchar contra el mono mental." },
    { id: "zazen", name: "Zazen (Shikantaza)", mentor: "Dokushô Villalba", mins: 20, mode: "calm", desc: "Solo sentarse: espalda recta, mirada suave a 45° y respiración silenciosa desde el vientre." },
    { id: "box", name: "Box Breathing 4·4·4·4", mentor: "Calma Somática", mins: 5, mode: "box", desc: "4s inhala · 4s retén · 4s exhala · 4s vacío. Regulación inmediata del sistema nervioso." }
  ],

  seedHonorPrinciples: [
    { id: "h-1", text: "Cumplir mi palabra: lo que prometo a otros o a mí mismo, se hace." },
    { id: "h-2", text: "No reaccionar en caliente: respirar y aplicar la pausa antes de responder." },
    { id: "h-3", text: "Hablar con verdad limpia, sin exageraciones ni excusas." },
    { id: "h-4", text: "Sostener la templanza y la sobriedad frente a impulsos momentáneos." },
    { id: "h-5", text: "Cuidar mi mente y mi cuerpo con disciplina silenciosa cada día." }
  ],

  stoicPrompts: [
    { quote: "No nos perturban las cosas, sino las opiniones que tenemos sobre ellas.", author: "Epícteto", prompt: "¿Qué hecho de hoy estás exagerando con tu interpretación?" },
    { quote: "Si algo externo te causa pena, está en tu mano borrar tu juicio sobre ello.", author: "Marco Aurelio", prompt: "¿Qué puedes soltar ahora mismo porque no depende de ti?" },
    { quote: "Sufrimos más en la imaginación que en la realidad.", author: "Séneca", prompt: "¿Qué escenario futuro temes hoy que todavía no existe?" },
    { quote: "No gastes más tiempo discutiendo cómo debe ser un buen hombre. Sé uno.", author: "Marco Aurelio", prompt: "¿Qué acción concreta y silenciosa te alinea con tu virtud hoy?" },
    { quote: "La riqueza no consiste en tener grandes posesiones, sino en tener pocas necesidades.", author: "Epícteto", prompt: "¿Qué deseo innecesario puedes soltar hoy para ganar paz?" },
    { quote: "El mayor remedio para la ira es la dilación.", author: "Séneca", prompt: "¿Dónde te conviene elegir el silencio y la calma antes que el impulso?" },
    { quote: "La tranquilidad perfecta consiste en el buen orden de la mente, tu propio reino.", author: "Marco Aurelio", prompt: "¿Qué pensamiento desordenado puedes poner en su sitio hoy?" }
  ],

  seedQuestions: [
    {
      id: "q-sentido",
      question: "¿Cuál es el significado profundo de estar aquí en esta vida y en este tiempo?",
      theme: "Propósito & Existencia",
      createdAt: "2026-12-25",
      echoes: [
        {
          id: "e-1",
          date: "2026-12-25",
          source: "Intuición",
          text: "Semilla inicial: no busco una respuesta cerrada ni un dogma, sino ir reuniendo pistas reales desde mis lecturas, ritos, sueños y maestros."
        }
      ]
    },
    {
      id: "q-ambicion-desapego",
      question: "¿Cómo conciliar la ambición constructiva en el mundo con el desapego interior?",
      theme: "Acción & Vacuidad",
      createdAt: "2026-12-25",
      echoes: [
        {
          id: "e-2",
          date: "2026-12-25",
          source: "Marco Aurelio",
          text: "Actuar con excelencia y diligencia como deber humano, pero sin atar la paz del alma al resultado externo."
        }
      ]
    }
  ],

  mentors: [
    {
      id: "lama_rinchen",
      name: "Lama Rinchen Gyaltsen",
      icon: "☸️",
      status: "Vivo · Canal Activo",
      tradition: "Budismo Tibetano (Sakya / Paramita)",
      channelName: "YouTube: Paramita (@Paramitaorg)",
      channelUrl: "https://www.youtube.com/@Paramitaorg",
      webUrl: "https://www.paramita.org",
      quote: "Entrenar la mente no es obligarla al silencio por la fuerza, sino cambiar radicalmente la relación con lo que surge en ella.",
      lessons: [
        {
          id: "rinchen-1",
          title: "Shamatha: Domesticar el caballo salvaje de la mente",
          summary: "La mente se estabiliza con espacio, anclaje táctil en la respiración y paciencia, nunca reprimiendo pensamientos.",
          practice: "15 min observando el roce del aire en las fosas nasales; celebrar el instante en que notas una distracción y volver con amabilidad."
        },
        {
          id: "rinchen-2",
          title: "Antídoto contra la ira: La pausa de tres respiraciones",
          summary: "La ira quema primero a quien la sostiene. Detectar la alarma física antes de responder devuelve la soberanía.",
          practice: "Ante una provocación, nombrar la sensación corporal ('hay tensión') y exhalar 3 veces antes de hablar o escribir."
        }
      ]
    },
    {
      id: "mingyur_rinpoche",
      name: "Yongey Mingyur Rinpoche",
      icon: "🏔️",
      status: "Vivo · Canal Activo",
      tradition: "Tergar · Neurociencia & Conciencia Abierta",
      channelName: "YouTube: Tergar en español",
      channelUrl: "https://www.youtube.com/@tergarespanol",
      webUrl: "https://espanol.tergar.org",
      quote: "El mono de la mente nunca se calmará si le ordenas que se calle. Dale un trabajo: observar la respiración o escuchar los sonidos.",
      lessons: [
        {
          id: "mingyur-1",
          title: "Hacerte amigo del mono de la mente",
          summary: "Cualquier estímulo (sonidos, sensaciones, pensamientos) puede ser soporte de conciencia en vez de un obstáculo.",
          practice: "Poco tiempo, muchas veces: 3 minutos de atención a los sonidos ambientales sin juzgarlos."
        },
        {
          id: "mingyur-2",
          title: "Meditar con la ansiedad y el miedo",
          summary: "La conciencia es el cielo; la ansiedad es solo una tormenta pasajera que nunca daña al cielo.",
          practice: "Dar la bienvenida a la sensación física en el pecho con curiosidad científica ('hola ansiedad, ¿qué vienes a enseñar?')."
        }
      ]
    },
    {
      id: "marco_aurelio",
      name: "Marco Aurelio",
      icon: "🏛️",
      status: "Maestro Clásico · Stoa",
      tradition: "Estoicismo Romano (Meditaciones)",
      channelName: "Códice: Meditaciones",
      channelUrl: "",
      webUrl: "",
      quote: "En ningún lugar encuentra el hombre un retiro más tranquilo y libre de preocupaciones que en su propia alma.",
      lessons: [
        {
          id: "marcus-1",
          title: "La Ciudadela Interior (Libro IV.3)",
          summary: "Las cosas externas no tocan el alma; toda perturbación nace de nuestro juicio sobre ellas.",
          practice: "Describir un hecho perturbador sin adjetivos dramáticos y aplicar la dicotomía del control."
        },
        {
          id: "marcus-2",
          title: "La Vista desde Arriba (Libro IX.30)",
          summary: "Elevar la mirada a escala cósmica disuelve la vanidad y la angustia de los agravios pequeños.",
          practice: "Visualizar la ciudad, el planeta y la inmensidad del tiempo para recuperar perspectiva y ligereza."
        }
      ]
    },
    {
      id: "eckhart_tolle",
      name: "Eckhart Tolle",
      icon: "🕯️",
      status: "Vivo · Canal Activo",
      tradition: "Presencia & No-Dualidad",
      channelName: "YouTube: Eckhart Tolle en Español",
      channelUrl: "https://www.youtube.com/@eckhartolles",
      webUrl: "https://www.eckharttolle.com",
      quote: "La causa principal del sufrimiento nunca es la situación en sí, sino tus pensamientos sobre ella.",
      lessons: [
        {
          id: "tolle-1",
          title: "Habitar el Cuerpo Interior",
          summary: "Sentir el campo energético vivo de manos y pecho apaga el bucle de sobrepensamiento en segundos.",
          practice: "Cerrar los ojos y sentir la vida en las manos sin moverlas; mantener un 10% de atención en el cuerpo durante el día."
        }
      ]
    },
    {
      id: "dokusho_villalba",
      name: "Dokushô Villalba",
      icon: "🪷",
      status: "Vivo · Canal Activo",
      tradition: "Budismo Soto Zen (Templo Luz Serena)",
      channelName: "YouTube: Comunidad Budista Soto Zen",
      channelUrl: "https://www.youtube.com/@ComunidadBudistaSotoZen",
      webUrl: "https://sotozen.es",
      quote: "Zazen no es una técnica para llegar a ninguna parte; es reposar en tu verdadera naturaleza aquí y ahora.",
      lessons: [
        {
          id: "dokusho-1",
          title: "Shikantaza: El arte de solo sentarse",
          summary: "Sentarse sin afán de lucro (Mushotoku). La postura erguida alinea cuerpo y respiración de forma natural.",
          practice: "20 min de postura recta, mudra cósmico y mirada suave a 45 grados hacia el suelo."
        }
      ]
    }
  ],

  rites: [
    {
      id: "navajo",
      icon: "🦅",
      title: "Rito Navajo Diné: Hózhó",
      origin: "Pueblo Diné · Cuatro Montañas Sagradas",
      essence: "Restablecer la belleza, salud mental y armonía cósmica (Hózhó) respirando el Viento Sagrado (Níłch'i).",
      elements: ["Salvia blanca, cedro o enebro", "Pizca de harina de maíz", "Mirada hacia el Este al alba"],
      steps: [
        "Saludo al Alba: 4 respiraciones profundas mirando al Este.",
        "Sahumado somático: humo hacia ojos (claridad), oídos (verdad), boca (sobriedad) y cuerpo.",
        "Plegaria del Canto de la Noche: 'Belleza ante mí, detrás de mí, debajo y encima de mí'.",
        "Sellar con un vaso de agua fresca y una intención clara."
      ]
    },
    {
      id: "andino",
      icon: "🏔️",
      title: "Rito Andino Quechua: Ayni",
      origin: "Los Andes · Pachamama & Apus",
      essence: "Reciprocidad sagrada (Ayni): entregar a la tierra lo que pesa y recibir la firmeza de la cordillera.",
      elements: ["Kintu de 3 hojas sanas (laurel, romero o menta)", "Pizca de granos", "Palo Santo o copal", "Tierra viva o árbol"],
      steps: [
        "Armar el Kintu con 3 hojas (Hanan Pacha, Kay Pacha, Uku Pacha).",
        "Phukuy: soplar suavemente tres veces desde el corazón transfiriendo gratitud e intención.",
        "Entregar las hojas a la tierra cubriéndolas con respeto.",
        "Sahumar con Palo Santo y tocar la tierra con la palma derecha."
      ]
    },
    {
      id: "amazonico",
      icon: "🌿",
      title: "Rito Vegetalista Amazónico",
      origin: "Cuenca Amazónica · Purga Floral & Dieta",
      essence: "Limpieza somática de niebla mental y apertura de un ciclo de sobriedad y agudeza interior.",
      elements: ["Agua fresca con hierbas maceradas (romero, albahaca, menta, limón)", "Vela natural", "Vaso de agua pura"],
      steps: [
        "Macerar las hierbas en agua fresca con las manos hasta liberar su aroma.",
        "Lavado facial, nuca y coronilla para despejar el pensamiento.",
        "Encender la vela y declarar la intención de claridad y protección.",
        "Beber el vaso de agua pura en silencio."
      ]
    },
    {
      id: "jaguar",
      icon: "🐆",
      title: "Rito del Fuego Nuevo",
      origin: "Espejo de Tezcatlipoca & Estoicismo",
      essence: "Transmutación de la sombra en lucidez: morir a la dispersión y encender la voluntad serena.",
      elements: ["Vela en el altar", "Cuaderno o pregunta del cosmos abierta", "Infusión caliente"],
      steps: [
        "Encender el fuego con respiración cuadrada (4-4-4-4).",
        "Mirar con honestidad en el espejo de obsidiana qué hábito o miedo queda atrás.",
        "Escribir una sola verdad innegociable en tu cuaderno.",
        "Cerrar con un toque de campana 432 Hz."
      ]
    }
  ],

  books: [
    { id: "b-1", title: "Meditaciones", author: "Marco Aurelio", category: "Estoicismo", desc: "Disciplina interior, virtud y la ciudadela del alma." },
    { id: "b-2", title: "Cartas a Lucilio", author: "Séneca", category: "Estoicismo", desc: "Epístolas sobre el tiempo, la muerte y el autodominio." },
    { id: "b-3", title: "Manual para la Vida (Enquiridión)", author: "Epícteto", category: "Estoicismo", desc: "Guía práctica de la dicotomía del control." },
    { id: "b-4", title: "La alegría de vivir", author: "Yongey Mingyur Rinpoche", category: "Contemplación", desc: "Neurociencia y sabiduría tibetana para entrenar la mente." },
    { id: "b-5", title: "El poder del ahora", author: "Eckhart Tolle", category: "Contemplación", desc: "Desidentificación de la mente pensante y presencia viva." },
    { id: "b-6", title: "El milagro de mindfulness", author: "Thich Nhat Hanh", category: "Contemplación", desc: "Atención plena en la respiración y lo cotidiano." },
    { id: "b-7", title: "Los Cuatro Acuerdos", author: "Don Miguel Ruiz", category: "Sabiduría Ancestral", desc: "Impecabilidad de la palabra y libertad interior tolteca." },
    { id: "b-8", title: "Recuerdos, sueños, pensamientos", author: "Carl Gustav Jung", category: "Psicología Profunda", desc: "Arquetipos, sombra e individuación del alma." },
    { id: "b-9", title: "El hombre en busca de sentido", author: "Viktor Frankl", category: "Sentido", desc: "Logoterapia y libertad última frente al sufrimiento." }
  ],

  natalPlanets: [
    { symbol: "☉", name: "Sol", sign: "Aries", deg: 3, color: "#F5D06B" },
    { symbol: "♂", name: "Marte", sign: "Aries", deg: 8, color: "#E86A5A" },
    { symbol: "♄", name: "Saturno", sign: "Aries", deg: 0, color: "#C5B49A" },
    { symbol: "☽", name: "Luna", sign: "Tauro", deg: 48, color: "#DCE6F8" },
    { symbol: "☿", name: "Mercurio", sign: "Piscis", deg: 348, color: "#88D4C8" },
    { symbol: "♆", name: "Neptuno", sign: "Capricornio", deg: 297, color: "#7AA4E8" }
  ],

  natalHighlights: [
    { label: "Sol & Marte en Aries (Casa X)", detail: "Fuego de vocación pública, iniciativa pionera y construcción con propósito." },
    { label: "Luna en Tauro (Exaltada)", detail: "Anclaje terrenal, necesidad de belleza tangible, calma sensorial y constancia." },
    { label: "Neptuno en Capricornio (Casa VIII)", detail: "Espiritualidad concreta: lo sagrado se revela en la montaña, el orden del cosmos y la memoria ancestral." },
    { label: "Primer Retorno de Saturno (2026)", detail: "Rito de paso de los 30 años: soltar lo accesorio y consolidar tu arquitectura interior y tu legado." }
  ]
};
