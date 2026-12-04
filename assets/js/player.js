/* ==========================================================================
   Motor de Reproducción de Videos Web
   - Inicia en silencio (mute) por defecto al reproducirse en la página
   - Permite activar/desactivar sonido (unmute/mute)
   - Control deslizante de volumen (0% a 100%)
   - Selector de velocidad (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x)
   - Botones de retroceso (-10s) y adelanto (+10s)
   - Prevención automática de Error 153 en apertura local (file://)
   ========================================================================== */

(function () {
  let ytApiRequested = false;
  let ytApiReady = false;
  const pendingYtCallbacks = [];
  const activeControllers = new Map();

  function isHttpOrigin() {
    return window.location.protocol === "http:" || window.location.protocol === "https:";
  }

  function parseYouTubeUrl(url) {
    try {
      const u = new URL(url);
      let videoId = "";
      if (u.hostname.includes("youtu.be")) {
        videoId = u.pathname.replace("/", "").split("/")[0];
      } else if (u.hostname.includes("youtube.com")) {
        if (u.pathname.startsWith("/embed/")) {
          videoId = u.pathname.replace("/embed/", "").split("/")[0];
        } else {
          videoId = u.searchParams.get("v") || "";
        }
      }
      const listId = u.searchParams.get("list") || "";
      let start = 0;
      const tParam = u.searchParams.get("t") || u.searchParams.get("start") || "";
      if (tParam) {
        start = parseInt(String(tParam).replace(/[^\d]/g, ""), 10) || 0;
      }
      return videoId ? { videoId, listId, start } : null;
    } catch (e) {
      return null;
    }
  }

  function ensureYouTubeApi(callback) {
    if (ytApiReady && window.YT && typeof window.YT.Player === "function") {
      callback();
      return;
    }
    pendingYtCallbacks.push(callback);
    if (!ytApiRequested) {
      ytApiRequested = true;
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        ytApiReady = true;
        if (typeof prevReady === "function") prevReady();
        while (pendingYtCallbacks.length > 0) {
          const fn = pendingYtCallbacks.shift();
          try {
            fn();
          } catch (err) {
            // Ignorar error individual de instancia
          }
        }
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  }

  function renderLocalFileYouTubeFallback(hostEl, video, ytInfo) {
    const thumbUrl = `https://i.ytimg.com/vi/${encodeURIComponent(ytInfo.videoId)}/hqdefault.jpg`;
    hostEl.innerHTML = `
      <div style="position:relative;width:100%;height:100%;background:#090e1a;display:flex;align-items:center;justify-content:center;overflow:hidden;">
        <img src="${thumbUrl}" alt="${escapeAttr(video.title)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.38;" />
        <div style="position:relative;z-index:2;padding:16px;text-align:center;max-width:92%;display:flex;flex-direction:column;align-items:center;gap:8px;">
          <span style="background:rgba(200,30,30,0.92);color:#fff;font-size:0.74rem;font-weight:700;padding:4px 10px;border-radius:999px;">Vista previa de YouTube</span>
          <strong style="color:#f8fafc;font-size:0.95rem;line-height:1.3;">${escapeHtml(video.title)}</strong>
          <p style="margin:0;color:#e2e8f0;font-size:0.78rem;line-height:1.4;">
            Para reproducir dentro de la página sin bloqueos de YouTube, abre el portal con <strong>Iniciar-Portal.bat</strong> o míralo directamente:
          </p>
          <a href="${escapeAttr(video.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">▶ Ver video en YouTube ↗</a>
        </div>
      </div>
    `;
  }

  function createVideoCardElement(video, options) {
    const canDelete = Boolean(options && options.canDelete);
    const onDelete = options && options.onDelete;
    const instanceKey = `${options && options.prefix ? options.prefix : "vid"}-${video.id}`;

    const card = document.createElement("article");
    card.className = "video-card";

    const ytInfo = parseYouTubeUrl(video.url);
    const isDirectVideo = /\.(mp4|webm|ogg)(\?|#|$)/i.test(video.url);

    card.innerHTML = `
      <div class="video-viewport">
        <span class="mute-badge-overlay" data-role="mute-badge">🔇 Silenciado por defecto</span>
        <div class="yt-host" data-role="media-host"></div>
      </div>

      <div class="player-controls-bar" role="group" aria-label="Controles de reproducción de ${escapeHtml(video.title)}">
        <div class="controls-top-row">
          <div class="btn-row">
            <button type="button" class="ctrl-btn" data-action="play-pause" title="Reproducir o pausar">▶ / ❚❚</button>
            <button type="button" class="ctrl-btn" data-action="back-10" title="Retroceder 10 segundos">↺ -10s</button>
            <button type="button" class="ctrl-btn" data-action="fwd-10" title="Adelantar 10 segundos">+10s ↻</button>
          </div>

          <div class="btn-row">
            <button type="button" class="ctrl-btn is-muted" data-action="toggle-mute" title="Activar o silenciar sonido">🔇 Activar sonido</button>
            <label class="volume-group" title="Nivel de volumen">
              <span>Vol</span>
              <input type="range" class="volume-slider" data-action="volume" min="0" max="100" value="80" aria-label="Volumen" />
            </label>
            <label class="volume-group" title="Velocidad de reproducción">
              <span>Vel</span>
              <select class="speed-select" data-action="speed" aria-label="Velocidad de reproducción">
                <option value="0.5">0.5x</option>
                <option value="0.75">0.75x</option>
                <option value="1" selected>1x</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
                <option value="2">2x</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div class="subhead-row" style="margin-bottom:0;">
        <span class="tag-fya">${escapeHtml(video.category || "Video Educativo")}</span>
        <a href="${escapeAttr(video.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Abrir original ↗</a>
      </div>

      <h3>${escapeHtml(video.title)}</h3>
      <p class="section-desc" style="font-size:0.88rem;">${escapeHtml(video.description || "")}</p>

      ${
        canDelete
          ? `<div class="btn-row"><button type="button" class="btn btn-danger btn-sm" data-action="delete-video">Eliminar video</button></div>`
          : ""
      }
    `;

    const hostEl = card.querySelector('[data-role="media-host"]');
    const muteBadge = card.querySelector('[data-role="mute-badge"]');
    const muteBtn = card.querySelector('[data-action="toggle-mute"]');
    const playPauseBtn = card.querySelector('[data-action="play-pause"]');
    const back10Btn = card.querySelector('[data-action="back-10"]');
    const fwd10Btn = card.querySelector('[data-action="fwd-10"]');
    const volumeSlider = card.querySelector('[data-action="volume"]');
    const speedSelect = card.querySelector('[data-action="speed"]');
    const deleteBtn = card.querySelector('[data-action="delete-video"]');

    if (deleteBtn && typeof onDelete === "function") {
      deleteBtn.addEventListener("click", () => onDelete(video.id));
    }

    function syncMuteUi(isMuted) {
      if (isMuted) {
        muteBtn.classList.add("is-muted");
        muteBtn.textContent = "🔇 Activar sonido";
        muteBadge.hidden = false;
      } else {
        muteBtn.classList.remove("is-muted");
        muteBtn.textContent = "🔊 Silenciar";
        muteBadge.hidden = true;
      }
    }

    if (ytInfo) {
      if (!isHttpOrigin()) {
        // En apertura directa desde disco (file://), YouTube bloquea iframes con Error 153
        muteBadge.hidden = true;
        renderLocalFileYouTubeFallback(hostEl, video, ytInfo);
        playPauseBtn.addEventListener("click", () => {
          window.open(video.url, "_blank", "noopener,noreferrer");
        });
        return card;
      }

      const targetDiv = document.createElement("div");
      targetDiv.id = `yt-frame-${instanceKey}-${Math.random().toString(36).slice(2, 7)}`;
      hostEl.appendChild(targetDiv);

      const startSec = video.startSeconds || ytInfo.start || 0;
      let ytPlayer = null;
      let isMutedState = true;

      if (navigator.onLine !== false) {
        ensureYouTubeApi(() => {
          if (!document.body.contains(targetDiv)) return;
          ytPlayer = new window.YT.Player(targetDiv.id, {
            videoId: ytInfo.videoId,
            host: "https://www.youtube-nocookie.com",
            playerVars: {
              mute: 1,
              rel: 0,
              playsinline: 1,
              modestbranding: 1,
              origin: window.location.origin,
              widget_referrer: window.location.href,
              start: startSec > 0 ? startSec : undefined,
              list: ytInfo.listId || undefined
            },
            events: {
              onReady: (ev) => {
                ev.target.mute();
                ev.target.setVolume(Number(volumeSlider.value));
                isMutedState = true;
                syncMuteUi(true);
              },
              onStateChange: (ev) => {
                if (ev.data === window.YT.PlayerState.PLAYING && isMutedState) {
                  ev.target.mute();
                }
              },
              onError: () => {
                muteBadge.hidden = true;
                renderLocalFileYouTubeFallback(hostEl, video, ytInfo);
              }
            }
          });
          activeControllers.set(instanceKey, ytPlayer);
        });
      } else {
        muteBadge.hidden = true;
        renderLocalFileYouTubeFallback(hostEl, video, ytInfo);
      }

      playPauseBtn.addEventListener("click", () => {
        if (!ytPlayer || typeof ytPlayer.getPlayerState !== "function") return;
        const st = ytPlayer.getPlayerState();
        if (st === 1) {
          ytPlayer.pauseVideo();
        } else {
          if (isMutedState) ytPlayer.mute();
          ytPlayer.playVideo();
        }
      });

      back10Btn.addEventListener("click", () => {
        if (!ytPlayer || typeof ytPlayer.getCurrentTime !== "function") return;
        const cur = ytPlayer.getCurrentTime() || 0;
        ytPlayer.seekTo(Math.max(0, cur - 10), true);
      });

      fwd10Btn.addEventListener("click", () => {
        if (!ytPlayer || typeof ytPlayer.getCurrentTime !== "function") return;
        const cur = ytPlayer.getCurrentTime() || 0;
        ytPlayer.seekTo(cur + 10, true);
      });

      muteBtn.addEventListener("click", () => {
        if (!ytPlayer || typeof ytPlayer.isMuted !== "function") return;
        if (ytPlayer.isMuted()) {
          ytPlayer.unMute();
          ytPlayer.setVolume(Number(volumeSlider.value));
          isMutedState = false;
          syncMuteUi(false);
        } else {
          ytPlayer.mute();
          isMutedState = true;
          syncMuteUi(true);
        }
      });

      volumeSlider.addEventListener("input", () => {
        const vol = Number(volumeSlider.value);
        if (!ytPlayer || typeof ytPlayer.setVolume !== "function") return;
        ytPlayer.setVolume(vol);
        if (vol > 0 && ytPlayer.isMuted()) {
          ytPlayer.unMute();
          isMutedState = false;
          syncMuteUi(false);
        } else if (vol === 0) {
          ytPlayer.mute();
          isMutedState = true;
          syncMuteUi(true);
        }
      });

      speedSelect.addEventListener("change", () => {
        const rate = parseFloat(speedSelect.value) || 1;
        if (ytPlayer && typeof ytPlayer.setPlaybackRate === "function") {
          ytPlayer.setPlaybackRate(rate);
        }
      });
    } else if (isDirectVideo) {
      const videoEl = document.createElement("video");
      videoEl.src = video.url;
      videoEl.controls = true;
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      videoEl.playsInline = true;
      videoEl.preload = "metadata";
      videoEl.volume = Number(volumeSlider.value) / 100;
      hostEl.appendChild(videoEl);

      videoEl.addEventListener("volumechange", () => {
        syncMuteUi(videoEl.muted || videoEl.volume === 0);
      });

      playPauseBtn.addEventListener("click", () => {
        if (videoEl.paused) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      });

      back10Btn.addEventListener("click", () => {
        videoEl.currentTime = Math.max(0, (videoEl.currentTime || 0) - 10);
      });

      fwd10Btn.addEventListener("click", () => {
        videoEl.currentTime = (videoEl.currentTime || 0) + 10;
      });

      muteBtn.addEventListener("click", () => {
        videoEl.muted = !videoEl.muted;
        if (!videoEl.muted && videoEl.volume === 0) {
          videoEl.volume = 0.8;
          volumeSlider.value = "80";
        }
        syncMuteUi(videoEl.muted);
      });

      volumeSlider.addEventListener("input", () => {
        const vol = Number(volumeSlider.value) / 100;
        videoEl.volume = vol;
        videoEl.muted = vol === 0;
        syncMuteUi(videoEl.muted);
      });

      speedSelect.addEventListener("change", () => {
        videoEl.playbackRate = parseFloat(speedSelect.value) || 1;
      });
    } else {
      hostEl.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:20px;text-align:center;color:#e2e8f0;gap:10px;">
          <span>Enlace de video externo disponible</span>
          <a href="${escapeAttr(video.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Abrir video en pestaña externa ↗</a>
        </div>
      `;
    }

    return card;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  window.PortalVideoPlayer = {
    createVideoCardElement
  };
})();
