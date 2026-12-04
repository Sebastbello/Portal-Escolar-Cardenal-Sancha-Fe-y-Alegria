/* ==========================================================================
   Almacenamiento local (LocalStorage) con validación y reparación automática
   ========================================================================== */

(function () {
  const DB_KEY = "cardenal_sancha_fya_portal_v3";

  function cloneSeed() {
    return JSON.parse(JSON.stringify(window.PORTAL_SEED_DATA));
  }

  function cleanUrl(raw) {
    if (typeof raw !== "string") return "";
    const val = raw.trim();
    if (!val) return "";
    if (
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("assets/") ||
      val.startsWith("./") ||
      val.startsWith("../") ||
      val.startsWith("blob:")
    ) {
      return val;
    }
    return "";
  }

  function repairState(candidate, autoHeal) {
    const seed = cloneSeed();
    const notes = [];

    if (!candidate || typeof candidate !== "object") {
      notes.push("Estado local inicializado con los recursos predeterminados del centro.");
      return { data: seed, notes };
    }

    const valid = {
      version: "3.0",
      center: seed.center,
      settings: {
        theme: candidate.settings && candidate.settings.theme === "dark" ? "dark" : "light",
        fontScale: candidate.settings && candidate.settings.fontScale === "large" ? "large" : "normal",
        reducedMotion: Boolean(candidate.settings && candidate.settings.reducedMotion),
        autoHeal: candidate.settings && typeof candidate.settings.autoHeal === "boolean" ? candidate.settings.autoHeal : true
      },
      anthems: Array.isArray(candidate.anthems) && candidate.anthems.length > 0
        ? candidate.anthems.map((a) => {
            const match = seed.anthems.find((s) => s.id === a.id);
            return { ...a, audioUrl: a.audioUrl || (match ? match.audioUrl : "") };
          })
        : seed.anthems,
      videos: [],
      audios: [],
      images: [],
      links: []
    };

    if (Array.isArray(candidate.videos)) {
      candidate.videos.forEach((item, idx) => {
        const safe = item && cleanUrl(item.url);
        if (safe) {
          valid.videos.push({
            id: item.id || `vid-${Date.now()}-${idx}`,
            title: (item.title || "Video educativo").trim(),
            category: (item.category || "Video Web").trim(),
            url: safe,
            startSeconds: Number.isFinite(Number(item.startSeconds)) ? Math.max(0, Number(item.startSeconds)) : 0,
            description: (item.description || "").trim()
          });
        } else if (autoHeal) {
          notes.push("Se descartó un registro de video con URL no válida.");
        }
      });
    } else {
      valid.videos = seed.videos;
    }

    if (Array.isArray(candidate.audios)) {
      candidate.audios.forEach((item, idx) => {
        const safe = item && cleanUrl(item.url);
        if (safe) {
          valid.audios.push({
            id: item.id || `aud-${Date.now()}-${idx}`,
            title: (item.title || "Pista de audio").trim(),
            category: (item.category || "Audio").trim(),
            url: safe,
            description: (item.description || "").trim()
          });
        } else if (autoHeal) {
          notes.push("Se descartó un registro de audio con URL no válida.");
        }
      });
    } else {
      valid.audios = seed.audios;
    }

    if (Array.isArray(candidate.images)) {
      candidate.images.forEach((item, idx) => {
        const safe = item && cleanUrl(item.src);
        if (safe) {
          valid.images.push({
            id: item.id || `img-${Date.now()}-${idx}`,
            title: (item.title || "Imagen del centro").trim(),
            category: (item.category || "Galería").trim(),
            src: safe,
            description: (item.description || "").trim()
          });
        } else if (autoHeal) {
          notes.push("Se descartó una imagen con ruta vacía.");
        }
      });
    } else {
      valid.images = seed.images;
    }

    if (Array.isArray(candidate.links)) {
      candidate.links.forEach((item, idx) => {
        const safe = item && cleanUrl(item.url);
        if (safe) {
          valid.links.push({
            id: item.id || `lnk-${Date.now()}-${idx}`,
            title: (item.title || "Enlace educativo").trim(),
            category: (item.category || "Institucional").trim(),
            url: safe,
            description: (item.description || "").trim()
          });
        }
      });
    } else {
      valid.links = seed.links;
    }

    return { data: valid, notes };
  }

  window.PortalStorage = {
    load() {
      try {
        const raw = window.localStorage.getItem(DB_KEY);
        if (!raw) {
          const fresh = cloneSeed();
          this.save(fresh);
          return { data: fresh, notes: ["Base de datos local creada correctamente."] };
        }
        const parsed = JSON.parse(raw);
        const autoHeal = parsed && parsed.settings ? parsed.settings.autoHeal !== false : true;
        const result = repairState(parsed, autoHeal);
        if (autoHeal && result.notes.length > 0) {
          this.save(result.data);
        }
        return result;
      } catch (e) {
        const fresh = cloneSeed();
        this.save(fresh);
        return { data: fresh, notes: ["Se restableció la estructura local tras detectar un dato inconsistente."] };
      }
    },

    save(data) {
      try {
        window.localStorage.setItem(DB_KEY, JSON.stringify(data));
        return true;
      } catch (e) {
        return false;
      }
    },

    reset() {
      const fresh = cloneSeed();
      this.save(fresh);
      return fresh;
    },

    cleanUrl
  };
})();
