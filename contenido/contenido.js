/* =====================================================================
   ISAENMISA · CONTENIDO DE LA WEB
   ---------------------------------------------------------------------
   Este es el ÚNICO archivo que necesitas tocar para cambiar textos,
   fotos, proyectos, vídeos, categorías y datos de contacto.

   Puedes editarlo de dos formas:
   1) Con el editor visual: abre  admin.html  en el navegador.
   2) A mano, con cualquier editor de texto (respeta comillas y comas).

   CONVENCIONES
   - Un texto entre corchetes, p. ej. "[Pendiente: …]", se muestra en la
     web marcado como contenido pendiente. Sustitúyelo por tu texto.
   - Imágenes: { archivo, movil, ancho, alto, alt, pie }
       archivo -> ruta a la foto grande (ej. "img/proyectos/mi-foto.webp")
       movil   -> versión ligera opcional para móvil (ej. "...-900.webp")
       ancho/alto -> tamaño original en píxeles (mantiene la proporción)
       Si "archivo" está vacío se dibuja un MARCADOR DE POSICIÓN.
   - Vídeos: { url, titulo }  -> YouTube, Vimeo o archivo .mp4/.webm
   ===================================================================== */

window.CONTENIDO = {
  "sitio": {
    "nombre": "Isa Cuadros",
    "marca": "ISAENMISA",
    "dominio": "https://isaenmisa.com",
    "tituloSEO": "Isa Cuadros · @isaenmisa — Realización, fotografía y experimentación visual",
    "descripcionSEO": "Archivo visual de Isa Cuadros (@isaenmisa), creadora audiovisual en Granada: realización, fotografía, edición y experimentación visual entre el cine, la cultura alternativa y los eventos.",
    "profesion": "Creadora audiovisual",
    "especialidades": ["Realización", "Fotografía", "Edición", "Experimentación visual"],
    "anio": "2026"
  },

  "inicio": {
    "titular": "El creador con estilo propio es irremplazable",
    "presentacion": "Hola. Soy una creadora visual y persona multifacética, con un gran interés por el arte y el mundo audiovisual.",
    "pilares": ["Documental", "Cinematográfico", "Experimental"],
    "cinta": ["Realización", "Fotografía", "Edición", "Experimentación visual", "Cine", "Cultura alternativa", "Eventos"],
    "botonArchivo": "Entrar al archivo visual",
    "imagenPortada": { "archivo": "", "movil": "", "ancho": 1920, "alto": 1080, "alt": "Imagen o fotograma protagonista de la portada", "pie": "[Pendiente: imagen o fotograma protagonista]" },
    "videoPortada": { "url": "", "titulo": "" }
  },

  "sobreMi": {
    "titular": "Sobre mí",
    "entradilla": "Soy Isa. Una creadora visual y persona multifacética, con un gran interés por el arte y el mundo audiovisual.",
    "retrato": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "Retrato de Isa Cuadros", "pie": "[Pendiente: retrato · crédito de la foto]" },
    "texto": [
      "Tengo formación específica en Realización Audiovisual y Producción Creativa. Me muevo entre la imagen, el cine y la experimentación visual. Me fascina participar en proyectos que me permitan explorar nuevas formas de expresión, desde la cámara y la edición hasta la dirección artística y la producción. Disfruto especialmente de los procesos creativos, de observar lo que muchas veces pasa desapercibido y de encontrar una identidad visual propia para cada proyecto."
    ],
    "pilares": [
      { "nombre": "Documental", "texto": "[Pendiente: qué significa para ti lo documental.]" },
      { "nombre": "Cinematográfico", "texto": "[Pendiente: tu relación con el lenguaje del cine.]" },
      { "nombre": "Experimental", "texto": "[Pendiente: cómo experimentas con la imagen.]" }
    ],
    "formacion": [
      { "anio": "[Año]", "titulo": "[Pendiente: título o curso]", "lugar": "[Centro · ciudad]" },
      { "anio": "[Año]", "titulo": "[Pendiente: título o curso]", "lugar": "[Centro · ciudad]" }
    ],
    "intereses": ["[Pendiente: interés o influencia]", "[Pendiente: interés o influencia]", "[Pendiente: interés o influencia]"],
    "filosofia": "[Pendiente: tu filosofía creativa en una o dos frases.]",
    "fotos": [
      { "archivo": "", "movil": "", "ancho": 1600, "alto": 1067, "alt": "", "pie": "[Pendiente: foto de proceso o rodaje]" },
      { "archivo": "", "movil": "", "ancho": 1200, "alto": 1600, "alt": "", "pie": "[Pendiente: foto de proceso o rodaje]" }
    ]
  },

  "categorias": [
    { "id": "events", "nombre": "EVENTS", "descripcion": "Conciertos, festivales, eventos culturales y música.",
      "portada": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" } },
    { "id": "photography", "nombre": "PHOTOGRAPHY", "descripcion": "Fotografía documental, retratos y fotografía personal.",
      "portada": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" } },
    { "id": "film", "nombre": "FILM", "descripcion": "Cortometrajes, videoclips, piezas audiovisuales y proyectos cinematográficos.",
      "portada": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" } },
    { "id": "art-direction", "nombre": "ART DIRECTION", "descripcion": "Dirección de arte, experimentación visual y proyectos creativos.",
      "portada": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" } }
  ],

  "proyectos": [
    {
      "id": "proyecto-events-01", "categoria": "events", "destacado": true, "formato": "grande",
      "titulo": "[Título del proyecto]", "fecha": "[Fecha]", "lugar": "[Lugar]", "rol": "[Tu rol]",
      "resumen": "[Pendiente: una línea que resuma el proyecto.]",
      "descripcion": ["[Pendiente: describe el proyecto, el contexto y el enfoque.]"],
      "portada": { "archivo": "", "movil": "", "ancho": 1600, "alto": 1067, "alt": "", "pie": "" },
      "galeria": [
        { "archivo": "", "movil": "", "ancho": 1600, "alto": 1067, "alt": "", "pie": "" },
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" },
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" }
      ],
      "videos": [],
      "creditos": [{ "rol": "[Rol]", "nombre": "[Nombre]" }],
      "enlaces": []
    },
    {
      "id": "proyecto-photography-01", "categoria": "photography", "destacado": true, "formato": "mediano",
      "titulo": "[Título del proyecto]", "fecha": "[Fecha]", "lugar": "[Lugar]", "rol": "[Tu rol]",
      "resumen": "[Pendiente: una línea que resuma el proyecto.]",
      "descripcion": ["[Pendiente: describe el proyecto, el contexto y el enfoque.]"],
      "portada": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" },
      "galeria": [
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" },
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" },
        { "archivo": "", "movil": "", "ancho": 1600, "alto": 1067, "alt": "", "pie": "" },
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" }
      ],
      "videos": [],
      "creditos": [{ "rol": "[Rol]", "nombre": "[Nombre]" }],
      "enlaces": []
    },
    {
      "id": "proyecto-film-01", "categoria": "film", "destacado": true, "formato": "ancho",
      "titulo": "[Título del proyecto]", "fecha": "[Fecha]", "lugar": "[Lugar]", "rol": "[Tu rol]",
      "resumen": "[Pendiente: una línea que resuma el proyecto.]",
      "descripcion": ["[Pendiente: sinopsis, formato, duración y contexto de la pieza.]"],
      "portada": { "archivo": "", "movil": "", "ancho": 1920, "alto": 817, "alt": "", "pie": "" },
      "galeria": [
        { "archivo": "", "movil": "", "ancho": 1920, "alto": 817, "alt": "", "pie": "[Fotograma]" },
        { "archivo": "", "movil": "", "ancho": 1920, "alto": 817, "alt": "", "pie": "[Fotograma]" }
      ],
      "videos": [{ "url": "", "titulo": "[Pendiente: enlace de YouTube o Vimeo]" }],
      "creditos": [{ "rol": "Dirección", "nombre": "[Nombre]" }, { "rol": "[Rol]", "nombre": "[Nombre]" }],
      "enlaces": []
    },
    {
      "id": "proyecto-art-direction-01", "categoria": "art-direction", "destacado": false, "formato": "mediano",
      "titulo": "[Título del proyecto]", "fecha": "[Fecha]", "lugar": "[Lugar]", "rol": "[Tu rol]",
      "resumen": "[Pendiente: una línea que resuma el proyecto.]",
      "descripcion": ["[Pendiente: describe el concepto y el proceso.]"],
      "portada": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1200, "alt": "", "pie": "" },
      "galeria": [
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1200, "alt": "", "pie": "" },
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" }
      ],
      "videos": [],
      "creditos": [{ "rol": "[Rol]", "nombre": "[Nombre]" }],
      "enlaces": []
    },
    {
      "id": "proyecto-events-02", "categoria": "events", "destacado": false, "formato": "pequeno",
      "titulo": "[Título del proyecto]", "fecha": "[Fecha]", "lugar": "[Lugar]", "rol": "[Tu rol]",
      "resumen": "[Pendiente: una línea que resuma el proyecto.]",
      "descripcion": ["[Pendiente: describe el proyecto.]"],
      "portada": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" },
      "galeria": [
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" },
        { "archivo": "", "movil": "", "ancho": 1600, "alto": 1067, "alt": "", "pie": "" }
      ],
      "videos": [],
      "creditos": [{ "rol": "[Rol]", "nombre": "[Nombre]" }],
      "enlaces": []
    },
    {
      "id": "proyecto-photography-02", "categoria": "photography", "destacado": false, "formato": "pequeno",
      "titulo": "[Título del proyecto]", "fecha": "[Fecha]", "lugar": "[Lugar]", "rol": "[Tu rol]",
      "resumen": "[Pendiente: una línea que resuma el proyecto.]",
      "descripcion": ["[Pendiente: describe el proyecto.]"],
      "portada": { "archivo": "", "movil": "", "ancho": 1600, "alto": 1067, "alt": "", "pie": "" },
      "galeria": [
        { "archivo": "", "movil": "", "ancho": 1600, "alto": 1067, "alt": "", "pie": "" },
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" }
      ],
      "videos": [],
      "creditos": [{ "rol": "[Rol]", "nombre": "[Nombre]" }],
      "enlaces": []
    },
    {
      "id": "proyecto-film-02", "categoria": "film", "destacado": false, "formato": "mediano",
      "titulo": "[Título del proyecto]", "fecha": "[Fecha]", "lugar": "[Lugar]", "rol": "[Tu rol]",
      "resumen": "[Pendiente: videoclip, pieza o cortometraje.]",
      "descripcion": ["[Pendiente: describe la pieza.]"],
      "portada": { "archivo": "", "movil": "", "ancho": 1920, "alto": 1080, "alt": "", "pie": "" },
      "galeria": [
        { "archivo": "", "movil": "", "ancho": 1920, "alto": 1080, "alt": "", "pie": "[Fotograma]" }
      ],
      "videos": [{ "url": "", "titulo": "[Pendiente: enlace de YouTube o Vimeo]" }],
      "creditos": [{ "rol": "[Rol]", "nombre": "[Nombre]" }],
      "enlaces": []
    },
    {
      "id": "proyecto-art-direction-02", "categoria": "art-direction", "destacado": false, "formato": "pequeno",
      "titulo": "[Título del proyecto]", "fecha": "[Fecha]", "lugar": "[Lugar]", "rol": "[Tu rol]",
      "resumen": "[Pendiente: una línea que resuma el proyecto.]",
      "descripcion": ["[Pendiente: describe el concepto y el proceso.]"],
      "portada": { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" },
      "galeria": [
        { "archivo": "", "movil": "", "ancho": 1200, "alto": 1500, "alt": "", "pie": "" }
      ],
      "videos": [],
      "creditos": [{ "rol": "[Rol]", "nombre": "[Nombre]" }],
      "enlaces": []
    }
  ],

  "aplicaciones": {
    "titular": "Aplicaciones",
    "subtitular": "y herramientas",
    "grupos": [
      {
        "nombre": "Adobe y postproducción",
        "herramientas": [
          {
            "nombre": "Adobe Premiere Pro",
            "logo": "assets/aplicaciones/adobepremierepro.svg",
            "nivel": "Experto",
            "descripcion": "Montaje y edición de vídeo: ordenar el material, construir el ritmo y llegar al corte final."
          },
          {
            "nombre": "Adobe After Effects",
            "logo": "assets/aplicaciones/adobeaftereffects.svg",
            "nivel": "Moderado",
            "descripcion": "Composición y animación: grafismos, títulos y efectos visuales sobre la imagen."
          },
          {
            "nombre": "Adobe Photoshop",
            "logo": "assets/aplicaciones/adobephotoshop.svg",
            "nivel": "Avanzado",
            "descripcion": "Retoque y manipulación de imagen, fotomontaje y preparación de piezas gráficas."
          },
          {
            "nombre": "Adobe Lightroom",
            "logo": "assets/aplicaciones/adobelightroom.svg",
            "nivel": "Experto",
            "descripcion": "Revelado, corrección de color y organización de sesiones fotográficas."
          },
          {
            "nombre": "DaVinci Resolve",
            "logo": "assets/aplicaciones/davinciresolve.svg",
            "nivel": "Moderado",
            "descripcion": "Etalonaje y corrección de color del material de vídeo, también edición."
          },
          {
            "nombre": "Adobe Audition",
            "logo": "assets/aplicaciones/adobeaudition.svg",
            "nivel": "Moderado",
            "descripcion": "Edición y limpieza de audio, voces y sonido para piezas audiovisuales."
          },
          {
            "nombre": "Adobe Media Encoder",
            "logo": "assets/aplicaciones/adobemediaencoder.svg",
            "nivel": "Avanzado",
            "descripcion": "Exportación y conversión de vídeo a los formatos y códecs de cada entrega."
          }
        ]
      },
      {
        "nombre": "Diseño y productividad",
        "herramientas": [
          {
            "nombre": "Canva",
            "logo": "assets/aplicaciones/canva.svg",
            "nivel": "Experto",
            "descripcion": "Diseño ágil de piezas gráficas, presentaciones y contenido para redes."
          },
          {
            "nombre": "Google Sheets",
            "logo": "assets/aplicaciones/googlesheets.svg",
            "nivel": "Experto",
            "descripcion": "Hojas de cálculo para planificar rodajes, calendarios, presupuestos y listados."
          },
          {
            "nombre": "Google Drive",
            "logo": "assets/aplicaciones/googledrive.svg",
            "nivel": "Experto",
            "descripcion": "Almacenamiento, organización y entrega de archivos compartidos con equipos y clientes."
          }
        ]
      },
      {
        "nombre": "Inteligencia artificial y generación creativa",
        "herramientas": [
          {
            "nombre": "Claude AI",
            "logo": "assets/aplicaciones/claude.svg",
            "nivel": "Avanzado",
            "descripcion": "Asistente de IA para escribir, ordenar ideas, desarrollar guiones y planificar proyectos."
          },
          {
            "nombre": "Google MediaPipe",
            "logo": "assets/aplicaciones/mediapipe.svg",
            "nivel": "Moderado",
            "descripcion": "Visión artificial en tiempo real (manos, cuerpo y rostro) para piezas interactivas y experimentales."
          },
          {
            "nombre": "Google Flow",
            "logo": "assets/aplicaciones/googleflow.svg",
            "nivel": "Avanzado",
            "descripcion": "Generación de vídeo con IA para explorar ideas visuales, escenas y storyboards."
          }
        ]
      }
    ]
  },
  "contacto": {
    "titular": "Hablemos",
    "bienvenida": "Si tienes una historia que contar, un concierto que documentar o quieres que participe en tu rodaje, escríbeme. Me interesa.",
    "email": "hola@isaenmisa.com",
    "telefono": "+34 722 190 020",
    "instagram": "isaenmisa",
    "ubicacion": "Granada, España",
    "vimeo": "",
    "youtube": "",
    "formulario": {
      "endpoint": "",
      "tipos": ["Evento o concierto", "Fotografía", "Vídeo / film", "Dirección de arte", "Colaboración artística", "Otro"]
    }
  }
};
