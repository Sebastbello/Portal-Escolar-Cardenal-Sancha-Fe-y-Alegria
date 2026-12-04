# Portal Educativo — Centro Cardenal Sancha (Fe y Alegría)

Portal web institucional y educativo para el **Centro Cardenal Sancha — Fe y Alegría**, ubicado en **Sabana Perdida, Santo Domingo Norte** (próximo al **Barrio Libertad**).

## Carpetas del Proyecto
- `index.html`: Estructura principal con secciones de **Inicio**, **Centro y Actividades**, **Himnos y Audios**, **Videos, Audios e Imágenes**, **Enlaces** y **Configuración**.
- `sw.js`: Caché local para disponibilidad sin conexión de toda la interfaz e imágenes locales.
- `assets/img/`:
  - `favicon.png` y `favicon.ico`: Favicon oficial de Fe y Alegría.
  - `logo-feyalegria.jpg`: Emblema institucional de Fe y Alegría.
  - `himno-mella.png`: Ilustración del Himno a Ramón Matías Mella.
  - `banner-feyalegria.svg`, `actividad-informatica.svg`, `actividad-civica.svg`: Gráficos locales vectoriales ligeros.
- `assets/css/styles.css`: Estilos responsivos con sincronización completa entre **Modo Claro** y **Modo Oscuro**.
- `assets/js/data.js`: Enlaces oficiales de los audios del Himno Nacional Dominicano (versión completa y versión corta protocolar), videos educativos y letras patrias.
- `assets/js/player.js`: Reproductor con silencio (*mute*) activado por defecto, botón para activar/desactivar sonido, control de volumen, selector de velocidad (`0.5x` a `2x`) y botones de retroceso (`-10s`) y adelanto (`+10s`).
- `assets/js/db.js` y `assets/js/app.js`: Persistencia local con validación automática y buscador con filtros.
