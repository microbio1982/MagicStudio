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
    if (!t) return;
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
     IndexedDB
     ========================================================= */
  const DB = (() => {
    const DB_NAME = "magicstudio-db";
    const DB_VERSION = 1;
    let dbp = null;

    function open() {
      if (dbp) return dbp;
      dbp = new Promise((resolve, reject) => {
        if (!("indexedDB" in window)) {
          reject(new Error("Tu navegador no soporta IndexedDB."));
          return;
        }
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("projects")) db.createObjectStore("projects", { keyPath: "id" });
          if (!db.objectStoreNames.contains("media")) db.createObjectStore("media", { keyPath: "id" });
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
        return tx("projects", "readonly", s => new Promise((res, rej) => {
          const r = s.getAll();
          r.onsuccess = () => res(r.result || []);
          r.onerror = () => rej(r.error);
        }));
      },
      async getProject(id) {
        return tx("projects", "readonly", s => new Promise((res, rej) => {
          const r = s.get(id);
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        }));
      },
      async saveProject(p) { return tx("projects", "readwrite", s => s.put(p)); },
      async deleteProject(id) { return tx("projects", "readwrite", s => s.delete(id)); },
      async saveMedia(m) { return tx("media", "readwrite", s => s.put(m)); },
      async getMedia(id) {
        return tx("media", "readonly", s => new Promise((res, rej) => {
          const r = s.get(id);
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        }));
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
     Estado
     ========================================================= */
  const State = {
    project: null,
    mediaCache: new Map(),
    history: [],
    historyIndex: -1,
    playing: false,
    currentTime: 0,
    selectedClipId: null,
    timelineZoom: 80,
    previewQuality: "medium",
    exportAbort: null,
    activeRecorder: null,
    lastExport: null
  };

  function newProject(name = "Sin título", formatId = "shorts") {
    return {
      id: uid(),
      name,
      formatId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tracks: { video: [], audio: [], text: [] },
      aiNote: false
    };
  }
  function cloneProject(p) { return JSON.parse(JSON.stringify(p)); }
  function pushHistory() {
    if (!State.project) return;
    State.history = State.history.slice(0, State.historyIndex + 1);
    State.history.push(cloneProject(State.project));
    State.historyIndex = State.history.length - 1;
    if (State.history.length > 200) { State.history.shift(); State.historyIndex--; }
  }
  function undo() {
    if (State.historyIndex <= 0) { toast("Nada que deshacer"); return; }
    State.historyIndex--;
    State.project = cloneProject(State.history[State.historyIndex]);
    renderAll(); toast("Deshecho");
  }
  function redo() {
    if (State.historyIndex >= State.history.length - 1) { toast("Nada que rehacer"); return; }
    State.historyIndex++;
    State.project = cloneProject(State.history[State.historyIndex]);
    renderAll(); toast("Rehecho");
  }
  function markDirty() {
    if (!State.project) return;
    State.project.updatedAt = Date.now();
    pushHistory();
    scheduleSave();
  }
  let saveTimer = null;
  function scheduleSave() {
    if (!State.project) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try { await DB.saveProject(State.project); }
      catch (e) { logError("save", e); toast("No se pudo guardar el proyecto", "error"); }
    }, 400);
  }

  /* =========================================================
     Splash Screen
     ========================================================= */
  function hideSplash() {
    const splash = $("#splash");
    if (!splash) return;
    splash.classList.add("hide");
    setTimeout(() => { if (splash.parentNode) splash.remove(); }, 600);
  }

  /* =========================================================
     Navegación
     ========================================================= */
  function showScreen(id) {
    $$(".screen").forEach(s => s.classList.remove("active"));
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
    window.scrollTo(0, 0);
  }

  /* =========================================================
     HOME
     ========================================================= */
  async function renderHome() {
    const list = $("#projects-list");
    if (!list) return;
    let projects = [];
    try { projects = await DB.listProjects(); }
    catch (e) { logError("listProjects", e); toast("No se pudieron cargar los proyectos", "error"); }
    projects.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    if (projects.length === 0) {
      list.innerHTML = `<div class="empty-state"><div class="empty-icon">🎬</div><p>Aún no tienes proyectos.</p><p class="muted small">Toca "Nuevo proyecto" para empezar.</p></div>`;
      return;
    }
    list.innerHTML = "";
    for (const p of projects) {
      const fmt = FORMAT_PRESETS.find(f => f.id === p.formatId) || FORMAT_PRESETS[0];
      const dur = computeProjectDuration(p);
      const card = document.createElement("div");
      card.className = "project-card";
      card.innerHTML = `<div class="project-thumb">🎞️</div>
        <div class="project-info"><h4></h4><p>${fmt.name} · ${fmt.sub} · ${fmtTime(dur)}</p><p class="muted small">Modificado ${new Date(p.updatedAt || Date.now()).toLocaleString("es-MX")}</p></div>
        <div class="project-actions">
          <button class="icon-btn" data-act="open" title="Abrir">▶</button>
          <button class="icon-btn" data-act="delete" title="Eliminar">🗑️</button>
        </div>`;
      card.querySelector("h4").textContent = p.name || "Sin título";
      card.querySelector('[data-act="open"]').addEventListener("click", () => openProject(p.id));
      card.querySelector('[data-act="delete"]').addEventListener("click", async () => {
        if (!confirm(`¿Eliminar "${p.name || "Sin título"}"?`)) return;
        try { await DB.deleteProject(p.id); toast("Proyecto eliminado", "ok"); renderHome(); }
        catch (e) { logError("delete", e); toast("No se pudo eliminar", "error"); }
      });
      list.appendChild(card);
    }
  }

  function computeProjectDuration(p) {
    if (!p || !p.tracks) return 0;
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
      p.tracks = p.tracks || { video: [], audio: [], text: [] };
      p.tracks.video = p.tracks.video || [];
      p.tracks.audio = p.tracks.audio || [];
      p.tracks.text = p.tracks.text || [];
      State.project = p;
      State.history = [cloneProject(p)];
      State.historyIndex = 0;
      State.currentTime = 0;
      State.selectedClipId = null;
      $("#project-name").value = p.name || "Sin título";
      applyFormatToPreview();
      showScreen("screen-editor");
      renderAll();
    } catch (e) { logError("openProject", e); toast("No se pudo abrir el proyecto", "error"); }
  }

  /* =========================================================
     IMPORT
     ========================================================= */
  function openModal(id) { const m = $("#" + id); if (m) m.classList.remove("hidden"); }
  function closeModal(id) { const m = $("#" + id); if (m) m.classList.add("hidden"); }

  async function importFiles(kind, files) {
    if (!files || files.length === 0 || !State.project) return;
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
        if (kind === "video" || kind === "audio") {
          const meta = await probeMedia(media.url, kind);
          media.duration = meta.duration;
          if (meta.width) media.width = meta.width;
          if (meta.height) media.height = meta.height;
        } else if (kind === "photo") {
          const dim = await probeImage(media.url);
          media.width = dim.width;
          media.height = dim.height;
          media.duration = 4;
        }
        await DB.saveMedia({
          id: media.id,
          kind: media.kind,
          name: media.name,
          type: media.type,
          size: media.size,
          blob: media.blob,
          duration: media.duration,
          width: media.width,
          height: media.height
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
    updateTimeLabels();
  }

  function probeMedia(url, kind) {
    return new Promise((resolve, reject) => {
      const el = kind === "video" ? document.createElement("video") : new Audio();
      el.preload = "metadata";
      el.src = url;
      el.onloadedmetadata = () => resolve({
        duration: isFinite(el.duration) ? el.duration : 0,
        width: el.videoWidth || 0,
        height: el.videoHeight || 0
      });
      el.onerror = () => reject(new Error("Error al leer metadatos del archivo"));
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
    const track = State.project.tracks[trackType];
    let start = 0;
    for (const c of track) {
      const end = (c.start || 0) + (c.duration || 0);
      if (end > start) start = end;
    }
    const clip = {
      id: uid(),
      mediaId: media.id,
      type: media.kind,
      start,
      duration: media.duration || 4,
      mediaOffset: 0,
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
    if (!State.project) return FORMAT_PRESETS[2];
    return FORMAT_PRESETS.find(f => f.id === State.project.formatId) || FORMAT_PRESETS[0];
  }
  function applyFormatToPreview() {
    const fmt = getFormat();
    const canvas = $("#preview-canvas");
    if (canvas) {
      canvas.width = fmt.w;
      canvas.height = fmt.h;
    }
    const container = $("#preview-container");
    if (!container) return;
    container.style.setProperty("--aspect", fmt.aspect);
    let sz = container.querySelector(".safe-zone");
    if (fmt.safe) {
      if (!sz) {
        sz = document.createElement("div");
        sz.className = "safe-zone";
        container.appendChild(sz);
      }
    } else if (sz) {
      sz.remove();
    }
  }

  /* =========================================================
     RENDER
     ========================================================= */
  function renderAll() {
    applyFormatToPreview();
    renderTimeline();
    renderPreviewFrame();
    updateTimeLabels();
  }

  function renderTimeline() {
    if (!State.project) return;
    const pxPerSec = State.timelineZoom;
    const total = Math.max(10, computeProjectDuration(State.project) + 4);
    const widthPx = total * pxPerSec;
    const ruler = $("#timeline-ruler");
    if (ruler) {
      ruler.innerHTML = "";
      const rulerInner = document.createElement("div");
      rulerInner.style.width = widthPx + "px";
      rulerInner.style.height = "100%";
      rulerInner.style.position = "relative";
      const step = pxPerSec >= 60 ? 1 : (pxPerSec >= 20 ? 5 : 10);
      for (let t = 0; t <= total; t += step) {
        const tick = document.createElement("div");
        tick.style.cssText = `position:absolute;left:${t * pxPerSec}px;top:0;bottom:0;width:1px;background:rgba(255,255,255,.15)`;
        const lbl = document.createElement("div");
        lbl.style.cssText = `position:absolute;left:${t * pxPerSec + 3}px;top:2px;font-size:.65rem;color:var(--muted)`;
        lbl.textContent = fmtTime(t).replace(/\.0$/, "");
        rulerInner.appendChild(tick);
        rulerInner.appendChild(lbl);
      }
      ruler.appendChild(rulerInner);
    }

    for (const trackType of ["video", "audio", "text"]) {
      const content = document.querySelector(`[data-track-content="${trackType}"]`);
      if (!content) continue;
      content.style.width = widthPx + "px";
      content.innerHTML = "";
      for (const clip of (State.project.tracks[trackType] || [])) {
        const clipEl = document.createElement("div");
        clipEl.className = "clip " + trackType + (clip.id === State.selectedClipId ? " selected" : "");
        clipEl.style.left = (clip.start * pxPerSec) + "px";
        clipEl.style.width = Math.max(16, clip.duration * pxPerSec) + "px";
        clipEl.dataset.clipId = clip.id;
        clipEl.textContent = clip.name || (trackType === "text" ? clip.content : clip.type);
        const hL = document.createElement("div"); hL.className = "handle left";
        const hR = document.createElement("div"); hR.className = "handle right";
        clipEl.appendChild(hL);
        clipEl.appendChild(hR);
        attachClipInteractions(clipEl, clip);
        content.appendChild(clipEl);
      }
    }
    updatePlayhead();
  }

  function attachClipInteractions(clipEl, clip) {
    let mode = null, startX = 0, origStart = 0, origDuration = 0;
    const onDown = (e) => {
      const t = e.touches ? e.touches[0] : e;
      startX = t.clientX;
      origStart = clip.start;
      origDuration = clip.duration;
      const target = e.target;
      if (target && target.classList && target.classList.contains("handle")) {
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
      const dx = t.clientX - startX, dt = dx / State.timelineZoom;
      if (mode === "move") {
        clip.start = Math.max(0, origStart + dt);
      } else if (mode === "trimL") {
        const newStart = Math.max(0, origStart + dt);
        const delta = newStart - origStart;
        clip.start = newStart;
        clip.duration = Math.max(0.2, origDuration - delta);
      } else if (mode === "trimR") {
        clip.duration = Math.max(0.2, origDuration + dt);
      }
      renderTimeline();
      renderPreviewFrame();
      updateTimeLabels();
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
    clipEl.addEventListener("mousedown", onDown);
    clipEl.addEventListener("touchstart", onDown, { passive: false });
  }

  function updatePlayhead() {
    const ph = $("#playhead");
    if (ph) ph.style.left = (72 + State.currentTime * State.timelineZoom) + "px";
  }
  function updateTimeLabels() {
    const cur = $("#time-current");
    const tot = $("#time-total");
    if (cur) cur.textContent = fmtTime(State.currentTime);
    if (tot) tot.textContent = fmtTime(computeProjectDuration(State.project));
  }

  /* =========================================================
     CANVAS PREVIEW
     ========================================================= */
  async function renderPreviewFrame() {
    if (!State.project) return;
    const canvas = $("#preview-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const t = State.currentTime;
    const videoClips = (State.project.tracks.video || [])
      .filter(c => t >= c.start && t < c.start + c.duration)
      .sort((a, b) => a.start - b.start);
    for (const clip of videoClips) {
      const media = await getMediaObj(clip.mediaId);
      if (!media) continue;
      const mediaT = (clip.mediaOffset || 0) + (t - clip.start) * (clip.speed || 1);
      if (clip.type === "video") await drawVideoFrame(ctx, media, mediaT, canvas.width, canvas.height);
      else if (clip.type === "photo") await drawPhotoFrame(ctx, media, canvas.width, canvas.height);
    }
    const textClips = (State.project.tracks.text || []).filter(c => t >= c.start && t < c.start + c.duration);
    for (const clip of textClips) drawTextOverlay(ctx, clip, canvas.width, canvas.height);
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
      if (Math.abs((v.currentTime || 0) - mediaT) > 0.15) {
        await new Promise((res) => {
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
    const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
    if (!sw || !sh) return;
    const r = Math.max(W / sw, H / sh), dw = sw * r, dh = sh * r;
    ctx.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }

  function drawTextOverlay(ctx, clip, W, H) {
    const size = clip.size || 80, color = clip.color || "#ffffff", bg = clip.bg || "#000000";
    const bgOp = (clip.bgOpacity ?? 50) / 100, style = clip.style || "tiktok", text = clip.content || "";
    ctx.save();
    ctx.font = `bold ${size}px -apple-system, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const metrics = ctx.measureText(text), tw = metrics.width + 40, th = size * 1.4;
    const x = W / 2, y = style === "subtitle" ? H * 0.82 : (style === "tiktok" ? H * 0.5 : H * 0.2);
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
     PLAY
     ========================================================= */
  let rafId = null, lastFrameTs = 0, audioCtx = null, audioSources = [];
  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }

  async function play() {
    if (State.playing || !State.project) return;
    const total = computeProjectDuration(State.project);
    if (total <= 0) { toast("Agrega clips a la línea de tiempo"); return; }
    State.playing = true;
    $("#btn-play").textContent = "⏸";
    lastFrameTs = performance.now();
    stopAudioSources();
    const ac = getAudioCtx();
    if (ac) {
      if (ac.state === "suspended") await ac.resume();
      const nowT = State.currentTime;
      for (const clip of (State.project.tracks.audio || []).concat((State.project.tracks.video || []).filter(c => c.type === "video"))) {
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
          const offset = (nowT > clip.start) ? (nowT - clip.start) * (clip.speed || 1) : 0;
          src.start(ac.currentTime + when, offset);
          audioSources.push({ src, stopAt: when + (clip.duration / (clip.speed || 1)) });
        } catch (e) { logError("audioPlay", e); }
      }
    }
    const tick = (ts) => {
      if (!State.playing) return;
      const dt = (ts - lastFrameTs) / 1000;
      lastFrameTs = ts;
      State.currentTime += dt;
      const totalNow = computeProjectDuration(State.project);
      if (State.currentTime >= totalNow) {
        State.currentTime = totalNow;
        pause();
        updatePlayhead();
        updateTimeLabels();
        renderPreviewFrame();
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
      try { s.src.stop(now + Math.max(0, s.stopAt || 0) + 0.02); } catch (e) {}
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
     HERRAMIENTAS
     ========================================================= */
  function setToolPanel(html) {
    const p = $("#tool-panel");
    if (!p) return;
    if (!html) { p.classList.add("hidden"); p.innerHTML = ""; return; }
    p.innerHTML = html;
    p.classList.remove("hidden");
  }
  function getSelectedClip() {
    if (!State.selectedClipId || !State.project) return null;
    for (const k of ["video", "audio", "text"]) {
      const c = (State.project.tracks[k] || []).find(x => x.id === State.selectedClipId);
      if (c) return { clip: c, track: k };
    }
    return null;
  }

  function showCutPanel() {
    const sel = getSelectedClip();
    if (!sel) {
      setToolPanel(`<p class="muted small">Selecciona un clip en la línea de tiempo para cortar o dividir.</p>`);
      return;
    }
    const { clip } = sel;
    setToolPanel(`<div class="row"><strong>Clip:</strong> <span class="muted small">${clip.name || clip.type}</span></div>
      <div class="row"><label>Inicio (s) <input id="cut-start" type="number" step="0.1" min="0" value="${clip.start.toFixed(2)}"></label><label>Duración (s) <input id="cut-dur" type="number" step="0.1" min="0.1" value="${clip.duration.toFixed(2)}"></label></div>
      <div class="actions"><button class="btn ghost" id="btn-split">✂️ Dividir en el playhead</button><button class="btn danger" id="btn-delete-clip">🗑️ Borrar clip</button><button class="btn primary" id="btn-apply-cut">Aplicar</button></div>`);
    $("#btn-split").onclick = () => splitClipAtPlayhead();
    $("#btn-delete-clip").onclick = () => deleteSelectedClip();
    $("#btn-apply-cut").onclick = () => {
      const s = parseFloat($("#cut-start").value), d = parseFloat($("#cut-dur").value);
      if (!isFinite(s) || !isFinite(d) || d <= 0) { toast("Valores inválidos", "error"); return; }
      clip.start = Math.max(0, s);
      clip.duration = d;
      markDirty();
      renderTimeline();
      renderPreviewFrame();
      updateTimeLabels();
      toast("Corte aplicado", "ok");
    };
  }

  function splitClipAtPlayhead() {
    const sel = getSelectedClip();
    if (!sel) { toast("Selecciona un clip primero", "error"); return; }
    const { clip, track } = sel;
    const t = State.currentTime;
    if (t <= clip.start + 0.05 || t >= clip.start + clip.duration - 0.05) {
      toast("Coloca el playhead dentro del clip", "error");
      return;
    }
    const leftDur = t - clip.start;
    const newClip = {
      ...clip,
      id: uid(),
      start: t,
      duration: clip.duration - leftDur,
      mediaOffset: (clip.mediaOffset || 0) + leftDur * (clip.speed || 1)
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
    updateTimeLabels();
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
    setToolPanel(`<div class="row"><strong>Velocidad actual:</strong> <span id="speed-val">${clip.speed || 1}x</span></div>
      <div class="row"><input id="speed-range" type="range" min="0.1" max="8" step="0.05" value="${clip.speed || 1}"></div>
      <div class="row" style="flex-wrap:wrap;gap:6px">${speeds.map(s => `<button class="btn ghost small" data-s="${s}">${s}x</button>`).join("")}</div>
      <div class="actions"><button class="btn ghost" id="btn-reverse">🔄 Reversa (visual)</button><button class="btn ghost" id="btn-freeze">❄️ Congelar cuadro</button></div>`);
    const range = $("#speed-range"), val = $("#speed-val");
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
    setToolPanel(`<div class="row"><label>Volumen <input id="vol-range" type="range" min="0" max="2" step="0.05" value="${clip.volume ?? 1}"></label></div>
      <div class="row"><label>Fade in (s) <input id="fade-in" type="number" min="0" step="0.1" value="${clip.fadeIn || 0}"></label><label>Fade out (s) <input id="fade-out" type="number" min="0" step="0.1" value="${clip.fadeOut || 0}"></label></div>
      <div class="actions"><button class="btn ghost" id="btn-extract-audio">🎵 Extraer audio (video)</button><button class="btn primary" id="btn-apply-audio">Aplicar</button></div>`);
    $("#btn-apply-audio").onclick = () => {
      clip.volume = parseFloat($("#vol-range").value);
      clip.fadeIn = parseFloat($("#fade-in").value) || 0;
      clip.fadeOut = parseFloat($("#fade-out").value) || 0;
      markDirty();
      toast("Audio actualizado", "ok");
    };
    $("#btn-extract-audio").onclick = () => {
      if (sel.track !== "video" || sel.clip.type !== "video") {
        toast("Selecciona un clip de video", "error");
        return;
      }
      toast("Extracción de audio disponible en Fase 2", "");
    };
  }

  /* =========================================================
     EXPORT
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
        if (f.safe) hint.classList.remove("hidden");
        else hint.classList.add("hidden");
      };
      grid.appendChild(el);
    }
  }
  function updateExportSummary() {
    const fmt = getFormat(), dur = computeProjectDuration(State.project);
    const qEl = document.querySelector('input[name="quality"]:checked');
    const q = qEl ? qEl.value : "medium";
    const bps = q === "high" ? 8_000_000 : (q === "medium" ? 4_500_000 : 2_000_000);
    const sizeMB = ((bps * dur) / 8 / 1024 / 1024).toFixed(1);
    $("#sum-resolution").textContent = `${fmt.w}×${fmt.h}`;
    $("#sum-duration").textContent = fmtTime(dur);
    $("#sum-size").textContent = `~${sizeMB} MB`;
    $("#sum-format").textContent = `WebM/MP4 · ${fmt.name}`;
  }

  async function startExport() {
    if (!State.project) return;
    const fmt = getFormat(), dur = computeProjectDuration(State.project);
    if (dur <= 0) { toast("No hay nada que exportar", "error"); return; }
    if (dur > fmt.limitSec) { toast(`Este formato limita a ${fmtTime(fmt.limitSec)}. Acorta tu proyecto.`, "error"); return; }
    const qEl = document.querySelector('input[name="quality"]:checked');
    const q = qEl ? qEl.value : "medium";
    const videoBits = q === "high" ? 8_000_000 : (q === "medium" ? 4_500_000 : 2_000_000);
    const audioBits = q === "high" ? 192_000 : (q === "medium" ? 128_000 : 96_000);
    const watermark = $("#opt-watermark").checked;
    $("#export-progress-wrap").classList.remove("hidden");
    $("#btn-start-export").disabled = true;
    $("#btn-export-share").disabled = true;
    setExportStatus("Preparando canvas…", 0);

    const off = document.createElement("canvas");
    off.width = fmt.w;
    off.height = fmt.h;
    const octx = off.getContext("2d");
    const fps = 30;
    const canvasStream = off.captureStream ? off.captureStream(fps) : off.mozCaptureStream(fps);
    const tracks = canvasStream.getVideoTracks();

    const ac = getAudioCtx();
    let audioDest = null, audioNodes = [];
    if (ac) {
      if (ac.state === "suspended") await ac.resume();
      audioDest = ac.createMediaStreamDestination();
      for (const clip of (State.project.tracks.audio || []).concat((State.project.tracks.video || []).filter(c => c.type === "video"))) {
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
        const now = ac.currentTime, startAt = clip.start, endAt = clip.start + clip.duration;
        if (clip.fadeIn) {
          gain.gain.setValueAtTime(0, now + startAt);
          gain.gain.linearRampToValueAtTime(clip.volume ?? 1, now + startAt + clip.fadeIn);
        }
        if (clip.fadeOut) {
          gain.gain.setValueAtTime(clip.volume ?? 1, now + endAt - clip.fadeOut);
          gain.gain.linearRampToValueAtTime(0, now + endAt);
        }
        src.connect(gain).connect(audioDest);
        audioNodes.push({ src, startAt, offset: 0 });
      }
      for (const t of audioDest.stream.getAudioTracks()) tracks.push(t);
    }

    const mixedStream = new MediaStream(tracks);
    const candidates = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    let mime = "";
    for (const c of candidates) {
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) {
        mime = c;
        break;
      }
    }
    if (!mime) {
      toast("Tu navegador no soporta grabación de video", "error");
      resetExportUI();
      return;
    }

    const recorder = new MediaRecorder(mixedStream, {
      mimeType: mime,
      videoBitsPerSecond: videoBits,
      audioBitsPerSecond: audioBits
    });
    State.activeRecorder = recorder;
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    const abortCtrl = new AbortController();
    State.exportAbort = abortCtrl;

    recorder.onstop = () => {
      State.activeRecorder = null;
      mixedStream.getTracks().forEach(t => t.stop());
      for (const n of audioNodes) { try { n.src.stop(); } catch (e) {} }
      if (abortCtrl.signal.aborted) return;
      try {
        setExportStatus("Finalizando…", 100);
        const blob = new Blob(chunks, { type: "video/webm" });
        const fileName = `${(State.project.name || "magicstudio").trim().replace(/\s+/g, "_")}.webm`;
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

    if (ac && audioDest) {
      const base = ac.currentTime + 0.2;
      for (const n of audioNodes) { try { n.src.start(base + n.startAt, n.offset); } catch (e) {} }
    }

    const startTs = performance.now();
    let canceled = false;
    abortCtrl.signal.addEventListener("abort", () => {
      canceled = true;
      try { if (recorder.state !== "inactive") recorder.stop(); } catch (e) {}
    });

    const renderLoop = async () => {
      if (canceled) return;
      const elapsed = (performance.now() - startTs) / 1000 - 0.2;
      if (elapsed >= dur) {
        try { if (recorder.state !== "inactive") recorder.stop(); } catch (e) {}
        return;
      }
      if (elapsed >= 0) {
        State.currentTime = elapsed;
        octx.fillStyle = "#000";
        octx.fillRect(0, 0, off.width, off.height);
        const videoClips = (State.project.tracks.video || []).filter(c => elapsed >= c.start && elapsed < c.start + c.duration);
        for (const clip of videoClips) {
          const media = await getMediaObj(clip.mediaId);
          if (!media) continue;
          const mediaT = (clip.mediaOffset || 0) + (elapsed - clip.start) * (clip.speed || 1);
          if (clip.type === "video") await drawVideoFrame(octx, media, mediaT, off.width, off.height);
          else if (clip.type === "photo") await drawPhotoFrame(octx, media, off.width, off.height);
        }
        const textClips = (State.project.tracks.text || []).filter(c => elapsed >= c.start && elapsed < c.start + c.duration);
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
        const pct = Math.min(99, Math.round((elapsed / dur) * 100));
        setExportStatus(`Renderizando… ${fmtTime(elapsed)} / ${fmtTime(dur)}`, pct);
        updatePlayhead();
        updateTimeLabels();
      }
      requestAnimationFrame(renderLoop);
    };
    requestAnimationFrame(renderLoop);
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
    if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      try {
        await navigator.share({ files: [file], title: "MagicStudio", text: "Video exportado" });
        toast("Compartido", "ok");
        return;
      } catch (e) {
        if (e.name !== "AbortError") logError("share", e);
      }
    }
    const url = URL.createObjectURL(data.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = data.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast("Archivo guardado en descargas", "ok");
  }

  /* =========================================================
     EVENTOS
     ========================================================= */
  function bindUI() {
    $("#btn-new-project").onclick = async () => {
      try {
        const p = newProject();
        await DB.saveProject(p);
        await openProject(p.id);
      } catch (e) {
        logError("newProject", e);
        toast("No se pudo crear el proyecto", "error");
      }
    };
    $("#btn-open-settings").onclick = () => showScreen("screen-settings");
    $("#btn-back-home").onclick = async () => {
      if (State.project) {
        try { await DB.saveProject(State.project); } catch (e) { logError("saveOnBack", e); }
      }
      pause();
      showScreen("screen-home");
      renderHome();
    };
    $("#project-name").oninput = (e) => {
      if (!State.project) return;
      State.project.name = e.target.value || "Sin título";
      scheduleSave();
    };
    $("#btn-undo").onclick = undo;
    $("#btn-redo").onclick = redo;
    $("#btn-export").onclick = () => {
      if (!State.project) return;
      pause();
      renderExportPresets();
      updateExportSummary();
      showScreen("screen-export");
    };
    $("#btn-play").onclick = () => State.playing ? pause() : play();
    $("#btn-timeline-zoom-in").onclick = () => { State.timelineZoom = clamp(State.timelineZoom * 1.25, 20, 400); renderTimeline(); };
    $("#btn-timeline-zoom-out").onclick = () => { State.timelineZoom = clamp(State.timelineZoom / 1.25, 20, 400); renderTimeline(); };
    $("#timeline-ruler").addEventListener("click", (e) => {
      if (!State.project) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left + $("#timeline-scroll").scrollLeft;
      State.currentTime = clamp(x / State.timelineZoom, 0, computeProjectDuration(State.project));
      updatePlayhead();
      updateTimeLabels();
      renderPreviewFrame();
    });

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

    $("#file-video").onchange = (e) => { importFiles("video", e.target.files); closeModal("modal-import"); e.target.value = ""; };
    $("#file-photo").onchange = (e) => { importFiles("photo", e.target.files); closeModal("modal-import"); e.target.value = ""; };
    $("#file-audio").onchange = (e) => { importFiles("audio", e.target.files); closeModal("modal-import"); e.target.value = ""; };

    $("#btn-add-text").onclick = () => {
      if (!State.project) return;
      const content = $("#text-content").value.trim();
      if (!content) { toast("Escribe un texto", "error"); return; }
      const size = parseInt($("#text-size").value, 10) || 80;
      const color = $("#text-color").value || "#ffffff";
      const bg = $("#text-bg").value || "#000000";
      const bgOpacity = parseInt($("#text-bg-opacity").value, 10) || 0;
      const style = $("#text-style").value || "tiktok";
      const duration = parseFloat($("#text-duration").value) || 3;
      const track = State.project.tracks.text;
      let start = 0;
      for (const c of track) {
        const end = (c.start || 0) + (c.duration || 0);
        if (end > start) start = end;
      }
      const clip = { id: uid(), content, size, color, bg, bgOpacity, style, start, duration, name: content.slice(0, 24) };
      track.push(clip);
      State.selectedClipId = clip.id;
      markDirty();
      renderTimeline();
      renderPreviewFrame();
      updateTimeLabels();
      closeModal("modal-text");
      $("#text-content").value = "";
      toast("Texto agregado", "ok");
    };

    $$("[data-close]").forEach(b => b.onclick = (e) => {
      const m = e.target.closest(".modal");
      if (m) m.classList.add("hidden");
    });

    $("#btn-export-back").onclick = () => {
      showScreen("screen-editor");
      renderAll();
    };
    $$('input[name="quality"]').forEach(r => r.onchange = updateExportSummary);
    $("#btn-start-export").onclick = startExport;
    $("#btn-export-cancel").onclick = () => {
      if (State.exportAbort) State.exportAbort.abort();
      resetExportUI();
      toast("Exportación cancelada");
    };
    $("#btn-export-share").onclick = shareOrSaveExport;

    $("#btn-settings-back").onclick = () => { showScreen("screen-home"); renderHome(); };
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
      if (!confirm("¿Borrar TODOS los proyectos?")) return;
      await DB.clearAll();
      State.mediaCache.clear();
      toast("Almacenamiento limpiado", "ok");
      renderHome();
    };
    $("#btn-save-ai-key").onclick = () => {
      const v = $("#input-ai-key").value.trim();
      if (v) localStorage.setItem("ms-ai-key", v);
      else localStorage.removeItem("ms-ai-key");
      toast("Clave guardada en tu teléfono", "ok");
    };
    $("#btn-test-ai-key").onclick = async () => {
      const k = localStorage.getItem("ms-ai-key"), status = $("#ai-key-status");
      status.classList.remove("hidden");
      if (!k) { status.textContent = "No hay clave guardada."; return; }
      if (!navigator.onLine) { status.textContent = "Sin conexión a internet."; return; }
      status.textContent = "Probando conexión…";
      try {
        const r = await fetch("https://generativelanguage.googleapis.com/v1/models?key=" + encodeURIComponent(k));
        status.textContent = r.ok ? "✅ Conexión correcta." : "❌ Clave inválida o error " + r.status;
      } catch (e) { status.textContent = "❌ Error de red."; }
    };

    const theme = localStorage.getItem("ms-theme") || "dark";
    const themeRadio = document.querySelector(`input[name="theme"][value="${theme}"]`);
    if (themeRadio) themeRadio.checked = true;
    if (theme === "amoled") document.body.classList.add("theme-amoled");
    const pq = localStorage.getItem("ms-preview") || "medium";
    const pqRadio = document.querySelector(`input[name="preview-quality"][value="${pq}"]`);
    if (pqRadio) pqRadio.checked = true;
    State.previewQuality = pq;
    $("#input-ai-key").value = localStorage.getItem("ms-ai-key") || "";

    document.addEventListener("keydown", (e) => {
      if (!$("#screen-editor").classList.contains("active")) return;
      if (e.target.matches("input, textarea, select")) return;
      if (e.code === "Space") { e.preventDefault(); State.playing ? pause() : play(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) { e.preventDefault(); redo(); }
      if (e.key === "Delete" || e.key === "Backspace") { if (State.selectedClipId) deleteSelectedClip(); }
    });
  }

  /* =========================================================
     SERVICE WORKER
     ========================================================= */
  async function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    try { await navigator.serviceWorker.register("./sw.js"); } catch (e) { logError("sw-register", e); }
  }

  /* =========================================================
     INIT
     ========================================================= */
  async function init() {
    try {
      showScreen("screen-home");
      bindUI();
      await renderHome();
      await registerSW();
    } catch (e) {
      logError("init", e);
      toast("Error al iniciar la app", "error");
    }
    setTimeout(hideSplash, 600);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
