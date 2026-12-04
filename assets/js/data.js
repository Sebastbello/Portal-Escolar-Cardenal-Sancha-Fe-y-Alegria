/* ==========================================================================
   Datos institucionales, himnos, videos, audios e imágenes locales
   ========================================================================== */

window.PORTAL_SEED_DATA = Object.freeze({
  version: "3.0",
  center: {
    name: "Centro Educativo Cardenal Sancha — Fe y Alegría",
    location: "Sabana Perdida, Santo Domingo Norte (próximo al Barrio Libertad)"
  },
  settings: {
    theme: "light",
    fontScale: "normal",
    reducedMotion: false,
    autoHeal: true
  },
  anthems: [
    {
      id: "himno-nacional-completo",
      title: "Himno Nacional de la República Dominicana (Versión Completa)",
      subtitle: "Letra: Emilio Prud'Homme · Música: José Reyes · Audio Oficial MIREX",
      summary: "Interpretación oficial completa del Himno Nacional de la República Dominicana.",
      audioUrl: "https://mirex.gob.do/wp-content/uploads/2026/04/Himno-Nacional-Dominicano.mp3",
      coverImage: "assets/img/banner-feyalegria.svg",
      lyrics: `Quisqueyanos valientes, alcemos
Nuestro canto con viva emoción,
Y del mundo a la faz mostremos
Nuestro invicto glorioso pendón.

¡Salve! el pueblo que, aún besando
Rotas cadenas y el esclavo yugo,
A la lumbre de sí mismo alzando
Su frente altiva de noble orgullo.

¡Que es dân el suelo que nos vio nacer,
Y es sagrada la herencia de gloria
Que nos legaron con sublime esmero
Los varones de nuestra historia!

Ningún pueblo ser libre merece
Si es esclavo indolente y servil;
Si en su pecho la llama no crece
Que templó el heroísmo viril,
De los hombres de Mayo la enseña
Viva quede de libre nación.`
    },
    {
      id: "himno-nacional-corto",
      title: "Himno Nacional Dominicano (Versión Corta para Actos Oficiales)",
      subtitle: "Versión protocolar para actos y ceremonias escolares · Audio Oficial MIREX",
      summary: "Versión oficial abreviada utilizada en actos cívicos, ceremonias institucionales y formaciones escolares.",
      audioUrl: "https://mirex.gob.do/wp-content/uploads/2026/04/Himno-Nacional-Dominicano-para-actos-y-ceremonias-Oficiales-version-corta.mp3",
      coverImage: "assets/img/actividad-civica.svg",
      lyrics: `Quisqueyanos valientes, alcemos
Nuestro canto con viva emoción,
Y del mundo a la faz mostremos
Nuestro invicto glorioso pendón.

¡Salve! el pueblo que, aún besando
Rotas cadenas y el esclavo yugo,
A la lumbre de sí mismo alzando
Su frente altiva de noble orgullo.`
    },
    {
      id: "himno-mella",
      title: "Himno a Ramón Matías Mella",
      subtitle: "Homenaje al Prócer de la Independencia Nacional",
      summary: "Canto patriótico dedicado a Ramón Matías Mella, héroe nacional de la República Dominicana.",
      audioUrl: "assets/audio/himno-mella.wav",
      coverImage: "assets/img/himno-mella.png",
      lyrics: `¡Salve, Mella!, soldado de gloria,
Cuyo trabucazo dio la señal
De una patria que escribe su historia
Con la fuerza del pueblo inmortal.

Tu arrojo y tu lealtad constante
Nos recuerdan el noble deber
De marchar siempre firmes adelante
Por el bien y el honor del ayer.`
    },
    {
      id: "himno-duarte",
      title: "Himno a Juan Pablo Duarte",
      subtitle: "Homenaje al Fundador de la República Dominicana",
      summary: "Canto patrio dedicado a Juan Pablo Duarte, idealista y padre de la nacionalidad dominicana.",
      audioUrl: "assets/audio/himno-duarte.wav",
      coverImage: "assets/img/actividad-civica.svg",
      lyrics: `¡Salve, Duarte! Tu nombre glorioso
En la historia por siempre brillará,
Como faro de luz luminoso
Que nos guía hacia la libertad.

De tu mente nació la bandera
Que cobija a la libre nación,
Con la fe que en el alma sincera
Encendió la patriótica unión.`
    },
    {
      id: "himno-sanchez",
      title: "Himno a Francisco del Rosario Sánchez",
      subtitle: "Homenaje al Prócer del Baluarte del Conde",
      summary: "Canto conmemorativo en honor a Francisco del Rosario Sánchez.",
      audioUrl: "assets/audio/himno-sanchez.wav",
      coverImage: "assets/img/actividad-civica.svg",
      lyrics: `¡Gloria a Sánchez!, el héroe valiente
Que en el Conde la enseña alzó,
Con la firma de patria en su frente
Y el espíritu que no falló.

En la hora de prueba más dura
Su constancia supimos mirar,
Defendiendo con fe firme y pura
Nuestro suelo, bandera y hogar.`
    }
  ],
  videos: [
    {
      id: "vid-yt-1",
      title: "Material Audiovisual Educativo y Patrio (Video 1)",
      category: "Actos y Cultura",
      url: "https://youtu.be/FrMH7budsxw?list=PLzTw5DpQuKS3Cru8ch5Ib2UDG_YquXVn6&t=17",
      startSeconds: 17,
      description: "Reproducción desde YouTube con silencio (mute) activado por defecto, control de volumen, velocidad y salto de ±10 segundos."
    },
    {
      id: "vid-yt-2",
      title: "Material Audiovisual Educativo y Patrio (Video 2)",
      category: "Formación y Valores",
      url: "https://www.youtube.com/watch?v=QWCpS0U_FQE&list=PLzTw5DpQuKS3Cru8ch5Ib2UDG_YquXVn6&index=5&pp=iAQB8AUB",
      startSeconds: 0,
      description: "Video integrado de la lista educativa con control completo de audio, velocidad de reproducción y navegación rápida."
    }
  ],
  audios: [
    {
      id: "aud-himno-completo",
      title: "Himno Nacional de la República Dominicana (Completo)",
      category: "Audio Oficial MIREX",
      url: "https://mirex.gob.do/wp-content/uploads/2026/04/Himno-Nacional-Dominicano.mp3",
      description: "Grabación oficial completa del Himno Nacional Dominicano."
    },
    {
      id: "aud-himno-corto",
      title: "Himno Nacional Dominicano (Versión Corta — Actos Oficiales)",
      category: "Ceremonias Escolares",
      url: "https://mirex.gob.do/wp-content/uploads/2026/04/Himno-Nacional-Dominicano-para-actos-y-ceremonias-Oficiales-version-corta.mp3",
      description: "Versión oficial abreviada para ceremonias cívicas y actos escolares."
    },
    {
      id: "aud-himno-duarte",
      title: "Himno a Juan Pablo Duarte (Melodía Instrumental)",
      category: "Padres de la Patria",
      url: "assets/audio/himno-duarte.wav",
      description: "Pista instrumental disponible sin internet y lista para descargar."
    },
    {
      id: "aud-himno-sanchez",
      title: "Himno a Francisco del Rosario Sánchez (Melodía Instrumental)",
      category: "Padres de la Patria",
      url: "assets/audio/himno-sanchez.wav",
      description: "Pista instrumental disponible sin internet y lista para descargar."
    },
    {
      id: "aud-himno-mella",
      title: "Himno a Ramón Matías Mella (Melodía Instrumental)",
      category: "Padres de la Patria",
      url: "assets/audio/himno-mella.wav",
      description: "Pista instrumental disponible sin internet y lista para descargar."
    }
  ],
  images: [
    {
      id: "img-logo-fya",
      title: "Emblema Institucional Fe y Alegría",
      category: "Identidad Fe y Alegría",
      src: "assets/img/logo-feyalegria.jpg",
      description: "Símbolo del corazón y los tres niños unidos de Fe y Alegría, disponible localmente sin conexión."
    },
    {
      id: "img-banner-centro",
      title: "Portada Centro Educativo Cardenal Sancha",
      category: "Centro Escolar",
      src: "assets/img/banner-feyalegria.svg",
      description: "Representación gráfica del Centro Cardenal Sancha — Fe y Alegría en Sabana Perdida (cerca del Barrio Libertad)."
    },
    {
      id: "img-himno-mella",
      title: "Himno a Ramón Matías Mella — Símbolos Patrios",
      category: "Patria y Civismo",
      src: "assets/img/himno-mella.png",
      description: "Ilustración conmemorativa del prócer Ramón Matías Mella con la bandera dominicana."
    },
    {
      id: "img-act-informatica",
      title: "Formación Técnica e Informática",
      category: "Actividades Escolares",
      src: "assets/img/actividad-informatica.svg",
      description: "Actividad académica de Desarrollo de Aplicaciones Informáticas y laboratorios."
    },
    {
      id: "img-act-civica",
      title: "Actos Cívicos y Valores Comunitarios",
      category: "Actividades Escolares",
      src: "assets/img/actividad-civica.svg",
      description: "Jornadas patrióticas y convivencia escolar en Sabana Perdida."
    }
  ],
  links: [
    {
      id: "lnk-fya-rd",
      title: "Fe y Alegría República Dominicana",
      category: "Fe y Alegría",
      url: "https://feyalegria.org.do",
      description: "Sitio web oficial de Fe y Alegría en República Dominicana."
    },
    {
      id: "lnk-minerd",
      title: "Ministerio de Educación de la República Dominicana (MINERD)",
      category: "Educación RD",
      url: "https://ministeriodeeducacion.gob.do",
      description: "Portal educativo oficial con recursos curriculares y calendario escolar."
    },
    {
      id: "lnk-mirex-simbolos",
      title: "Ministerio de Relaciones Exteriores (MIREX) — Símbolos Patrios",
      category: "Símbolos Patrios",
      url: "https://mirex.gob.do",
      description: "Fuente oficial de los audios protocolares del Himno Nacional Dominicano."
    }
  ]
});
