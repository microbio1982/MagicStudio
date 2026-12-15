/* =========================================================
   MagicStudio — Fase 1
   Editor de video PWA 100% en el navegador.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Utilidades ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmtTime = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60);
    const sec = (s % 60).toFixed(1);
    return `${String(m).padStart(2, "0")}:${sec.padStart(4, "0")}`;
  };
  const toast = (msg, type = "") => {
    const t = $("#toast");
    t.textContent = msg;
    t.className = "toast " + type;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { t.className = "toast hidden"; }, 2600);
  };
  const logError = (where, err) => {
    console.error("[MagicStudio][" + where + "]", err);
  };

  /* ---------- Presets de formato ---------- */
  const FORMAT_PRESETS = [
    { id: "yt-16-9",   name: "YouTube",        sub: "16:9 · 1920×1080",  w: 1920, h: 1080, aspect: "16/9",  safe: false, limitSec: 72000 },
    { id: "yt-4k",     name: "YouTube 4K",     sub: "16:9 · 3840×2160",  w: 3840, h: 2160, aspect: "16/9",  safe: false, limitSec: 72000 },
    { id: "shorts",    name: "YouTube Shorts", sub: "9:16 · 1080×1920",  w: 1080, h: 1920, aspect: "9/16",  safe: true,  limitSec: 60 },
    { id: "tiktok",    name: "TikTok",         sub: "9:16 · 1080×1920",  w: 1080, h: 1920, aspect: "9/16",  safe: true,  limitSec: 600 },
    { id: "reels",     name: "Instagram Reels",sub: "9:16 · 1080×1920",  w: 1080, h: 1920, aspect: "9/16",  safe: true,  limitSec: 90 },
    { id: "stories",   name: "Stories",        sub: "9:16 · 1080×1920",  w: 1080, h: 1920, aspect: "9/16",  safe: true,  limitSec: 60 },
    { id: "fb-feed",   name: "FB/IG Feed 4:5", sub: "4:5 · 1080×1350",   w: 1080, h: 1350, aspect: "4/5",   safe: false, limitSec: 60 },
    { id: "square",    name: "Cuadrado 1:1",   sub: "1:1 · 1080×1080",   w: 1080, h: 1080, aspect: "1/1",   safe: false, limitSec: 60 },
    { id: "fb-16-9",   name: "Facebook 16:9",  sub: "16:9 · 1920×1080",  w: 1920, h: 1080, aspect: "16/9",  safe: false, limitSec: 14400 },
    { id: "fb-9-16",   name: "Facebook 9:16",  sub: "9:16 · 1080×1920",  w: 1080, h: 1920, aspect: "9/16",  safe: true,  limitSec: 14400 }
  ];

  /* =========================================================
     IndexedDB — almacenamiento de proyectos y medios
     ========================================================= */
  const DB = (() => {
    const DB_NAME = "magicstudio-db";
    const DB_VERSION = 1;
    let dbp = null;

    function open() {
      if (dbp) return dbp;
      dbp = new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("projects")) {
            db.createObjectStore("projects", { keyPath: "id" });
          }
          if (!db.objectStoreNames.contains("media")) {
            db.createObjectStore("media", { keyPath: "id" });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return dbp;
    }

    async function tx(store, mode, fn) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const t = db.transaction(store, mode);
        const s = t.objectStore(store);
        let result;
        try { result = fn(s); } catch (e) { reject(e); return; }
        t.oncomplete = () => resolve(result);
        t.onerror = () => reject(t.error);
      });
    }

    return {
      async listProjects() {
        return tx("projects", "readonly", s => {
          return new Promise((res, rej) => {
            const r = s.getAll();
            r.onsuccess = () => res(r.result || []);
            r.onerror = () => rej(r.error);
          });
        });
      },
      async getProject(id) {
        return tx("projects", "readonly", s => {
          return new Promise((res, rej) => {
            const r = s.get(id);
            r.onsuccess = () => res(r.result);
            r.onerror = () => rej(r.error);
          });
        });
      },
      async saveProject(p) {
        return tx("projects", "readwrite", s => s.put(p));
      },
      async deleteProject(id) {
        return tx("projects", "readwrite", s => s.delete(id));
      },
      async saveMedia(m) {
        return tx("media", "readwrite", s => s.put(m));
      },
      async getMedia(id) {
        return tx("media", "readonly", s => {
          return new Promise((res, rej) => {
            const r = s.get(id);
            r.onsuccess = () => res(r.result);
            r.onerror = () => rej(r.error);
          });
        });
      },
      async clearAll() {
        const db = await open();
        return new Promise((res, rej) => {
          const t = db.transaction(["projects", "media"], "readwrite");
          t.objectStore("projects").clear();
          t.objectStore("media").clear();
          t.oncomplete = () => res();
          t.onerror = () => rej(t.error);
        });
      }
    };
  })();

  /* =========================================================
     Estado global del proyecto
     ========================================================= */
  const State = {
    project: null,           // { id, name, formatId, tracks, createdAt, updatedAt }
    mediaCache: new Map(),   // id -> { blob, url, type, duration?, width?, height? }
    history: [],             // snapshots para deshacer
    historyIndex: -1,
    playing: false,
    currentTime: 0,
    selectedClipId: null,
    timelineZoom: 80,        // px por segundo
    previewQuality: "medium",
    exportAbort: null
  };

  function newProject(name = "Sin título", formatId = "shorts") {
    return {
      id: uid(),
      name,
      formatId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tracks: {
        video: [],
        audio: [],
        text: []
      },
      aiNote: false
    };
  }

  function cloneProject(p) {
    return JSON.parse(JSON.stringify(p));
  }

  function pushHistory() {
    // corta futuro
    State.history = State.history.slice(0, State.historyIndex + 1);
    State.history.push(cloneProject(State.project));
    State.historyIndex = State.history.length - 1;
    if (State.history.length > 200) {
      State.history.shift();
      State.historyIndex--;
    }
  }

  function undo() {
    if (State.historyIndex <= 0) { toast("Nada que deshacer"); return; }
    State.historyIndex--;
    State.project = cloneProject(State.history[State.historyIndex]);
    renderAll();
    toast("Deshecho");
  }
  function redo() {
    if (State.historyIndex >= State.history.length - 1) { toast("Nada que rehacer"); return; }
    State.historyIndex++;
    State.project = cloneProject(State.history[State.historyIndex]);
    renderAll();
    toast("Rehecho");
  }

  function markDirty() {
    if (!State.project) return;
    State.project.updatedAt = Date.now();
    pushHistory();
    scheduleSave();
  }

  let saveTimer = null;
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try { await DB.saveProject(State.project); }
      catch (e) { logError("save", e); toast("No se pudo guardar", "error"); }
    }, 400);
  }

  /* =========================================================
     Navegación entre pantallas
     ========================================================= */
  function showScreen(id) {
    $$(".screen").forEach(s => s.classList.remove("active"));
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
    window.scrollTo(0, 0);
  }

  /* =========================================================
     HOME — lista de proyectos
     ========================================================= */
  async function renderHome() {
    const list = $("#projects-list");
    let projects = [];
    try { projects = await DB.listProjects(); }
    catch (e) { logError("listProjects", e); }
    projects.sort((a, b) => b.updatedAt - a.updatedAt);

    if (projects.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🎬</div>
          <p>Aún no tienes proyectos.</p>
          <p class="muted small">Toca “Nuevo proyecto” para empezar.</p>
        </div>`;
      return;
    }

    list.innerHTML = "";
    for (const p of projects) {
      const fmt = FORMAT_PRESETS.find(f => f.id === p.formatId) || FORMAT_PRESETS[0];
      const dur = computeProjectDuration(p);
      const card = document.createElement("div");
      card.className = "project-card";
      card.innerHTML = `
        <div class="project-thumb">🎞️</div>
        <div class="project-info">
          <h4></h4>
          <p>${fmt.name} · ${fmt.sub} · ${fmtTime(dur)}</p>
          <p class="muted small">Modificado ${new Date(p.updatedAt).toLocaleString("es-MX")}</p>
        </div>
        <div class="project-actions">
          <button class="icon-btn" data-act="open" title="Abrir">▶</button>
          <button class="icon-btn" data-act="delete" title="Eliminar">🗑️</button>
        </div>`;
      card.querySelector("h4").textContent = p.name || "Sin título";
      card.querySelector('[data-act="open"]').addEventListener("click", () => openProject(p.id));
      card.querySelector('[data-act="delete"]').addEventListener("click", async () => {
        if (!confirm(`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`)) return;
        try {
          await DB.deleteProject(p.id);
          toast("Proyecto eliminado", "ok");
          renderHome();
        } catch (e) { logError("delete", e); toast("No se pudo eliminar", "error"); }
      });
      list.appendChild(card);
    }
  }

  function computeProjectDuration(p) {
    let d = 0;
    for (const trackType of ["video", "audio", "text"]) {
      for (const c of (p.tracks[trackType] || [])) {
        const end = (c.start || 0) + (c.duration || 0);
        if (end > d) d = end;
      }
    }
    return d;
  }

  async function openProject(id) {
    try {
      const p = await DB.getProject(id);
      if (!p) { toast("Proyecto no encontrado", "error"); return; }
      State.project = p;
      State.history = [cloneProject(p)];
      State.historyIndex = 0;
      State.currentTime = 0;
      State.selectedClipId = null;
      $("#project-name").value = p.name || "Sin título";
      applyFormatToPreview();
      showScreen("screen-editor");
      renderAll();
    } catch (e) {
      logError("openProject", e);
      toast("No se pudo abrir el proyecto", "error");
    }
  }

  /* =========================================================
     IMPORTACIÓN DE MEDIOS
     ========================================================= */
  function openModal(id) { $("#" + id).classList.remove("hidden"); }
  function closeModal(id) { $("#" + id).classList.add("hidden"); }

  async function importFiles(kind, files) {
    if (!files || files.length === 0) return;
    for (const file of files) {
      try {
        const media = {
          id: uid(),
          kind,
          name: file.name,
          type: file.type,
          size: file.size,
          blob: file,
          url: URL.createObjectURL(file),
          createdAt: Date.now()
        };
        // obtener duración / dimensiones
        if (kind === "video" || kind === "audio") {
          const meta = await probeMedia(media.url, kind);
          media.duration = meta.duration;
          if (meta.width) media.width = meta.width;
          if (meta.height) media.height = meta.height;
        } else if (kind === "photo") {
          const dim = await probeImage(media.url);
          media.width = dim.width;
          media.height = dim.height;
          media.duration = 4; // duración por defecto en timeline
        }
        await DB.saveMedia({
          id: media.id, kind: media.kind, name: media.name,
          type: media.type, size: media.size, blob: media.blob,
          duration: media.duration, width: media.width, height: media.height
        });
        State.mediaCache.set(media.id, media);
        addClipFromMedia(media);
      } catch (e) {
        logError("import", e);
        toast(`No se pudo importar "${file.name}"`, "error");
      }
    }
    renderTimeline();
    renderPreviewFrame();
  }

  function probeMedia(url, kind) {
    return new Promise((resolve, reject) => {
      const el = kind === "video" ? document.createElement("video") : new Audio();
      el.preload = "metadata";
      el.src = url;
      el.onloadedmetadata = () => {
        resolve({
          duration: isFinite(el.duration) ? el.duration : 0,
          width: el.videoWidth || 0,
          height: el.videoHeight || 0
        });
      };
      el.onerror = () => reject(new Error("metadata error"));
    });
  }
  function probeImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = reject;
      img.src = url;
    });
  }

  function addClipFromMedia(media) {
    const trackType = media.kind === "audio" ? "audio" : "video";
    // colocar al final de la pista
    const track = State.project.tracks[trackType];
    let start = 0;
    for (const c of track) {
      const end = (c.start || 0) + (c.duration || 0);
      if (end > start) start = end;
    }
    const clip = {
      id: uid(),
      mediaId: media.id,
      type: media.kind, // video | photo | audio
      start,
      duration: media.duration || 4,
      mediaOffset: 0,    // offset dentro del medio original
      speed: 1,
      volume: 1,
      name: media.name
    };
    track.push(clip);
    State.selectedClipId = clip.id;
    markDirty();
  }

  /* =========================================================
     FORMATO
     ========================================================= */
  function getFormat() {
    return FORMAT_PRESETS.find(f => f.id === State.project.formatId) || FORMAT_PRESETS[0];
  }
  function applyFormatToPreview() {
    const fmt = getFormat();
    const canvas = $("#preview-canvas");
    canvas.width = fmt.w;
    canvas.height = fmt.h;
    const container = $("#preview-container");
    container.style.setProperty("--aspect", fmt.aspect);
    // safe zone
    let sz = container.querySelector(".safe-zone");
    if (fmt.safe) {
      if (!sz) { sz = document.createElement("div"); sz.className = "safe-zone"; container.appendChild(sz); }
    } else if (sz) {
      sz.remove();
    }
  }

  /* =========================================================
     RENDER — línea de tiempo y preview
     ========================================================= */
  function renderAll() {
    applyFormatToPreview();
    renderTimeline();
    renderPreviewFrame();
    updateTimeLabels();
  }

  function renderTimeline() {
    const pxPerSec = State.timelineZoom;
    const total = Math.max(10, computeProjectDuration(State.project) + 4);
    const widthPx = total * pxPerSec;

    // ruler
    const ruler = $("#timeline-ruler");
    ruler.innerHTML = "";
    const rulerInner = document.createElement("div");
    rulerInner.style.width = widthPx + "px";
    rulerInner.style.height = "100%";
    rulerInner.style.position = "relative";
    const step = pxPerSec >= 60 ? 1 : (pxPerSec >= 20 ? 5 : 10);
    for (let t = 0; t <= total; t += step) {
      const tick = document.createElement("div");
      tick.style.cssText = `position:absolute;left:${t*pxPerSec}px;top:0;bottom:0;width:1px;background:rgba(255,255,255,.15)`;
      const lbl = document.createElement("div");
      lbl.style.cssText = `position:absolute;left:${t*pxPerSec+3}px;top:2px;font-size:.65rem;color:var(--muted)`;
      lbl.textContent = fmtTime(t).replace(/\.0$/, "");
      rulerInner.appendChild(tick);
      rulerInner.appendChild(lbl);
    }
    ruler.appendChild(rulerInner);

    // tracks
    for (const trackType of ["video", "audio", "text"]) {
      const content = document.querySelector(`[data-track-content="${trackType}"]`);
      content.style.width = widthPx + "px";
      content.innerHTML = "";
      for (const clip of State.project.tracks[trackType]) {
        const el = document.createElement("div");
        el.className = "clip " + trackType + (clip.id === State.selectedClipId ? " selected" : "");
        el.style.left = (clip.start * pxPerSec) + "px";
        el.style.width = (clip.duration * pxPerSec) + "px";
        el.dataset.clipId = clip.id;
        el.textContent = clip.name || (trackType === "text" ? clip.content : clip.type);

        const hL = document.createElement("div"); hL.className = "handle left";
        const hR = document.createElement("div"); hR.className = "handle right";
        el.appendChild(hL); el.appendChild(hR);

        attachClipInteractions(el, clip, trackType);
        content.appendChild(el);
      }
    }

    updatePlayhead();
  }

  function attachClipInteractions(el, clip, trackType) {
    let mode = null; // "move" | "trimL" | "trimR"
    let startX = 0;
    let origStart = 0;
    let origDuration = 0;

    const onDown = (e) => {
      const t = e.touches ? e.touches[0] : e;
      startX = t.clientX;
      origStart = clip.start;
      origDuration = clip.duration;
      const target = e.target;
      if (target.classList.contains("handle")) {
        mode = target.classList.contains("left") ? "trimL" : "trimR";
      } else {
        mode = "move";
        State.selectedClipId = clip.id;
        renderTimeline();
      }
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
      document.addEventListener("touchmove", onMove, { passive: false });
      document.addEventListener("touchend", onUp);
      e.stopPropagation();
    };
    const onMove = (e) => {
      if (!mode) return;
      const t = e.touches ? e.touches[0] : e;
      const dx = t.clientX - startX;
      const dt = dx / State.timelineZoom;
      if (mode === "move") {
        clip.start = Math.max(0, origStart + dt);
      } else if (mode === "trimL") {
        const newStart = Math.max(0, origStart + dt);
        const delta = newStart - origStart;
        const newDur = Math.max(0.2, origDuration - delta);
        clip.start = newStart;
        clip.duration = newDur;
      } else if (mode === "trimR") {
        clip.duration = Math.max(0.2, origDuration + dt);
      }
      renderTimeline();
      renderPreviewFrame();
      if (e.cancelable) e.preventDefault();
    };
    const onUp = () => {
      if (mode) markDirty();
      mode = null;
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onUp);
    };

    el.addEventListener("mousedown", onDown);
    el.addEventListener("touchstart", onDown, { passive: false });
  }

  function updatePlayhead() {
    const ph = $("#playhead");
    const x = State.currentTime * State.timelineZoom;
    ph.style.left = (72 + x) + "px"; // 72px = ancho del label de pista
  }

  function updateTimeLabels() {
    $("#time-current").textContent = fmtTime(State.currentTime);
    $("#time-total").textContent = fmtTime(computeProjectDuration(State.project));
  }

  /* =========================================================
     RENDER — canvas de vista previa
     ========================================================= */
  async function renderPreviewFrame() {
    const canvas = $("#preview-canvas");
    const ctx = canvas.getContext("2d");
    const fmt = getFormat();
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const t = State.currentTime;

    // video/photo
    const videoClips = State.project.tracks.video
      .filter(c => t >= c.start && t < c.start + c.duration)
      .sort((a, b) => a.start - b.start);
    for (const clip of videoClips) {
      const media = await getMediaObj(clip.mediaId);
      if (!media) continue;
      const mediaT = clip.mediaOffset + (t - clip.start) * clip.speed;
      if (clip.type === "video") {
        await drawVideoFrame(ctx, media, mediaT, canvas.width, canvas.height);
      } else if (clip.type === "photo") {
        await drawPhotoFrame(ctx, media, canvas.width, canvas.height);
      }
    }

    // texto
    const textClips = State.project.tracks.text
      .filter(c => t >= c.start && t < c.start + c.duration);
    for (const clip of textClips) {
      drawTextOverlay(ctx, clip, canvas.width, canvas.height);
    }
  }

  async function getMediaObj(id) {
    if (State.mediaCache.has(id)) return State.mediaCache.get(id);
    const rec = await DB.getMedia(id);
    if (!rec) return null;
    const obj = { ...rec, url: URL.createObjectURL(rec.blob) };
    State.mediaCache.set(id, obj);
    return obj;
  }

  const videoElCache = new WeakMap();
  async function drawVideoFrame(ctx, media, mediaT, W, H) {
    let v = videoElCache.get(media);
    if (!v) {
      v = document.createElement("video");
      v.src = media.url;
      v.muted = true;
      v.playsInline = true;
      v.preload = "auto";
      v.setAttribute("playsinline", "");
      videoElCache.set(media, v);
    }
    if (!v.readyState) {
      await new Promise((res) => {
        const onReady = () => { v.removeEventListener("loadeddata", onReady); res(); };
        v.addEventListener("loadeddata", onReady);
        v.load();
      });
    }
    try {
      // seeking preciso
      if (Math.abs((v.currentTime || 0) - mediaT) > 0.15) {
        await new Promise((res, rej) => {
          const onSeek = () => { v.removeEventListener("seeked", onSeek); res(); };
          v.addEventListener("seeked", onSeek);
          v.currentTime = clamp(mediaT, 0, Math.max(0, (v.duration || 0) - 0.05));
          setTimeout(res, 600);
        });
      }
      drawCover(ctx, v, W, H);
    } catch (e) { logError("drawVideo", e); }
  }

  const imgElCache = new WeakMap();
  async function drawPhotoFrame(ctx, media, W, H) {
    let img = imgElCache.get(media);
    if (!img) {
      img = new Image();
      img.src = media.url;
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      imgElCache.set(media, img);
    }
    drawCover(ctx, img, W, H);
  }

  function drawCover(ctx, src, W, H) {
    const sw = src.videoWidth || src.naturalWidth;
    const sh = src.videoHeight || src.naturalHeight;
    if (!sw || !sh) return;
    const r = Math.max(W / sw, H / sh);
    const dw = sw * r, dh = sh * r;
    const dx = (W - dw) / 2, dy = (H - dh) / 2;
    ctx.drawImage(src, dx, dy, dw, dh);
  }

  function drawTextOverlay(ctx, clip, W, H) {
    const size = clip.size || 80;
    const color = clip.color || "#ffffff";
    const bg = clip.bg || "#000000";
    const bgOp = (clip.bgOpacity ?? 50) / 100;
    const style = clip.style || "tiktok";
    const text = clip.content || "";
    ctx.save();
    ctx.font = `bold ${size}px -apple-system, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const metrics = ctx.measureText(text);
    const tw = metrics.width + 40;
    const th = size * 1.4;
    const x = W / 2;
    const y = style === "subtitle" ? H * 0.82 : (style === "tiktok" ? H * 0.5 : H * 0.2);
    if (bgOp > 0) {
      ctx.fillStyle = bg;
      ctx.globalAlpha = bgOp;
      roundRect(ctx, x - tw / 2, y - th / 2, tw, th, 14);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (style === "tiktok") {
      ctx.fillStyle = "rgba(0,0,0,.55)";
      ctx.fillText(text, x + 3, y + 3);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* =========================================================
     REPRODUCCIÓN
     ========================================================= */
  let rafId = null;
  let lastFrameTs = 0;
  let audioCtx = null;
  let audioSources = [];

  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }

  async function play() {
    if (State.playing) return;
    const total = computeProjectDuration(State.project);
    if (total <= 0) { toast("Agrega clips a la línea de tiempo"); return; }
    State.playing = true;
    $("#btn-play").textContent = "⏸";
    lastFrameTs = performance.now();

    // audio
    stopAudioSources();
    const ac = getAudioCtx();
    if (ac) {
      if (ac.state === "suspended") await ac.resume();
      const nowT = State.currentTime;
      for (const clip of State.project.tracks.audio.concat(State.project.tracks.video.filter(c => c.type === "video"))) {
        if (clip.type === "photo") continue;
        const end = clip.start + clip.duration;
        if (end <= nowT) continue;
        const media = await getMediaObj(clip.mediaId);
        if (!media) continue;
        const when = Math.max(0, clip.start - nowT);
        try {
          const buf = await decodeMediaBuffer(media);
          if (!buf) continue;
          const src = ac.createBufferSource();
          src.buffer = buf;
          src.playbackRate.value = clip.speed || 1;
          const gain = ac.createGain();
          gain.gain.value = clip.volume ?? 1;
          src.connect(gain).connect(ac.destination);
          const offset = (nowT > clip.start) ? (nowT - clip.start) * clip.speed : 0;
          src.start(ac.currentTime + when, offset);
          audioSources.push({ src, stopAt: when + (clip.duration / clip.speed) });
        } catch (e) { logError("audioPlay", e); }
      }
    }

    const tick = (ts) => {
      const dt = (ts - lastFrameTs) / 1000;
      lastFrameTs = ts;
      State.currentTime += dt;
      const totalNow = computeProjectDuration(State.project);
      if (State.currentTime >= totalNow) {
        State.currentTime = totalNow;
        pause();
        return;
      }
      renderPreviewFrame();
      updatePlayhead();
      updateTimeLabels();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    State.playing = false;
    $("#btn-play").textContent = "▶";
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    stopAudioSources();
  }

  function stopAudioSources() {
    const ac = audioCtx;
    if (!ac) { audioSources = []; return; }
    const now = ac.currentTime;
    for (const s of audioSources) {
      try {
        const remain = Math.max(0, (s.stopAt || 0));
        s.src.stop(now + remain + 0.02);
      } catch (e) {}
    }
    audioSources = [];
  }

  const bufferCache = new WeakMap();
  async function decodeMediaBuffer(media) {
    if (bufferCache.has(media.blob)) return bufferCache.get(media.blob);
    const ac = getAudioCtx();
    if (!ac) return null;
    try {
      const arr = await media.blob.arrayBuffer();
      const buf = await ac.decodeAudioData(arr);
      bufferCache.set(media.blob, buf);
      return buf;
    } catch (e) { logError("decodeAudio", e); return null; }
  }

  /* =========================================================
     HERRAMIENTAS — paneles
     ========================================================= */
  function setToolPanel(html) {
    const p = $("#tool-panel");
    if (!html) { p.classList.add("hidden"); p.innerHTML = ""; return; }
    p.innerHTML = html;
    p.classList.remove("hidden");
  }

  function getSelectedClip() {
    if (!State.selectedClipId) return null;
    for (const k of ["video", "audio", "text"]) {
      const c = State.project.tracks[k].find(x => x.id === State.selectedClipId);
      if (c) return { clip: c, track: k };
    }
    return null;
  }

  function showCutPanel() {
    const sel = getSelectedClip();
    if (!sel) { setToolPanel(`<p class="muted small">Selecciona un clip en la línea de tiempo para cortar o dividir.</p>`); return; }
    const { clip } = sel;
    setToolPanel(`
      <div class="row"><strong>Clip:</strong> <span class="muted small">${clip.name || clip.type}</span></div>
      <div class="row">
        <label>Inicio (s) <input id="cut-start" type="number" step="0.1" min="0" value="${clip.start.toFixed(2)}"></label>
        <label>Duración (s) <input id="cut-dur" type="number" step="0.1" min="0.1" value="${clip.duration.toFixed(2)}"></label>
      </div>
      <div class="actions">
        <button class="btn ghost" id="btn-split">✂️ Dividir en el playhead</button>
        <button class="btn danger" id="btn-delete-clip">🗑️ Borrar clip</button>
        <button class="btn primary" id="btn-apply-cut">Aplicar</button>
      </div>
    `);
    $("#btn-split").onclick = () => splitClipAtPlayhead();
    $("#btn-delete-clip").onclick = () => deleteSelectedClip();
    $("#btn-apply-cut").onclick = () => {
      const s = parseFloat($("#cut-start").value);
      const d = parseFloat($("#cut-dur").value);
      if (!isFinite(s) || !isFinite(d) || d <= 0) { toast("Valores inválidos", "error"); return; }
      clip.start = Math.max(0, s);
      clip.duration = d;
      markDirty();
      renderTimeline();
      renderPreviewFrame();
      toast("Corte aplicado", "ok");
    };
  }

  function splitClipAtPlayhead() {
    const sel = getSelectedClip();
    if (!sel) { toast("Selecciona un clip primero", "error"); return; }
    const { clip, track } = sel;
    const t = State.currentTime;
    if (t <= clip.start + 0.05 || t >= clip.start + clip.duration - 0.05) {
      toast("Coloca el playhead dentro del clip", "error"); return;
    }
    const leftDur = t - clip.start;
    const rightDur = clip.duration - leftDur;
    const newClip = {
      ...clip,
      id: uid(),
      start: t,
      duration: rightDur,
      mediaOffset: clip.mediaOffset + leftDur * clip.speed
    };
    clip.duration = leftDur;
    State.project.tracks[track].push(newClip);
    State.selectedClipId = newClip.id;
    markDirty();
    renderTimeline();
    toast("Clip dividido", "ok");
  }

  function deleteSelectedClip() {
    const sel = getSelectedClip();
    if (!sel) return;
    const arr = State.project.tracks[sel.track];
    const i = arr.findIndex(c => c.id === sel.clip.id);
    if (i >= 0) arr.splice(i, 1);
    State.selectedClipId = null;
    markDirty();
    renderTimeline();
    renderPreviewFrame();
    toast("Clip eliminado", "ok");
  }

  function showSpeedPanel() {
    const sel = getSelectedClip();
    if (!sel || sel.track === "text") {
      setToolPanel(`<p class="muted small">Selecciona un clip de video o audio para cambiar su velocidad.</p>`);
      return;
    }
    const { clip } = sel;
    const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4, 6, 8];
    setToolPanel(`
      <div class="row"><strong>Velocidad actual:</strong> <span id="speed-val">${clip.speed}x</span></div>
      <div class="row"><input id="speed-range" type="range" min="0.1" max="8" step="0.05" value="${clip.speed}"></div>
      <div class="row" style="flex-wrap:wrap;gap:6px">
        ${speeds.map(s => `<button class="btn ghost small" data-s="${s}">${s}x</button>`).join("")}
      </div>
      <div class="actions">
        <button class="btn ghost" id="btn-reverse">🔄 Reversa (visual)</button>
        <button class="btn ghost" id="btn-freeze">❄️ Congelar cuadro</button>
      </div>
    `);
    const range = $("#speed-range");
    const val = $("#speed-val");
    range.oninput = () => {
      const v = parseFloat(range.value);
      clip.speed = v;
      val.textContent = v.toFixed(2) + "x";
    };
    range.onchange = () => markDirty();
    $$("[data-s]").forEach(b => b.onclick = () => {
      const v = parseFloat(b.dataset.s);
      clip.speed = v;
      range.value = v;
      val.textContent = v.toFixed(2) + "x";
      markDirty();
    });
    $("#btn-reverse").onclick = () => toast("Reversa disponible en Fase 2", "");
    $("#btn-freeze").onclick = () => toast("Congelar cuadro disponible en Fase 2", "");
  }

  function showFormatPanel() {
    const list = $("#format-list");
    list.innerHTML = "";
    for (const f of FORMAT_PRESETS) {
      const el = document.createElement("div");
      el.className = "preset" + (f.id === State.project.formatId ? " active" : "");
      el.innerHTML = `<strong>${f.name}</strong><small>${f.sub}</small>`;
      el.onclick = () => {
        State.project.formatId = f.id;
        applyFormatToPreview();
        markDirty();
        renderTimeline();
        renderPreviewFrame();
        closeModal("modal-format");
        setToolPanel(null);
        toast("Formato aplicado: " + f.name, "ok");
      };
      list.appendChild(el);
    }
    openModal("modal-format");
  }

  function showAudioPanel() {
    const sel = getSelectedClip();
    if (!sel || (sel.track !== "audio" && sel.clip.type !== "video")) {
      setToolPanel(`<p class="muted small">Selecciona un clip de audio o video para ajustar volumen y fundidos.</p>`);
      return;
    }
    const { clip } = sel;
    setToolPanel(`
      <div class="row"><label>Volumen <input id="vol-range" type="range" min="0" max="2" step="0.05" value="${clip.volume ?? 1}"></label></div>
      <div class="row">
        <label>Fade in (s) <input id="fade-in" type="number" min="0" step="0.1" value="${clip.fadeIn || 0}"></label>
        <label>Fade out (s) <input id="fade-out" type="number" min="0" step="0.1" value="${clip.fadeOut || 0}"></label>
      </div>
      <div class="actions">
        <button class="btn ghost" id="btn-extract-audio">🎵 Extraer audio (video)</button>
        <button class="btn primary" id="btn-apply-audio">Aplicar</button>
      </div>
    `);
    $("#btn-apply-audio").onclick = () => {
      clip.volume = parseFloat($("#vol-range").value);
      clip.fadeIn = parseFloat($("#fade-in").value) || 0;
      clip.fadeOut = parseFloat($("#fade-out").value) || 0;
      markDirty();
      toast("Audio actualizado", "ok");
    };
    $("#btn-extract-audio").onclick = () => {
      if (sel.track !== "video" || sel.clip.type !== "video") { toast("Selecciona un clip de video", "error"); return; }
      toast("Extracción de audio disponible en Fase 2", "");
    };
  }

  /* =========================================================
     EXPORTACIÓN
     ========================================================= */
  function renderExportPresets() {
    const grid = $("#format-presets");
    grid.innerHTML = "";
    for (const f of FORMAT_PRESETS) {
      const el = document.createElement("div");
      el.className = "preset" + (f.id === State.project.formatId ? " active" : "");
      el.innerHTML = `<strong>${f.name}</strong><small>${f.sub}</small>`;
      el.onclick = () => {
        State.project.formatId = f.id;
        applyFormatToPreview();
        markDirty();
        renderExportPresets();
        updateExportSummary();
        const hint = $("#export-safezone-hint");
        if (f.safe) hint.classList.remove("hidden"); else hint.classList.add("hidden");
      };
      grid.appendChild(el);
    }
  }

  function updateExportSummary() {
    const fmt = getFormat();
    const dur = computeProjectDuration(State.project);
    const q = document.querySelector('input[name="quality"]:checked').value;
    const bps = q === "high" ? 8_000_000 : (q === "medium" ? 4_500_000 : 2_000_000);
    const sizeMB = ((bps * dur) / 8 / 1024 / 1024).toFixed(1);
    $("#sum-resolution").textContent = `${fmt.w}×${fmt.h}`;
    $("#sum-duration").textContent = fmtTime(dur);
    $("#sum-size").textContent = `~${sizeMB} MB`;
    $("#sum-format").textContent = `WebM/MP4 · ${fmt.name}`;
  }

  async function startExport() {
    const fmt = getFormat();
    const dur = computeProjectDuration(State.project);
    if (dur <= 0) { toast("No hay nada que exportar", "error"); return; }
    if (dur > fmt.limitSec) {
      toast(`Este formato limita a ${fmtTime(fmt.limitSec)}. Acorta tu proyecto.`, "error");
      return;
    }

    const q = document.querySelector('input[name="quality"]:checked').value;
    const videoBits = q === "high" ? 8_000_000 : (q === "medium" ? 4_500_000 : 2_000_000);
    const audioBits = q === "high" ? 192_000 : (q === "medium" ? 128_000 : 96_000);
    const watermark = $("#opt-watermark").checked;

    $("#export-progress-wrap").classList.remove("hidden");
    $("#btn-start-export").disabled = true;
    $("#btn-export-share").disabled = true;
    setExportStatus("Preparando canvas…", 0);

    // canvas offscreen de resolución final
    const off = document.createElement("canvas");
    off.width = fmt.w;
    off.height = fmt.h;
    const octx = off.getContext("2d");

    // stream del canvas
    const fps = 30;
    const canvasStream = off.captureStream ? off.captureStream(fps) : off.mozCaptureStream(fps);
    const tracks = canvasStream.getVideoTracks();

    // audio mixto via WebAudio + destination stream
    const ac = getAudioCtx();
    let audioDest = null;
    let audioNodes = [];
    if (ac) {
      audioDest = ac.createMediaStreamDestination();
      // preparar buffers
      for (const clip of State.project.tracks.audio.concat(State.project.tracks.video.filter(c => c.type === "video"))) {
        if (clip.type === "photo") continue;
        const media = await getMediaObj(clip.mediaId);
        if (!media) continue;
        const buf = await decodeMediaBuffer(media);
        if (!buf) continue;
        const src = ac.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = clip.speed || 1;
        const gain = ac.createGain();
        gain.gain.value = clip.volume ?? 1;
        // fades
        const now = ac.currentTime;
        const startAt = clip.start;
        const endAt = clip.start + clip.duration;
        if (clip.fadeIn) {
          gain.gain.setValueAtTime(0, now + startAt);
          gain.gain.linearRampToValueAtTime(clip.volume ?? 1, now + startAt + clip.fadeIn);
        }
        if (clip.fadeOut) {
          gain.gain.setValueAtTime(clip.volume ?? 1, now + endAt - clip.fadeOut);
          gain.gain.linearRampToValueAtTime(0, now + endAt);
        }
        src.connect(gain).connect(audioDest);
        const offset = 0;
        // programar inicio relativo al tiempo de render
        audioNodes.push({ src, startAt, offset });
      }
      for (const t of audioDest.stream.getAudioTracks()) tracks.push(t);
    }

    const mixedStream = new MediaStream(tracks);

    // elegir mimeType
    const candidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ];
    let mime = "";
    for (const c of candidates) { if (MediaRecorder.isTypeSupported(c)) { mime = c; break; } }
    if (!mime) { toast("Tu navegador no soporta grabación de video", "error"); resetExportUI(); return; }

    const recorder = new MediaRecorder(mixedStream, {
      mimeType: mime,
      videoBitsPerSecond: videoBits,
      audioBitsPerSecond: audioBits
    });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.size > 0) chunks.push(e.data); };

    const abortCtrl = new AbortController();
    State.exportAbort = abortCtrl;

    recorder.onstop = async () => {
      try {
        setExportStatus("Finalizando…", 100);
        const blob = new Blob(chunks, { type: "video/webm" });
        const ext = "webm";
        const fileName = `${State.project.name || "magicstudio"}.${ext}`;
        State.lastExport = { blob, fileName };
        setExportStatus("Listo ✅", 100);
        $("#btn-export-share").disabled = false;
        toast("Exportación terminada", "ok");
      } catch (e) {
        logError("export-stop", e);
        toast("Error al finalizar la exportación", "error");
      }
    };

    recorder.start(1000);

    // iniciar audio sources programados
    if (ac && audioDest) {
      const base = ac.currentTime + 0.2;
      for (const n of audioNodes) {
        try { n.src.start(base + n.startAt, n.offset); } catch (e) {}
      }
    }

    // bucle de render
    const startTs = performance.now();
    let canceled = false;
    abortCtrl.signal.addEventListener("abort", () => { canceled = true; });

    const renderLoop = async () => {
      const elapsed = (performance.now() - startTs) / 1000 - 0.2;
      if (canceled) return;
      if (elapsed >= dur) {
        try { recorder.stop(); } catch (e) {}
        mixedStream.getTracks().forEach(t => t.stop());
        return;
      }
      State.currentTime = elapsed;
      // render en canvas offscreen
      octx.fillStyle = "#000";
      octx.fillRect(0, 0, off.width, off.height);
      const t = elapsed;
      const videoClips = State.project.tracks.video
        .filter(c => t >= c.start && t < c.start + c.duration);
      for (const clip of videoClips) {
        const media = await getMediaObj(clip.mediaId);
        if (!media) continue;
        const mediaT = clip.mediaOffset + (t - clip.start) * clip.speed;
        if (clip.type === "video") await drawVideoFrameCtx(octx, media, mediaT, off.width, off.height);
        else if (clip.type === "photo") await drawPhotoFrameCtx(octx, media, off.width, off.height);
      }
      const textClips = State.project.tracks.text.filter(c => t >= c.start && t < c.start + c.duration);
      for (const clip of textClips) drawTextOverlay(octx, clip, off.width, off.height);
      if (watermark) {
        octx.save();
        octx.globalAlpha = 0.55;
        octx.font = `bold ${Math.round(off.height * 0.022)}px sans-serif`;
        octx.fillStyle = "#fff";
        octx.textAlign = "right";
        octx.fillText("MagicStudio", off.width - 20, off.height - 20);
        octx.restore();
      }

      const pct = Math.round((elapsed / dur) * 100);
      setExportStatus(`Renderizando… ${fmtTime(elapsed)} / ${fmtTime(dur)}`, pct);
      updatePlayhead();
      updateTimeLabels();
      renderPreviewFrame();

      requestAnimationFrame(renderLoop);
    };
    requestAnimationFrame(renderLoop);
  }

  async function drawVideoFrameCtx(ctx, media, mediaT, W, H) {
    // reutiliza la misma lógica que la preview
    await drawVideoFrame(ctx, media, mediaT, W, H);
  }
  async function drawPhotoFrameCtx(ctx, media, W, H) {
    await drawPhotoFrame(ctx, media, W, H);
  }

  function setExportStatus(text, pct) {
    $("#export-status").textContent = text;
    $("#export-percent").textContent = pct + "%";
    $("#export-bar").style.width = pct + "%";
  }
  function resetExportUI() {
    $("#export-progress-wrap").classList.add("hidden");
    $("#btn-start-export").disabled = false;
    $("#btn-export-share").disabled = true;
    setExportStatus("Preparando…", 0);
  }

  async function shareOrSaveExport() {
    const data = State.lastExport;
    if (!data) return;
    const file = new File([data.blob], data.fileName, { type: data.blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "MagicStudio", text: "Video exportado" });
        toast("Compartido", "ok");
        return;
      } catch (e) {
        if (e.name !== "AbortError") logError("share", e);
      }
    }
    // fallback: descarga
    const url = URL.createObjectURL(data.blob);
    const a = document.createElement("a");
    a.href = url; a.download = data.fileName;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast("Archivo guardado en descargas", "ok");
  }

  /* =========================================================
     EVENTOS GENERALES
     ========================================================= */
  function bindUI() {
    // Home
    $("#btn-new-project").onclick = async () => {
      const p = newProject();
      await DB.saveProject(p);
      await openProject(p.id);
    };
    $("#btn-open-settings").onclick = () => showScreen("screen-settings");

    // Editor
    $("#btn-back-home").onclick = async () => {
      if (State.project) await DB.saveProject(State.project);
      pause();
      showScreen("screen-home");
      renderHome();
    };
    $("#project-name").oninput = (e) => {
      State.project.name = e.target.value || "Sin título";
      scheduleSave();
    };
    $("#btn-undo").onclick = undo;
    $("#btn-redo").onclick = redo;
    $("#btn-export").onclick = () => {
      renderExportPresets();
      updateExportSummary();
      showScreen("screen-export");
    };

    // Play
    $("#btn-play").onclick = () => State.playing ? pause() : play();

    // Timeline zoom
    $("#btn-timeline-zoom-in").onclick = () => { State.timelineZoom = clamp(State.timelineZoom * 1.25, 20, 400); renderTimeline(); };
    $("#btn-timeline-zoom-out").onclick = () => { State.timelineZoom = clamp(State.timelineZoom / 1.25, 20, 400); renderTimeline(); };

    // Seek en ruler
    $("#timeline-ruler").addEventListener("click", (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left + $("#timeline-scroll").scrollLeft;
      State.currentTime = clamp(x / State.timelineZoom, 0, computeProjectDuration(State.project));
      updatePlayhead(); updateTimeLabels(); renderPreviewFrame();
    });

    // Tools
    $$(".tool-btn").forEach(b => b.onclick = () => {
      const tool = b.dataset.tool;
      $$(".tool-btn").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      if (tool === "media") openModal("modal-import");
      else if (tool === "text") openModal("modal-text");
      else if (tool === "audio") showAudioPanel();
      else if (tool === "cut") showCutPanel();
      else if (tool === "speed") showSpeedPanel();
      else if (tool === "format") showFormatPanel();
    });

    // Import modals
    $("#file-video").onchange = (e) => { importFiles("video", e.target.files); closeModal("modal-import"); e.target.value = ""; };
    $("#file-photo").onchange = (e) => { importFiles("photo", e.target.files); closeModal("modal-import"); e.target.value = ""; };
    $("#file-audio").onchange = (e) => { importFiles("audio", e.target.files); closeModal("modal-import"); e.target.value = ""; };

    // Text modal
    $("#btn-add-text").onclick = () => {
      const content = $("#text-content").value.trim();
      if (!content) { toast("Escribe un texto", "error"); return; }
      const size = parseInt($("#text-size").value, 10);
      const color = $("#text-color").value;
      const bg = $("#text-bg").value;
      const bgOpacity = parseInt($("#text-bg-opacity").value, 10);
      const style = $("#text-style").value;
      const duration = parseFloat($("#text-duration").value) || 3;
      const track = State.project.tracks.text;
      let start = 0;
      for (const c of track) { const e = c.start + c.duration; if (e > start) start = e; }
      const clip = {
        id: uid(), content, size, color, bg, bgOpacity, style,
        start, duration, name: content.slice(0, 24)
      };
      track.push(clip);
      State.selectedClipId = clip.id;
      markDirty();
      renderTimeline();
      renderPreviewFrame();
      closeModal("modal-text");
      $("#text-content").value = "";
      toast("Texto agregado", "ok");
    };

    // Modales cerrar
    $$("[data-close]").forEach(b => b.onclick = (e) => {
      const m = e.target.closest(".modal");
      if (m) m.classList.add("hidden");
    });

    // Export
    $("#btn-export-back").onclick = () => showScreen("screen-editor");
    $$('input[name="quality"]').forEach(r => r.onchange = updateExportSummary);
    $("#btn-start-export").onclick = startExport;
    $("#btn-export-cancel").onclick = () => {
      if (State.exportAbort) State.exportAbort.abort();
      resetExportUI();
      toast("Exportación cancelada");
    };
    $("#btn-export-share").onclick = shareOrSaveExport;

    // Settings
    $("#btn-settings-back").onclick = () => showScreen("screen-home");
    $$('input[name="theme"]').forEach(r => r.onchange = () => {
      document.body.classList.toggle("theme-amoled", r.value === "amoled");
      localStorage.setItem("ms-theme", r.value);
    });
    $$('input[name="preview-quality"]').forEach(r => r.onchange = () => {
      State.previewQuality = r.value;
      localStorage.setItem("ms-preview", r.value);
      toast("Calidad de vista previa: " + r.value, "ok");
    });
    $("#btn-clear-storage").onclick = async () => {
      if (!confirm("¿Borrar TODOS los proyectos? Esta acción no se puede deshacer.")) return;
      await DB.clearAll();
      State.mediaCache.clear();
      toast("Almacenamiento limpiado", "ok");
      renderHome();
    };
    $("#btn-save-ai-key").onclick = () => {
      const v = $("#input-ai-key").value.trim();
      if (v) localStorage.setItem("ms-ai-key", v); else localStorage.removeItem("ms-ai-key");
      toast("Clave guardada en tu teléfono", "ok");
    };
    $("#btn-test-ai-key").onclick = async () => {
      const k = localStorage.getItem("ms-ai-key");
      const status = $("#ai-key-status");
      status.classList.remove("hidden");
      if (!k) { status.textContent = "No hay clave guardada."; return; }
      if (!navigator.onLine) { status.textContent = "Sin conexión a internet."; return; }
      status.textContent = "Probando conexión…";
      try {
        const r = await fetch("https://generativelanguage.googleapis.com/v1/models?key=" + encodeURIComponent(k));
        if (r.ok) status.textContent = "✅ Conexión correcta.";
        else status.textContent = "❌ Clave inválida o error " + r.status;
      } catch (e) {
        status.textContent = "❌ Error de red.";
      }
    };

    // Cargar ajustes guardados
    const theme = localStorage.getItem("ms-theme") || "dark";
    document.querySelector(`input[name="theme"][value="${theme}"]`).checked = true;
    if (theme === "amoled") document.body.classList.add("theme-amoled");
    const pq = localStorage.getItem("ms-preview") || "medium";
    document.querySelector(`input[name="preview-quality"][value="${pq}"]`).checked = true;
    State.previewQuality = pq;
    const k = localStorage.getItem("ms-ai-key") || "";
    $("#input-ai-key").value = k;

    // Atajos teclado
    document.addEventListener("keydown", (e) => {
      if (!$("#screen-editor").classList.contains("active")) return;
      if (e.target.matches("input, textarea")) return;
      if (e.code === "Space") { e.preventDefault(); State.playing ? pause() : play(); }
      if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.shiftKey && e.key === "Z"))) { e.preventDefault(); redo(); }
      if (e.key === "Delete" || e.key === "Backspace") { if (State.selectedClipId) deleteSelectedClip(); }
    });
  }

  /* =========================================================
     SERVICE WORKER & PWA
     ========================================================= */
  async function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    try {
      await navigator.serviceWorker.register("./sw.js");
    } catch (e) {
      logError("sw-register", e);
    }
  }

  /* =========================================================
     INIT
     ========================================================= */
  async function init() {
    try {
      bindUI();
      await renderHome();
      await registerSW();
    } catch (e) {
      logError("init", e);
      toast("Error al iniciar la app", "error");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
