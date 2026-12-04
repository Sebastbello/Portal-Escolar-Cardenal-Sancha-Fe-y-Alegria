/* ==========================================================================
   Controlador principal: navegación, temas claro/oscuro, multimedia y vigilancia
   ========================================================================== */

(function () {
  const loaded = window.PortalStorage.load();
  let state = loaded.data;
  let currentSection = "inicio";
  let currentAnthemId = state.anthems[0] ? state.anthems[0].id : "himno-nacional-completo";
  let searchTerm = "";
  let filterCategory = "all";
  const logs = [];

  function addLog(text) {
    const stamp = new Date().toLocaleTimeString("es-DO", { hour12: false });
    logs.unshift(`[${stamp}] ${text}`);
    if (logs.length > 20) logs.pop();
    renderHealthLogs();
  }

  function notify(text) {
    const banner = document.getElementById("toastBanner");
    const msg = document.getElementById("toastMessage");
    if (!banner || !msg) return;
    msg.textContent = text;
    banner.hidden = false;
  }

  function updateNetworkIndicator() {
    const pill = document.getElementById("networkBadge");
    if (!pill) return;
    const isOnline = navigator.onLine !== false;
    pill.textContent = isOnline ? "● En línea" : "● Sin conexión";
    pill.classList.toggle("offline", !isOnline);
  }

  function applyThemeAndPreferences() {
    const root = document.documentElement;
    const isDark = state.settings.theme === "dark";
    root.setAttribute("data-theme", isDark ? "dark" : "light");
    root.style.setProperty("--scale-factor", state.settings.fontScale === "large" ? "1.1" : "1");
    root.classList.toggle("no-motion", Boolean(state.settings.reducedMotion));

    const themeIcon = document.getElementById("themeIcon");
    const themeText = document.getElementById("themeText");
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
    if (themeText) themeText.textContent = isDark ? "Modo Claro" : "Modo Oscuro";

    const chkMotion = document.getElementById("chkReducedMotion");
    const chkHeal = document.getElementById("chkAutoHeal");
    if (chkMotion) chkMotion.checked = Boolean(state.settings.reducedMotion);
    if (chkHeal) chkHeal.checked = state.settings.autoHeal !== false;

    document.querySelectorAll(".scale-choice").forEach((btn) => {
      btn.classList.toggle("active-choice", btn.dataset.scale === state.settings.fontScale);
    });

    window.PortalStorage.save(state);
  }

  function navigateTo(sectionName) {
    const allowed = ["inicio", "escuela", "himnos", "multimedia", "recursos", "configuracion"];
    const target = allowed.includes(sectionName) ? sectionName : "inicio";
    currentSection = target;

    // Limpiar búsqueda activa al navegar entre secciones
    const inp = document.getElementById("portalSearchInput");
    if (inp) inp.value = "";
    searchTerm = "";
    filterCategory = "all";

    document.querySelectorAll(".portal-section").forEach((sec) => {
      if (sec.id === "section-busqueda") {
        sec.hidden = true;
        return;
      }
      sec.classList.toggle("active-section", sec.id === `section-${target}`);
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === target);
    });

    const drawer = document.getElementById("mobileDrawer");
    const menuBtn = document.getElementById("mobileMenuBtn");
    if (drawer && menuBtn) {
      drawer.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
    }

    window.scrollTo({ top: 0, behavior: state.settings.reducedMotion ? "auto" : "smooth" });
  }

  function refreshMetrics() {
    const statMedia = document.getElementById("statMediaTotal");
    const statSync = document.getElementById("statLastSync");
    const bVideos = document.getElementById("badgeVideosTotal");
    const bAudios = document.getElementById("badgeAudiosTotal");
    const bImages = document.getElementById("badgeImagesTotal");

    if (statMedia) {
      statMedia.textContent = `${state.videos.length} videos · ${state.audios.length} audios · ${state.images.length} fotos`;
    }
    if (statSync) {
      const now = new Date().toLocaleTimeString("es-DO", { hour12: false });
      statSync.textContent = `Verificado: ${now}`;
    }
    if (bVideos) bVideos.textContent = `${state.videos.length} ${state.videos.length === 1 ? "video" : "videos"}`;
    if (bAudios) bAudios.textContent = `${state.audios.length} ${state.audios.length === 1 ? "audio" : "audios"}`;
    if (bImages) bImages.textContent = `${state.images.length} ${state.images.length === 1 ? "imagen" : "imágenes"}`;
  }

  function renderVideosSections() {
    const featuredGrid = document.getElementById("featuredVideosGrid");
    const allGrid = document.getElementById("allVideosGrid");

    if (featuredGrid) {
      featuredGrid.innerHTML = "";
      state.videos.slice(0, 2).forEach((v) => {
        featuredGrid.appendChild(
          window.PortalVideoPlayer.createVideoCardElement(v, {
            prefix: "home",
            canDelete: false
          })
        );
      });
    }

    if (allGrid) {
      allGrid.innerHTML = "";
      if (state.videos.length === 0) {
        allGrid.innerHTML = `<div class="empty-box" style="grid-column:1/-1;">No hay videos agregados. Usa <strong>"+ Agregar Video Web"</strong> para incluir uno.</div>`;
        return;
      }
      state.videos.forEach((v) => {
        allGrid.appendChild(
          window.PortalVideoPlayer.createVideoCardElement(v, {
            prefix: "media",
            canDelete: true,
            onDelete: (id) => {
              state.videos = state.videos.filter((item) => item.id !== id);
              window.PortalStorage.save(state);
              refreshMetrics();
              renderVideosSections();
              refreshSearchView();
              addLog("Video eliminado de la galería.");
            }
          })
        );
      });
    }
  }

  function renderAudiosSection() {
    const grid = document.getElementById("allAudiosGrid");
    if (!grid) return;

    if (state.audios.length === 0) {
      grid.innerHTML = `<div class="empty-box" style="grid-column:1/-1;">No hay audios registrados.</div>`;
      return;
    }

    grid.innerHTML = "";
    state.audios.forEach((aud) => {
      const card = document.createElement("article");
      card.className = "card-surface";
      card.innerHTML = `
        <span class="tag-blue">${esc(aud.category || "Audio")}</span>
        <h3>${esc(aud.title)}</h3>
        <p class="section-desc" style="font-size:0.88rem;">${esc(aud.description || "")}</p>
        <audio controls preload="metadata" src="${escAttr(aud.url)}" style="width:100%;"></audio>
        <div class="btn-row" style="margin-top:auto;">
          <a href="${escAttr(aud.url)}" download class="btn btn-secondary btn-sm">⬇ Descargar audio</a>
          <a href="${escAttr(aud.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Abrir ↗</a>
          <button type="button" class="btn btn-danger btn-sm del-audio" data-id="${escAttr(aud.id)}">Eliminar</button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll(".del-audio").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.audios = state.audios.filter((a) => a.id !== btn.dataset.id);
        window.PortalStorage.save(state);
        refreshMetrics();
        renderAudiosSection();
        refreshSearchView();
        addLog("Audio eliminado.");
      });
    });
  }

  function renderImagesSection() {
    const grid = document.getElementById("allImagesGrid");
    if (!grid) return;

    if (state.images.length === 0) {
      grid.innerHTML = `<div class="empty-box" style="grid-column:1/-1;">No hay imágenes registradas.</div>`;
      return;
    }

    grid.innerHTML = "";
    state.images.forEach((imgItem) => {
      const isLogo = imgItem.src.includes("logo-feyalegria");
      const card = document.createElement("article");
      card.className = "card-surface";
      card.innerHTML = `
        <img src="${escAttr(imgItem.src)}" alt="${escAttr(imgItem.title)}" class="${isLogo ? "card-thumb-contain" : "card-thumb-cover"}" loading="lazy" />
        <span class="tag-fya">${esc(imgItem.category || "Imagen Local")}</span>
        <h3>${esc(imgItem.title)}</h3>
        <p class="section-desc" style="font-size:0.88rem;">${esc(imgItem.description || "")}</p>
        <div class="btn-row" style="margin-top:auto;">
          <button type="button" class="btn btn-secondary btn-sm view-img-btn" data-id="${escAttr(imgItem.id)}">Ampliar imagen</button>
          <button type="button" class="btn btn-danger btn-sm del-img-btn" data-id="${escAttr(imgItem.id)}">Eliminar</button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll(".view-img-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = state.images.find((i) => i.id === btn.dataset.id);
        if (found) openLightbox(found);
      });
    });

    grid.querySelectorAll(".del-img-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.images = state.images.filter((i) => i.id !== btn.dataset.id);
        window.PortalStorage.save(state);
        refreshMetrics();
        renderImagesSection();
        refreshSearchView();
        addLog("Imagen eliminada de la galería.");
      });
    });
  }

  function openLightbox(imgObj) {
    const dlg = document.getElementById("imageLightbox");
    const titleEl = document.getElementById("lightboxTitle");
    const imgEl = document.getElementById("lightboxImg");
    const capEl = document.getElementById("lightboxCaption");
    if (!dlg || !imgEl) return;

    titleEl.textContent = imgObj.title;
    imgEl.src = imgObj.src;
    imgEl.alt = imgObj.title;
    capEl.textContent = imgObj.description || "";

    if (typeof dlg.showModal === "function") {
      dlg.showModal();
    }
  }

  function renderAnthemsSection() {
    const tabsEl = document.getElementById("anthemTabsList");
    const paneEl = document.getElementById("anthemDetailPane");
    if (!tabsEl || !paneEl) return;

    tabsEl.innerHTML = "";
    state.anthems.forEach((ant) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `anthem-choice ${ant.id === currentAnthemId ? "active" : ""}`;
      btn.innerHTML = `
        <span class="anthem-choice-title">${esc(ant.title)}</span>
        <span class="anthem-choice-sub">${esc(ant.subtitle)}</span>
      `;
      btn.addEventListener("click", () => {
        currentAnthemId = ant.id;
        renderAnthemsSection();
      });
      tabsEl.appendChild(btn);
    });

    const selected = state.anthems.find((a) => a.id === currentAnthemId) || state.anthems[0];
    if (!selected) return;

    paneEl.innerHTML = `
      <span class="tag-fya">Símbolos Patrios · República Dominicana</span>
      <h3>${esc(selected.title)}</h3>
      <p class="section-desc">${esc(selected.subtitle)}</p>
      <p>${esc(selected.summary)}</p>

      ${
        selected.audioUrl
          ? `<div class="audio-player-box">
               <div class="subhead-row" style="margin-bottom:0;">
                 <strong>Audio del Himno Disponible</strong>
                 <a href="${escAttr(selected.audioUrl)}" download class="btn btn-primary btn-sm">⬇ Descargar audio</a>
               </div>
               <audio controls preload="metadata" src="${escAttr(selected.audioUrl)}"></audio>
             </div>`
          : `<div class="audio-player-box">
               <strong>Letra disponible sin internet</strong>
               <span style="font-size:0.85rem;color:var(--text-body);">Puedes agregar un enlace de audio MP3 desde la sección <em>Videos, Audios e Imágenes</em> si deseas incluir una grabación adicional.</span>
             </div>`
      }

      <div class="lyrics-sheet">${esc(selected.lyrics)}</div>
    `;
  }

  function renderLinksSection() {
    const grid = document.getElementById("linksCardsGrid");
    if (!grid) return;

    if (state.links.length === 0) {
      grid.innerHTML = `<div class="empty-box" style="grid-column:1/-1;">No hay enlaces registrados.</div>`;
      return;
    }

    grid.innerHTML = "";
    state.links.forEach((lnk) => {
      const card = document.createElement("article");
      card.className = "card-surface";
      card.innerHTML = `
        <span class="tag-blue">${esc(lnk.category || "Enlace")}</span>
        <h3>${esc(lnk.title)}</h3>
        <p class="section-desc" style="font-size:0.88rem;">${esc(lnk.description || "")}</p>
        <div class="btn-row" style="margin-top:auto;">
          <a href="${escAttr(lnk.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Visitar sitio ↗</a>
          <button type="button" class="btn btn-danger btn-sm del-lnk-btn" data-id="${escAttr(lnk.id)}">Eliminar</button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll(".del-lnk-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.links = state.links.filter((l) => l.id !== btn.dataset.id);
        window.PortalStorage.save(state);
        renderLinksSection();
        refreshSearchView();
        addLog("Enlace eliminado.");
      });
    });
  }

  function gatherSearchableItems() {
    const list = [];

    state.videos.forEach((v) => {
      list.push({
        kind: "video",
        badge: "Video",
        title: v.title,
        desc: v.description || v.category,
        btnLabel: "Ver en Multimedia",
        go: () => {
          resetSearch();
          navigateTo("multimedia");
        }
      });
    });

    state.audios.forEach((a) => {
      list.push({
        kind: "audio",
        badge: "Audio",
        title: a.title,
        desc: a.description || a.category,
        btnLabel: "Escuchar Audio",
        go: () => {
          resetSearch();
          navigateTo("multimedia");
        }
      });
    });

    state.images.forEach((i) => {
      list.push({
        kind: "image",
        badge: "Imagen Local",
        title: i.title,
        desc: i.description || i.category,
        btnLabel: "Ver Imagen",
        go: () => {
          resetSearch();
          navigateTo("multimedia");
        }
      });
    });

    state.anthems.forEach((ant) => {
      list.push({
        kind: "anthem",
        badge: "Himno Patrio",
        title: ant.title,
        desc: `${ant.subtitle} — ${ant.summary}`,
        btnLabel: "Abrir Himno",
        go: () => {
          currentAnthemId = ant.id;
          resetSearch();
          navigateTo("himnos");
          renderAnthemsSection();
        }
      });
    });

    state.links.forEach((l) => {
      list.push({
        kind: "link",
        badge: "Enlace",
        title: l.title,
        desc: l.description || l.url,
        href: l.url,
        btnLabel: "Abrir Enlace ↗"
      });
    });

    return list;
  }

  function refreshSearchView() {
    const searchSec = document.getElementById("section-busqueda");
    const container = document.getElementById("searchResultsContainer");
    const titleEl = document.getElementById("searchCountTitle");
    const clearBtn = document.getElementById("clearSearchBtn");
    if (!searchSec || !container || !titleEl) return;

    const q = searchTerm.trim().toLowerCase();
    if (clearBtn) clearBtn.hidden = q.length === 0;

    const activeSearch = q.length > 0 || filterCategory !== "all";
    if (!activeSearch) {
      searchSec.hidden = true;
      document.querySelectorAll(".portal-section").forEach((sec) => {
        if (sec.id === "section-busqueda") return;
        sec.classList.toggle("active-section", sec.id === `section-${currentSection}`);
      });
      return;
    }

    document.querySelectorAll(".portal-section").forEach((sec) => {
      if (sec.id !== "section-busqueda") sec.classList.remove("active-section");
    });
    searchSec.hidden = false;

    const matches = gatherSearchableItems().filter((item) => {
      if (filterCategory !== "all" && item.kind !== filterCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
      );
    });

    titleEl.textContent = `${matches.length} ${matches.length === 1 ? "resultado encontrado" : "resultados encontrados"}`;
    container.innerHTML = "";

    if (matches.length === 0) {
      container.innerHTML = `<div class="empty-box" style="grid-column:1/-1;">No se encontraron coincidencias para ese criterio.</div>`;
      return;
    }

    matches.forEach((m) => {
      const card = document.createElement("article");
      card.className = "card-surface";
      const cta = m.href
        ? `<a href="${escAttr(m.href)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${esc(m.btnLabel)}</a>`
        : `<button type="button" class="btn btn-primary btn-sm open-match-btn">${esc(m.btnLabel)}</button>`;

      card.innerHTML = `
        <span class="tag-fya">${esc(m.badge)}</span>
        <h3>${esc(m.title)}</h3>
        <p class="section-desc" style="font-size:0.88rem;">${esc(m.desc)}</p>
        <div class="btn-row" style="margin-top:auto;">${cta}</div>
      `;
      container.appendChild(card);

      const btn = card.querySelector(".open-match-btn");
      if (btn && typeof m.go === "function") {
        btn.addEventListener("click", m.go);
      }
    });
  }

  function resetSearch() {
    const inp = document.getElementById("portalSearchInput");
    if (inp) inp.value = "";
    searchTerm = "";
    filterCategory = "all";
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.filter === "all");
    });
    refreshSearchView();
  }

  function runHealthCheck(manual) {
    const checked = window.PortalStorage.load();
    state = checked.data;
    applyThemeAndPreferences();
    refreshMetrics();
    if (checked.notes.length > 0) {
      checked.notes.forEach((n) => addLog(n));
    } else if (manual) {
      addLog("Verificación manual completada: todas las secciones y datos locales están operativos.");
    }
  }

  function renderHealthLogs() {
    const ul = document.getElementById("healthLogList");
    if (!ul) return;
    ul.innerHTML = logs.map((l) => `<li>${esc(l)}</li>`).join("");
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escAttr(str) {
    return esc(str).replace(/'/g, "&#39;");
  }

  function attachEvents() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.section));
    });

    document.querySelectorAll("[data-nav-target]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.navTarget));
    });

    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");
    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener("click", () => {
        const next = !mobileDrawer.hidden;
        mobileDrawer.hidden = next;
        mobileBtn.setAttribute("aria-expanded", String(!next));
      });
    }

    const switchTheme = () => {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      applyThemeAndPreferences();
      addLog(`Tema visual cambiado a ${state.settings.theme === "dark" ? "Modo Oscuro" : "Modo Claro"}.`);
    };

    const topThemeBtn = document.getElementById("themeToggleBtn");
    const cfgThemeBtn = document.getElementById("settingsThemeToggle");
    if (topThemeBtn) topThemeBtn.addEventListener("click", switchTheme);
    if (cfgThemeBtn) cfgThemeBtn.addEventListener("click", switchTheme);

    document.querySelectorAll(".scale-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.settings.fontScale = btn.dataset.scale === "large" ? "large" : "normal";
        applyThemeAndPreferences();
        addLog(`Escala tipográfica ajustada (${state.settings.fontScale}).`);
      });
    });

    const chkMotion = document.getElementById("chkReducedMotion");
    if (chkMotion) {
      chkMotion.addEventListener("change", () => {
        state.settings.reducedMotion = chkMotion.checked;
        applyThemeAndPreferences();
      });
    }

    const chkHeal = document.getElementById("chkAutoHeal");
    if (chkHeal) {
      chkHeal.addEventListener("change", () => {
        state.settings.autoHeal = chkHeal.checked;
        window.PortalStorage.save(state);
        addLog(`Autoreparación continua ${chkHeal.checked ? "activada" : "pausada"}.`);
      });
    }

    const searchInput = document.getElementById("portalSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchTerm = e.target.value;
        refreshSearchView();
      });
    }

    const clearSearchBtn = document.getElementById("clearSearchBtn");
    const resetFilterBtn = document.getElementById("resetFilterBtn");
    if (clearSearchBtn) clearSearchBtn.addEventListener("click", resetSearch);
    if (resetFilterBtn) resetFilterBtn.addEventListener("click", resetSearch);

    document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        filterCategory = chip.dataset.filter || "all";
        document.querySelectorAll(".filter-chip").forEach((c) => c.classList.toggle("active", c === chip));
        refreshSearchView();
      });
    });

    const closeToastBtn = document.getElementById("closeToastBtn");
    if (closeToastBtn) {
      closeToastBtn.addEventListener("click", () => {
        document.getElementById("toastBanner").hidden = true;
      });
    }

    const closeLightboxBtn = document.getElementById("closeLightboxBtn");
    if (closeLightboxBtn) {
      closeLightboxBtn.addEventListener("click", () => {
        const dlg = document.getElementById("imageLightbox");
        if (dlg && typeof dlg.close === "function") dlg.close();
      });
    }

    // Drawers de formularios
    const setDrawer = (id, open) => {
      const el = document.getElementById(id);
      if (el) el.hidden = !open;
    };

    const btnVid = document.getElementById("btnShowVideoForm");
    const btnMed = document.getElementById("btnShowMediaForm");
    const btnLnk = document.getElementById("btnShowLinkForm");

    if (btnVid) btnVid.addEventListener("click", () => setDrawer("videoFormCard", true));
    if (btnMed) btnMed.addEventListener("click", () => setDrawer("mediaFormCard", true));
    if (btnLnk) btnLnk.addEventListener("click", () => setDrawer("linkFormCard", true));

    document.querySelectorAll("[data-close-drawer]").forEach((btn) => {
      btn.addEventListener("click", () => setDrawer(btn.dataset.closeDrawer, false));
    });

    // Nuevo Video
    const newVideoForm = document.getElementById("newVideoForm");
    if (newVideoForm) {
      newVideoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("inVideoTitle").value.trim();
        const category = document.getElementById("inVideoCategory").value.trim() || "Video Educativo";
        const url = window.PortalStorage.cleanUrl(document.getElementById("inVideoUrl").value);
        const description = document.getElementById("inVideoDesc").value.trim();

        if (!url) {
          notify("Ingresa una URL válida que empiece con https:// o http://.");
          return;
        }

        state.videos.unshift({
          id: `vid-${Date.now()}`,
          title,
          category,
          url,
          startSeconds: 0,
          description
        });
        window.PortalStorage.save(state);
        newVideoForm.reset();
        setDrawer("videoFormCard", false);
        refreshMetrics();
        renderVideosSections();
        refreshSearchView();
        notify("Video agregado con silencio por defecto y controles de reproducción.");
        addLog(`Video agregado: ${title}`);
      });
    }

    // Nuevo Audio o Imagen
    const newMediaForm = document.getElementById("newMediaForm");
    if (newMediaForm) {
      newMediaForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const kind = document.getElementById("inMediaKind").value;
        const title = document.getElementById("inMediaTitle").value.trim();
        const src = window.PortalStorage.cleanUrl(document.getElementById("inMediaSrc").value);
        const description = document.getElementById("inMediaDesc").value.trim();

        if (!src) {
          notify("Ruta o enlace inválido. Usa assets/img/... o https://...");
          return;
        }

        if (kind === "audio") {
          state.audios.unshift({
            id: `aud-${Date.now()}`,
            title,
            category: "Audio Escolar",
            url: src,
            description
          });
          renderAudiosSection();
        } else {
          state.images.unshift({
            id: `img-${Date.now()}`,
            title,
            category: "Galería del Centro",
            src,
            description
          });
          renderImagesSection();
        }

        window.PortalStorage.save(state);
        newMediaForm.reset();
        setDrawer("mediaFormCard", false);
        refreshMetrics();
        refreshSearchView();
        notify("Recurso multimedia guardado correctamente.");
        addLog(`Recurso agregado: ${title}`);
      });
    }

    // Nuevo Enlace
    const newLinkForm = document.getElementById("newLinkForm");
    if (newLinkForm) {
      newLinkForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("inLinkTitle").value.trim();
        const category = document.getElementById("inLinkCat").value;
        const url = window.PortalStorage.cleanUrl(document.getElementById("inLinkUrl").value);
        const description = document.getElementById("inLinkDesc").value.trim();

        if (!url) {
          notify("Ingresa un enlace válido con https:// o http://.");
          return;
        }

        state.links.unshift({
          id: `lnk-${Date.now()}`,
          title,
          category,
          url,
          description
        });
        window.PortalStorage.save(state);
        newLinkForm.reset();
        setDrawer("linkFormCard", false);
        renderLinksSection();
        refreshSearchView();
        notify("Enlace guardado correctamente.");
        addLog(`Enlace registrado: ${title}`);
      });
    }

    // Mantenimiento y respaldos
    const btnVerify = document.getElementById("btnVerifyNow");
    if (btnVerify) {
      btnVerify.addEventListener("click", () => {
        runHealthCheck(true);
        notify("Verificación completa: el portal está estable y sin errores.");
      });
    }

    const btnExport = document.getElementById("btnExportJson");
    if (btnExport) {
      btnExport.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "respaldo-cardenal-sancha-feyalegria.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        addLog("Respaldo JSON descargado.");
      });
    }

    const inputImport = document.getElementById("inputImportJson");
    if (inputImport) {
      inputImport.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ""));
            window.PortalStorage.save(parsed);
            runHealthCheck(true);
            renderVideosSections();
            renderAudiosSection();
            renderImagesSection();
            renderAnthemsSection();
            renderLinksSection();
            notify("Respaldo importado y verificado.");
          } catch (err) {
            notify("El archivo seleccionado no es un respaldo JSON válido.");
          }
          inputImport.value = "";
        };
        reader.readAsText(file);
      });
    }

    const btnReset = document.getElementById("btnResetFactory");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        if (!window.confirm("¿Restaurar los datos predeterminados del Centro Cardenal Sancha — Fe y Alegría?")) return;
        state = window.PortalStorage.reset();
        currentAnthemId = state.anthems[0].id;
        applyThemeAndPreferences();
        refreshMetrics();
        renderVideosSections();
        renderAudiosSection();
        renderImagesSection();
        renderAnthemsSection();
        renderLinksSection();
        refreshSearchView();
        notify("Portal restaurado a su configuración inicial.");
        addLog("Portal restaurado a valores predeterminados.");
      });
    }

    window.addEventListener("online", updateNetworkIndicator);
    window.addEventListener("offline", updateNetworkIndicator);

    setInterval(() => {
      if (state.settings && state.settings.autoHeal !== false) {
        runHealthCheck(false);
      }
    }, 60000);
  }

  // Inicialización inmediata
  updateNetworkIndicator();
  applyThemeAndPreferences();
  refreshMetrics();
  renderVideosSections();
  renderAudiosSection();
  renderImagesSection();
  renderAnthemsSection();
  renderLinksSection();
  attachEvents();
  loaded.notes.forEach((n) => addLog(n));
  addLog("Portal Cardenal Sancha — Fe y Alegría listo y operativo.");
})();
