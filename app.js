Aquí tienes **`app.js`** solo y limpio, en un único bloque listo para copiar con un toque:

### Archivo 5: `app.js`

```javascript
'use strict';

const STORAGE_KEYS = {
  API_KEY: 'ms_gemini_api_key',
  TEXT_MODEL: 'ms_gemini_text_model',
  IMAGE_MODEL: 'ms_gemini_image_model',
  STORAGE_MODE: 'ms_storage_mode',
  DEFAULT_FPS: 'ms_default_fps',
  DEFAULT_WATERMARK: 'ms_default_watermark',
  LAST_PROJECT_ID: 'ms_last_project_id'
};

const ASPECT_PRESETS = {
  '9:16': { label: '9:16 TikTok / Reels / Stories', w: 1080, h: 1920, previewW: 540, previewH: 960, safeZone: true },
  '16:9': { label: '16:9 YouTube / 4K Horizontal', w: 1920, h: 1080, previewW: 960, previewH: 540, safeZone: false },
  '4:5': { label: '4:5 Instagram / Facebook Feed', w: 1080, h: 1350, previewW: 540, previewH: 675, safeZone: false },
  '1:1': { label: '1:1 Cuadrado Universal', w: 1080, h: 1080, previewW: 640, previewH: 640, safeZone: false }
};

const FILTER_PRESETS = {
  none: { label: 'Original', css: '' },
  vivid: { label: 'Vívido', css: 'saturate(1.38) contrast(1.08)' },
  cine: { label: 'Cine', css: 'contrast(1.18) saturate(0.88) brightness(0.96)' },
  vintage: { label: 'Vintage', css: 'sepia(0.32) contrast(0.95) brightness(1.04)' },
  cool: { label: 'Frío Cian', css: 'hue-rotate(14deg) saturate(1.12) brightness(1.02)' },
  warm: { label: 'Cálido', css: 'sepia(0.18) saturate(1.25) brightness(1.03)' },
  hc: { label: 'Alto Contraste', css: 'contrast(1.38) saturate(1.1)' },
  pastel: { label: 'Pastel', css: 'brightness(1.1) contrast(0.88) saturate(0.85)' }
};

const EFFECT_PRESETS = {
  none: 'Sin efecto',
  vignette: 'Viñeta suave',
  vhs: 'Retro VHS',
  glitch: 'Glitch RGB',
  glow: 'Resplandor',
  bw: 'Blanco y Negro',
  cinemaBars: 'Barras Cine'
};

const TRANSITION_PRESETS = {
  none: 'Corte limpio',
  fade: 'Fundido cruzado',
  slide: 'Deslizar',
  zoom: 'Zoom suave',
  blur: 'Desenfoque'
};

const SUBTITLE_TEMPLATES = {
  viral: {
    name: 'Gancho Viral / TikTok',
    font: 'Impact, Arial Black, sans-serif',
    size: 46,
    color: '#ffffff',
    bgColor: '#a855f7',
    bgOpacity: 0.92,
    yPercent: 72,
    animation: 'bounce',
    stroke: true
  },
  clean: {
    name: 'Subtítulo Limpio Inferior',
    font: 'system-ui, -apple-system, sans-serif',
    size: 32,
    color: '#ffffff',
    bgColor: '#0b0c10',
    bgOpacity: 0.65,
    yPercent: 84,
    animation: 'fade',
    stroke: false
  },
  capsule: {
    name: 'Cápsula Alto Contraste',
    font: 'system-ui, -apple-system, sans-serif',
    size: 34,
    color: '#0b0c10',
    bgColor: '#22d3ee',
    bgOpacity: 0.96,
    yPercent: 78,
    animation: 'slideUp',
    stroke: false
  },
  quote: {
    name: 'Cita / Reflexión',
    font: 'Georgia, serif',
    size: 36,
    color: '#f5f3ff',
    bgColor: '#141724',
    bgOpacity: 0.55,
    yPercent: 50,
    animation: 'typewriter',
    stroke: false
  },
  impact: {
    name: 'Título de Impacto',
    font: 'Impact, Arial Black, sans-serif',
    size: 54,
    color: '#fde047',
    bgColor: '#000000',
    bgOpacity: 0,
    yPercent: 28,
    animation: 'bounce',
    stroke: true
  }
};

const PROJECT_TEMPLATES = [
  {
    id: 'tpl-reels-viral',
    title: 'Reels Gancho Viral',
    cat: 'vertical',
    ratio: '9:16',
    filter: 'vivid',
    transition: 'zoom',
    bgMode: 'blur',
    subtitleTpl: 'viral',
    subtitleText: '¡NO HAGAS ESTO AL GRABAR!',
    gradient: 'linear-gradient(135deg, #a855f7, #22d3ee)'
  },
  {
    id: 'tpl-tiktok-tip',
    title: 'Tutorial Express 9:16',
    cat: 'vertical',
    ratio: '9:16',
    filter: 'cine',
    transition: 'slide',
    bgMode: 'blur',
    subtitleTpl: 'capsule',
    subtitleText: '3 pasos rápidos para lograrlo',
    gradient: 'linear-gradient(135deg, #22d3ee, #3b82f6)'
  },
  {
    id: 'tpl-quote-story',
    title: 'Reflexión Nocturna',
    cat: 'vertical',
    ratio: '9:16',
    filter: 'cool',
    transition: 'fade',
    bgMode: 'gradient',
    subtitleTpl: 'quote',
    subtitleText: 'La constancia supera al talento cuando el talento descansa.',
    gradient: 'linear-gradient(135deg, #1e1b4b, #7c3aed)'
  },
  {
    id: 'tpl-yt-cine',
    title: 'Vlog Cine YouTube',
    cat: 'horizontal',
    ratio: '16:9',
    filter: 'cine',
    transition: 'fade',
    bgMode: 'solid',
    subtitleTpl: 'clean',
    subtitleText: 'Bienvenidos a un nuevo capítulo',
    gradient: 'linear-gradient(135deg, #0f172a, #7c5cff)'
  },
  {
    id: 'tpl-feed-product',
    title: 'Producto 4:5 Feed',
    cat: 'social',
    ratio: '4:5',
    filter: 'warm',
    transition: 'zoom',
    bgMode: 'gradient',
    subtitleTpl: 'impact',
    subtitleText: 'NUEVA COLECCIÓN',
    gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)'
  },
  {
    id: 'tpl-square-promo',
    title: 'Cuadrado 1:1 Limpio',
    cat: 'social',
    ratio: '1:1',
    filter: 'pastel',
    transition: 'blur',
    bgMode: 'solid',
    subtitleTpl: 'capsule',
    subtitleText: 'Descúbrelo hoy mismo',
    gradient: 'linear-gradient(135deg, #06b6d4, #6366f1)'
  }
];

const STICKERS_LIST = ['🔥', '✨', '⚡', '🎬', '💜', '🚀', '👇', '💯', '😂', '🎯', '🎵', '📌', 'MX', 'NEW'];

class StorageManager {
  constructor() {
    this.db = null;
    this.dbName = 'MagicStudioDB';
    this.dbVersion = 1;
    this.hotCache = new Map();
  }

  getMode() {
    return localStorage.getItem(STORAGE_KEYS.STORAGE_MODE) || 'hybrid-beta';
  }

  async init() {
    if (this.db) return this.db;
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(this.dbName, this.dbVersion);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('media')) {
          db.createObjectStore('media', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('projects')) {
          db.createObjectStore('projects', { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        this.db = req.result;
        resolve(this.db);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async put(storeName, value) {
    await this.init();
    if (this.getMode() === 'hybrid-beta') {
      this.hotCache.set(`${storeName}:${value.id}`, value);
    }
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve(value);
      tx.onerror = () => reject(tx.error);
    });
  }

  async get(storeName, id) {
    const cacheKey = `${storeName}:${id}`;
    if (this.getMode() === 'hybrid-beta' && this.hotCache.has(cacheKey)) {
      return this.hotCache.get(cacheKey);
    }
    await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => {
        if (req.result && this.getMode() === 'hybrid-beta') {
          this.hotCache.set(cacheKey, req.result);
        }
        resolve(req.result || null);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async getAll(storeName) {
    await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async delete(storeName, id) {
    this.hotCache.delete(`${storeName}:${id}`);
    await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async clearAll() {
    this.hotCache.clear();
    await this.init();
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(['media', 'projects'], 'readwrite');
      tx.objectStore('media').clear();
      tx.objectStore('projects').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

const storage = new StorageManager();

const state = {
  project: null,
  selectedClipId: null,
  activeTool: null,
  currentTime: 0,
  isPlaying: false,
  pxPerSec: 72,
  showSafeZone: false,
  undoStack: [],
  redoStack: [],
  mediaCache: new Map(),
  audioCtx: null,
  audioDestination: null,
  audioNodes: new Map(),
  rafId: null,
  lastFrameTs: 0,
  deferredInstallPrompt: null,
  pendingImportAction: null,
  isExporting: false,
  exportAbort: false,
  lastExportBlob: null,
  lastExportFilename: '',
  micRecorder: null,
  micChunks: [],
  isRecordingMic: false
};

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createEmptyProject(name = 'Proyecto sin título', overrides = {}) {
  return {
    id: uid('proj'),
    name,
    updatedAt: Date.now(),
    aspectRatio: overrides.aspectRatio || '9:16',
    bgMode: overrides.bgMode || 'blur',
    bgColor: overrides.bgColor || '#0b0c10',
    bgGradA: overrides.bgGradA || '#1a1033',
    bgGradB: overrides.bgGradB || '#082f49',
    trackStates: {
      videoMuted: false,
      overlayHidden: false,
      textHidden: false,
      audioMuted: false
    },
    clips: overrides.clips || []
  };
}

const $ = (id) => document.getElementById(id);

function showToast(msg, isError = false, duration = 3200) {
  const container = $('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast-item${isError ? ' error' : ''}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, duration);
}

function formatTime(sec) {
  const s = Math.max(0, sec || 0);
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  const tenths = Math.floor((s % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function getProjectDuration() {
  if (!state.project || !state.project.clips.length) return 5;
  let maxEnd = 0;
  for (const c of state.project.clips) {
    maxEnd = Math.max(maxEnd, c.start + c.duration);
  }
  return Math.max(1, maxEnd);
}

function getSelectedClip() {
  if (!state.project || !state.selectedClipId) return null;
  return state.project.clips.find((c) => c.id === state.selectedClipId) || null;
}

let saveDebounceTimer = null;

function pushUndoState(customSnapshot = null) {
  if (!state.project) return;
  const snapshot = customSnapshot || JSON.stringify(state.project);
  state.undoStack.push(snapshot);
  if (state.undoStack.length > 35) state.undoStack.shift();
  state.redoStack = [];
  updateUndoRedoButtons();
}

function undo() {
  if (!state.undoStack.length) return;
  state.redoStack.push(JSON.stringify(state.project));
  state.project = JSON.parse(state.undoStack.pop());
  updateUndoRedoButtons();
  syncEditorAfterStateChange();
  showToast('Acción deshecha');
}

function redo() {
  if (!state.redoStack.length) return;
  state.undoStack.push(JSON.stringify(state.project));
  state.project = JSON.parse(state.redoStack.pop());
  updateUndoRedoButtons();
  syncEditorAfterStateChange();
  showToast('Acción rehecha');
}

function updateUndoRedoButtons() {
  $('btnUndo').disabled = state.undoStack.length === 0;
  $('btnRedo').disabled = state.redoStack.length === 0;
}

function scheduleSaveProject() {
  if (!state.project) return;
  state.project.updatedAt = Date.now();
  clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(async () => {
    try {
      const thumbDataUrl = captureCanvasThumbDataUrl();
      await storage.put('projects', {
        id: state.project.id,
        name: state.project.name,
        updatedAt: state.project.updatedAt,
        thumbnailDataUrl: thumbDataUrl,
        data: state.project
      });
      localStorage.setItem(STORAGE_KEYS.LAST_PROJECT_ID, state.project.id);
    } catch (err) {
      console.warn('Error al guardar proyecto:', err);
    }
  }, 450);
}

function captureCanvasThumbDataUrl() {
  try {
    const src = $('previewCanvas');
    const c = document.createElement('canvas');
    c.width = 108;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.drawImage(src, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.65);
  } catch {
    return '';
  }
}

async function registerMediaBlob(blob, name, mediaTypeHint = '', source = 'imported') {
  const id = uid('med');
  const mimeType = blob.type || (mediaTypeHint === 'audio' ? 'audio/webm' : 'image/png');
  let type = 'image';
  if (mimeType.startsWith('video/')) type = 'video';
  else if (mimeType.startsWith('audio/')) type = 'audio';

  const meta = await extractMediaMetadata(blob, type);
  const record = {
    id,
    name: name || `${type}_${Date.now()}`,
    type,
    mimeType,
    blob,
    width: meta.width,
    height: meta.height,
    duration: meta.duration,
    thumbUrl: meta.thumbUrl,
    createdAt: Date.now(),
    source
  };
  await storage.put('media', record);
  await ensureMediaLoaded(record);
  return record;
}

function extractMediaMetadata(blob, type) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    if (type === 'video') {
      const v = document.createElement('video');
      v.preload = 'metadata';
      v.muted = true;
      v.playsInline = true;
      v.src = url;
      const done = (w, h, d, thumbUrl) => {
        URL.revokeObjectURL(url);
        resolve({ width: w || 1080, height: h || 1920, duration: Math.max(0.5, d || 5), thumbUrl });
      };
      v.onloadeddata = () => {
        v.currentTime = Math.min(0.2, (v.duration || 1) / 2);
      };
      v.onseeked = () => {
        let thumbUrl = '';
        try {
          const c = document.createElement('canvas');
          c.width = 96;
          c.height = 96;
          c.getContext('2d').drawImage(v, 0, 0, 96, 96);
          thumbUrl = c.toDataURL('image/jpeg', 0.65);
        } catch {}
        done(v.videoWidth, v.videoHeight, v.duration, thumbUrl);
      };
      v.onerror = () => done(1080, 1920, 5, '');
    } else if (type === 'audio') {
      const a = document.createElement('audio');
      a.preload = 'metadata';
      a.src = url;
      a.onloadedmetadata = () => {
        const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 5;
        URL.revokeObjectURL(url);
        resolve({ width: 0, height: 0, duration: d, thumbUrl: '' });
      };
      a.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ width: 0, height: 0, duration: 5, thumbUrl: '' });
      };
    } else {
      const img = new Image();
      img.onload = () => {
        let thumbUrl = '';
        try {
          const c = document.createElement('canvas');
          c.width = 96;
          c.height = 96;
          c.getContext('2d').drawImage(img, 0, 0, 96, 96);
          thumbUrl = c.toDataURL('image/jpeg', 0.7);
        } catch {}
        URL.revokeObjectURL(url);
        resolve({ width: img.naturalWidth || 1080, height: img.naturalHeight || 1920, duration: 4, thumbUrl });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ width: 1080, height: 1920, duration: 4, thumbUrl: '' });
      };
      img.src = url;
    }
  });
}

async function ensureMediaLoaded(recordOrId) {
  const id = typeof recordOrId === 'string' ? recordOrId : recordOrId.id;
  if (state.mediaCache.has(id)) return state.mediaCache.get(id);

  const record = typeof recordOrId === 'string' ? await storage.get('media', id) : recordOrId;
  if (!record || !record.blob) return null;

  const url = URL.createObjectURL(record.blob);
  let el = null;
  let fallbackCanvas = null;

  if (record.type === 'video') {
    el = document.createElement('video');
    el.src = url;
    el.preload = 'auto';
    el.playsInline = true;
    el.muted = false;
    el.crossOrigin = 'anonymous';
    fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = record.width || 540;
    fallbackCanvas.height = record.height || 960;
    el.onseeked = () => {
      if (!state.isPlaying && !state.isExporting) {
        renderPreviewOnce();
      }
    };
    await new Promise((res) => {
      const finish = () => res();
      el.onloadeddata = finish;
      el.onerror = finish;
      setTimeout(finish, 1200);
    });
  } else if (record.type === 'audio') {
    el = document.createElement('audio');
    el.src = url;
    el.preload = 'auto';
  } else {
    el = new Image();
    el.src = url;
    await new Promise((res) => {
      el.onload = res;
      el.onerror = res;
    });
  }

  const entry = { record, url, el, fallbackCanvas };
  state.mediaCache.set(id, entry);
  return entry;
}

async function preloadProjectMedia(project) {
  const mediaIds = new Set();
  for (const clip of project.clips) {
    if (clip.mediaId) mediaIds.add(clip.mediaId);
  }
  await Promise.all([...mediaIds].map((id) => ensureMediaLoaded(id)));
}

function ensureAudioContext() {
  if (!state.audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    state.audioCtx = new Ctx();
    state.audioDestination = state.audioCtx.createMediaStreamDestination();
  }
  if (state.audioCtx.state === 'suspended') {
    state.audioCtx.resume().catch(() => {});
  }
  return state.audioCtx;
}

function getGainNodeForMedia(mediaId, mediaEl) {
  const ctx = ensureAudioContext();
  if (!ctx || !mediaEl) return null;
  if (state.audioNodes.has(mediaId)) {
    return state.audioNodes.get(mediaId);
  }
  try {
    const source = ctx.createMediaElementSource(mediaEl);
    const gain = ctx.createGain();
    source.connect(gain);
    gain.connect(ctx.destination);
    gain.connect(state.audioDestination);
    const node = { source, gain };
    state.audioNodes.set(mediaId, node);
    return node;
  } catch {
    return null;
  }
}

function pauseAllMediaElements() {
  for (const entry of state.mediaCache.values()) {
    if (entry.el && typeof entry.el.pause === 'function' && !entry.el.paused) {
      entry.el.pause();
    }
  }
}

function makeVideoOrImageClip(mediaRecord, startTime) {
  return {
    id: uid('clip'),
    track: 'video',
    mediaId: mediaRecord.id,
    mediaType: mediaRecord.type,
    name: mediaRecord.name,
    start: startTime,
    duration: mediaRecord.type === 'video' ? Math.max(0.5, mediaRecord.duration) : 4,
    trimStart: 0,
    maxDuration: mediaRecord.type === 'video' ? mediaRecord.duration : 60,
    muted: false,
    volume: 1,
    fadeIn: 0,
    fadeOut: 0,
    filter: 'none',
    effect: 'none',
    brightness: 100,
    contrast: 100,
    saturation: 100,
    mirror: false,
    transitionIn: { type: 'none', duration: 0.5 }
  };
}

function makeTextClip(text, startTime, templateKey = 'clean') {
  const tpl = SUBTITLE_TEMPLATES[templateKey] || SUBTITLE_TEMPLATES.clean;
  return {
    id: uid('txt'),
    track: 'text',
    name: text.slice(0, 22) || 'Texto',
    text,
    template: templateKey,
    start: startTime,
    duration: 3.5,
    fontFamily: tpl.font,
    fontSize: tpl.size,
    color: tpl.color,
    bgColor: tpl.bgColor,
    bgOpacity: tpl.bgOpacity,
    yPercent: tpl.yPercent,
    animation: tpl.animation,
    stroke: tpl.stroke
  };
}

function makeStickerOrOverlayClip({ mediaRecord = null, sticker = '', startTime = 0 }) {
  return {
    id: uid('ov'),
    track: 'overlay',
    mediaId: mediaRecord ? mediaRecord.id : null,
    mediaType: mediaRecord ? mediaRecord.type : 'sticker',
    sticker,
    name: sticker ? `Sticker ${sticker}` : (mediaRecord?.name || 'Superposición'),
    start: startTime,
    duration: mediaRecord && mediaRecord.type === 'video' ? Math.min(10, mediaRecord.duration) : 4,
    trimStart: 0,
    maxDuration: mediaRecord && mediaRecord.type === 'video' ? mediaRecord.duration : 60,
    xPercent: 50,
    yPercent: 45,
    scale: 0.45,
    opacity: 1
  };
}

function makeAvatarClip({ name, style, script, startTime }) {
  return {
    id: uid('av'),
    track: 'overlay',
    mediaType: 'avatar',
    name: `Avatar: ${name}`,
    avatarName: name,
    avatarStyle: style,
    avatarScript: script,
    start: startTime,
    duration: Math.max(4, Math.min(15, Math.ceil((script || '').length / 13))),
    xPercent: 50,
    yPercent: 50,
    scale: 0.55,
    opacity: 1
  };
}

function makeAudioClip(mediaRecord, startTime) {
  return {
    id: uid('aud'),
    track: 'audio',
    mediaId: mediaRecord.id,
    mediaType: 'audio',
    name: mediaRecord.name,
    start: startTime,
    duration: Math.max(0.5, mediaRecord.duration),
    trimStart: 0,
    maxDuration: mediaRecord.duration,
    muted: false,
    volume: 1,
    fadeIn: 0.2,
    fadeOut: 0.2
  };
}

function getNextVideoEndTime() {
  if (!state.project) return 0;
  return state.project.clips
    .filter((c) => c.track === 'video')
    .reduce((acc, c) => Math.max(acc, c.start + c.duration), 0);
}

function syncPreviewCanvasDimensions() {
  if (!state.project) return;
  const preset = ASPECT_PRESETS[state.project.aspectRatio] || ASPECT_PRESETS['9:16'];
  const canvas = $('previewCanvas');
  if (canvas.width !== preset.previewW || canvas.height !== preset.previewH) {
    canvas.width = preset.previewW;
    canvas.height = preset.previewH;
  }
  $('btnAspectBadge').textContent = state.project.aspectRatio;
  $('safeZoneOverlay').classList.toggle('hidden', !state.showSafeZone);
}

function drawFrameToCanvas(ctx, width, height, t, isExporting = false) {
  const proj = state.project;
  if (!proj) return;

  ctx.save();
  ctx.filter = 'none';
  if (proj.bgMode === 'gradient') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, proj.bgGradA || '#1a1033');
    grad.addColorStop(1, proj.bgGradB || '#082f49');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    ctx.fillStyle = proj.bgColor || '#0b0c10';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();

  const videoClips = proj.clips
    .filter((c) => c.track === 'video')
    .sort((a, b) => a.start - b.start);

  const activeIdx = videoClips.findIndex((c) => t >= c.start && t < c.start + c.duration);
  const activeClip = activeIdx >= 0 ? videoClips[activeIdx] : null;
  const prevClip = activeIdx > 0 ? videoClips[activeIdx - 1] : null;

  let drawnTransition = false;
  if (
    activeClip &&
    prevClip &&
    activeClip.transitionIn &&
    activeClip.transitionIn.type !== 'none'
  ) {
    const gap = activeClip.start - (prevClip.start + prevClip.duration);
    const transDur = Math.min(activeClip.transitionIn.duration || 0.5, activeClip.duration * 0.85);
    const localT = t - activeClip.start;
    if (gap <= 0.08 && localT >= 0 && localT < transDur) {
      const progress = Math.max(0, Math.min(1, localT / transDur));
      drawVideoTransition(ctx, width, height, prevClip, activeClip, t, progress, proj.bgMode, isExporting);
      drawnTransition = true;
    }
  }

  if (!drawnTransition && activeClip) {
    drawMediaClip(ctx, width, height, activeClip, t, proj.bgMode, isExporting, 1, 0, 1);
  }

  if (!proj.trackStates?.overlayHidden) {
    const overlays = proj.clips
      .filter((c) => c.track === 'overlay' && t >= c.start && t < c.start + c.duration)
      .sort((a, b) => a.start - b.start);
    for (const ov of overlays) {
      drawOverlayClip(ctx, width, height, ov, t, isExporting);
    }
  }

  if (!proj.trackStates?.textHidden) {
    const texts = proj.clips
      .filter((c) => c.track === 'text' && t >= c.start && t < c.start + c.duration)
      .sort((a, b) => a.start - b.start);
    for (const txt of texts) {
      drawTextClip(ctx, width, height, txt, t);
    }
  }

  if (activeClip && activeClip.effect && activeClip.effect !== 'none') {
    drawPostEffect(ctx, width, height, activeClip.effect, t);
  }
}

function getDrawableSourceForClip(clip, t, isExporting, forceFallback = false) {
  const entry = state.mediaCache.get(clip.mediaId);
  if (!entry || !entry.el) return null;

  if (clip.mediaType === 'video') {
    if (forceFallback && entry.fallbackCanvas) {
      return entry.fallbackCanvas;
    }
    const v = entry.el;
    const targetLocal = Math.max(0, Math.min(clip.maxDuration - 0.02, (clip.trimStart || 0) + (t - clip.start)));

    if (!state.isPlaying || isExporting) {
      if (Math.abs(v.currentTime - targetLocal) > 0.035 && !v.seeking) {
        try { v.currentTime = targetLocal; } catch {}
      }
    } else {
      if (v.paused) {
        try { v.currentTime = targetLocal; } catch {}
        v.play().catch(() => {});
      } else if (Math.abs(v.currentTime - targetLocal) > 0.22 && !v.seeking) {
        try { v.currentTime = targetLocal; } catch {}
      }
    }

    if (v.readyState >= 2 && !v.seeking) {
      if (entry.fallbackCanvas) {
        const fctx = entry.fallbackCanvas.getContext('2d');
        fctx.drawImage(v, 0, 0, entry.fallbackCanvas.width, entry.fallbackCanvas.height);
      }
      return v;
    }
    return entry.fallbackCanvas || v;
  }

  return entry.el;
}

function drawMediaClip(ctx, width, height, clip, t, bgMode, isExporting, alpha = 1, offsetX = 0, scaleMul = 1, extraBlur = 0, forceFallback = false) {
  const source = getDrawableSourceForClip(clip, t, isExporting, forceFallback);
  if (!source) return;

  const srcW = source.videoWidth || source.naturalWidth || source.width || width;
  const srcH = source.videoHeight || source.naturalHeight || source.height || height;
  if (!srcW || !srcH) return;

  if (bgMode === 'blur') {
    ctx.save();
    ctx.globalAlpha = alpha;
    const coverScale = Math.max(width / srcW, height / srcH);
    const bw = srcW * coverScale;
    const bh = srcH * coverScale;
    ctx.filter = 'blur(22px) brightness(0.62)';
    try {
      ctx.drawImage(source, offsetX + (width - bw) / 2, (height - bh) / 2, bw, bh);
    } catch {}
    ctx.restore();
  }

  const presetCss = (FILTER_PRESETS[clip.filter || 'none'] || FILTER_PRESETS.none).css;
  const adjCss = `brightness(${clip.brightness ?? 100}%) contrast(${clip.contrast ?? 100}%) saturate(${clip.saturation ?? 100}%)`;
  const blurCss = extraBlur > 0 ? `blur(${extraBlur}px)` : '';
  const bwCss = clip.effect === 'bw' ? 'grayscale(1)' : '';
  const fullFilter = [presetCss, adjCss, blurCss, bwCss].filter(Boolean).join(' ') || 'none';

  const fitScale = Math.min(width / srcW, height / srcH) * scaleMul;
  const dw = srcW * fitScale;
  const dh = srcH * fitScale;
  const dx = offsetX + (width - dw) / 2;
  const dy = (height - dh) / 2;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.filter = fullFilter;
  if (clip.mirror) {
    ctx.translate(offsetX + width / 2, height / 2);
    ctx.scale(-1, 1);
    try {
      ctx.drawImage(source, -dw / 2, -dh / 2, dw, dh);
    } catch {}
  } else {
    try {
      ctx.drawImage(source, dx, dy, dw, dh);
    } catch {}
  }
  ctx.restore();
}

function drawVideoTransition(ctx, width, height, prevClip, activeClip, t, progress, bgMode, isExporting) {
  const type = activeClip.transitionIn.type;
  const tailTime = prevClip.start + prevClip.duration - 0.04;
  const sameMedia = prevClip.mediaId && prevClip.mediaId === activeClip.mediaId;

  if (type === 'fade') {
    drawMediaClip(ctx, width, height, prevClip, tailTime, bgMode, isExporting, 1 - progress, 0, 1, 0, sameMedia);
    drawMediaClip(ctx, width, height, activeClip, t, bgMode, isExporting, progress, 0, 1);
  } else if (type === 'slide') {
    const ease = 1 - Math.pow(1 - progress, 3);
    drawMediaClip(ctx, width, height, prevClip, tailTime, bgMode, isExporting, 1, -width * ease, 1, 0, sameMedia);
    drawMediaClip(ctx, width, height, activeClip, t, bgMode, isExporting, 1, width * (1 - ease), 1);
  } else if (type === 'zoom') {
    drawMediaClip(ctx, width, height, prevClip, tailTime, bgMode, isExporting, 1 - progress, 0, 1 + 0.16 * progress, 0, sameMedia);
    drawMediaClip(ctx, width, height, activeClip, t, bgMode, isExporting, progress, 0, 1.16 - 0.16 * progress);
  } else if (type === 'blur') {
    drawMediaClip(ctx, width, height, prevClip, tailTime, bgMode, isExporting, 1 - progress, 0, 1, progress * 14, sameMedia);
    drawMediaClip(ctx, width, height, activeClip, t, bgMode, isExporting, progress, 0, 1, (1 - progress) * 14);
  } else {
    drawMediaClip(ctx, width, height, activeClip, t, bgMode, isExporting, 1, 0, 1);
  }
}

function drawOverlayClip(ctx, width, height, ov, t, isExporting) {
  const cx = (ov.xPercent / 100) * width;
  const cy = (ov.yPercent / 100) * height;
  ctx.save();
  ctx.globalAlpha = ov.opacity ?? 1;

  if (ov.mediaType === 'sticker') {
    const size = Math.round(width * 0.2 * (ov.scale || 0.5) * 2);
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ov.sticker || '✨', cx, cy);
  } else if (ov.mediaType === 'avatar') {
    drawAnimatedAvatar(ctx, cx, cy, width * 0.36 * (ov.scale || 0.6) * 1.4, ov, t);
  } else if (ov.mediaId) {
    const src = getDrawableSourceForClip(ov, t, isExporting);
    if (src) {
      const sw = src.videoWidth || src.naturalWidth || 300;
      const sh = src.videoHeight || src.naturalHeight || 300;
      const targetW = width * (ov.scale || 0.45);
      const targetH = targetW * (sh / sw);
      try {
        ctx.drawImage(src, cx - targetW / 2, cy - targetH / 2, targetW, targetH);
      } catch {}
    }
  }
  ctx.restore();
}

function drawAnimatedAvatar(ctx, cx, cy, size, ov, t) {
  const localT = t - ov.start;
  const palettes = {
    cyber: ['#7c5cff', '#22d3ee', '#141724'],
    studio: ['#0ea5e9', '#a855f7', '#0f172a'],
    warm: ['#f59e0b', '#ec4899', '#1f1224']
  };
  const [c1, c2, bg] = palettes[ov.avatarStyle || 'cyber'] || palettes.cyber;
  const pulse = 1 + Math.sin(localT * 4) * 0.03;
  const r = (size / 2) * pulse;

  const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(4, size * 0.04);
  ctx.strokeStyle = grad;
  ctx.stroke();

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.16, r * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.62, r * 0.46, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0b0c10';
  ctx.beginPath();
  ctx.arc(cx - r * 0.1, cy - r * 0.2, r * 0.04, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.1, cy - r * 0.2, r * 0.04, 0, Math.PI * 2);
  ctx.fill();

  const mouthOpen = 0.02 + Math.abs(Math.sin(localT * 11)) * 0.06;
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.04, r * 0.08, r * mouthOpen, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `700 ${Math.max(12, Math.round(size * 0.1))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(ov.avatarName || 'Avatar IA', cx, cy + r + 18);
}

function drawTextClip(ctx, width, height, clip, t) {
  const rawText = clip.text || '';
  if (!rawText) return;
  const localT = t - clip.start;
  const scaleFactor = width / 540;
  const fontSize = Math.round((clip.fontSize || 34) * scaleFactor);

  let displayText = rawText;
  let alpha = 1;
  let offsetY = 0;
  let textScale = 1;

  const anim = clip.animation || 'none';
  if (anim === 'typewriter') {
    const ratio = Math.min(1, localT / Math.min(1.4, clip.duration * 0.75));
    const count = Math.max(1, Math.floor(rawText.length * ratio));
    displayText = rawText.slice(0, count);
  } else if (anim === 'fade') {
    const inA = Math.min(1, localT / 0.28);
    const outA = Math.min(1, (clip.duration - localT) / 0.25);
    alpha = Math.max(0, Math.min(inA, outA));
  } else if (anim === 'bounce') {
    textScale = 1 + 0.26 * Math.cos(localT * 14) * Math.exp(-localT * 6);
  } else if (anim === 'slideUp') {
    const p = Math.min(1, localT / 0.35);
    const ease = 1 - Math.pow(1 - p, 3);
    offsetY = (1 - ease) * 38 * scaleFactor;
    alpha = p;
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 ${fontSize}px ${clip.fontFamily || 'system-ui, sans-serif'}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = width * 0.86;
  const lines = wrapCanvasText(ctx, displayText, maxW);
  const lineH = fontSize * 1.24;
  const totalH = lines.length * lineH;
  const cx = width / 2;
  const cy = (clip.yPercent / 100) * height + offsetY;

  ctx.translate(cx, cy);
  ctx.scale(textScale, textScale);

  if ((clip.bgOpacity ?? 0) > 0.02) {
    let widest = 0;
    for (const ln of lines) widest = Math.max(widest, ctx.measureText(ln).width);
    const padX = 16 * scaleFactor;
    const padY = 10 * scaleFactor;
    const boxW = widest + padX * 2;
    const boxH = totalH + padY * 2;
    ctx.save();
    ctx.globalAlpha = alpha * (clip.bgOpacity ?? 0.7);
    ctx.fillStyle = clip.bgColor || '#0b0c10';
    roundRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 12 * scaleFactor);
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < lines.length; i++) {
    const y = (i - (lines.length - 1) / 2) * lineH;
    if (clip.stroke) {
      ctx.lineWidth = Math.max(3, fontSize * 0.12);
      ctx.strokeStyle = 'rgba(0,0,0,0.85)';
      ctx.strokeText(lines[i], 0, y);
    }
    ctx.fillStyle = clip.color || '#ffffff';
    ctx.fillText(lines[i], 0, y);
  }

  ctx.restore();
}

function wrapCanvasText(ctx, text, maxW) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxW && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPostEffect(ctx, width, height, effect, t) {
  ctx.save();
  if (effect === 'vignette') {
    const g = ctx.createRadialGradient(width / 2, height / 2, width * 0.28, width / 2, height / 2, width * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  } else if (effect === 'vhs') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let y = 0; y < height; y += 6) {
      ctx.fillRect(0, y, width, 2);
    }
  } else if (effect === 'glitch') {
    const bandY = (t * 190) % height;
    ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.fillRect(0, bandY, width, 10);
    ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
    ctx.fillRect(0, (bandY + 28) % height, width, 6);
  } else if (effect === 'glow') {
    const g = ctx.createRadialGradient(width / 2, height * 0.35, 10, width / 2, height * 0.35, width * 0.6);
    g.addColorStop(0, 'rgba(168, 85, 247, 0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  } else if (effect === 'cinemaBars') {
    const barH = Math.round(height * 0.11);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, barH);
    ctx.fillRect(0, height - barH, width, barH);
  }
  ctx.restore();
}

function renderPreviewOnce() {
  const canvas = $('previewCanvas');
  if (!canvas || !state.project) return;
  const ctx = canvas.getContext('2d');
  drawFrameToCanvas(ctx, canvas.width, canvas.height, state.currentTime, false);

  if (!$('fullscreenModal').classList.contains('hidden')) {
    const fsCanvas = $('fullscreenCanvas');
    if (fsCanvas.width !== canvas.width || fsCanvas.height !== canvas.height) {
      fsCanvas.width = canvas.width;
      fsCanvas.height = canvas.height;
    }
    fsCanvas.getContext('2d').drawImage(canvas, 0, 0);
    $('fsTimecode').textContent = formatTime(state.currentTime);
    $('fsScrubber').max = getProjectDuration();
    $('fsScrubber').value = state.currentTime;
  }

  $('timecodeDisplay').textContent = `${formatTime(state.currentTime)} / ${formatTime(getProjectDuration())}`;
}

function togglePlay() {
  if (!state.project) return;
  if (state.isPlaying) stopPlayback();
  else startPlayback();
}

function startPlayback() {
  ensureAudioContext();
  if (state.currentTime >= getProjectDuration() - 0.05) {
    state.currentTime = 0;
  }
  state.isPlaying = true;
  state.lastFrameTs = performance.now();
  updatePlayIcons();

  triggerAvatarSpeechIfAny(state.currentTime);

  const tick = (now) => {
    if (!state.isPlaying) return;
    const dt = Math.min(0.1, (now - state.lastFrameTs) / 1000);
    state.lastFrameTs = now;
    state.currentTime += dt;

    const total = getProjectDuration();
    if (state.currentTime >= total) {
      state.currentTime = total;
      renderPreviewOnce();
      updatePlayheadPositionOnly();
      stopPlayback();
      return;
    }

    syncActiveAudioVolumes(state.currentTime);
    renderPreviewOnce();
    updatePlayheadPositionOnly();
    state.rafId = requestAnimationFrame(tick);
  };

  state.rafId = requestAnimationFrame(tick);
}

function stopPlayback() {
  state.isPlaying = false;
  cancelAnimationFrame(state.rafId);
  pauseAllMediaElements();
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  updatePlayIcons();
  renderPreviewOnce();
}

function updatePlayIcons() {
  $('iconPlay').classList.toggle('hidden', state.isPlaying);
  $('iconPause').classList.toggle('hidden', !state.isPlaying);
  $('btnFsPlayPause').textContent = state.isPlaying ? '⏸' : '▶';
}

function syncActiveAudioVolumes(t) {
  if (!state.project) return;
  const activeClips = state.project.clips.filter(
    (c) => (c.track === 'video' || c.track === 'audio') && c.mediaId
  );

  for (const clip of activeClips) {
    const entry = state.mediaCache.get(clip.mediaId);
    if (!entry || !entry.el || (clip.mediaType !== 'video' && clip.mediaType !== 'audio')) continue;

    const isInside = t >= clip.start && t < clip.start + clip.duration;
    const trackMuted =
      (clip.track === 'video' && state.project.trackStates?.videoMuted) ||
      (clip.track === 'audio' && state.project.trackStates?.audioMuted);

    if (isInside && state.isPlaying) {
      const localTarget = (clip.trimStart || 0) + (t - clip.start);
      if (entry.el.paused) {
        try { entry.el.currentTime = localTarget; } catch {}
        entry.el.play().catch(() => {});
      } else if (Math.abs(entry.el.currentTime - localTarget) > 0.25 && !entry.el.seeking) {
        try { entry.el.currentTime = localTarget; } catch {}
      }

      let vol = clip.muted || trackMuted ? 0 : (clip.volume ?? 1);
      const localT = t - clip.start;
      if (clip.fadeIn > 0 && localT < clip.fadeIn) {
        vol *= localT / clip.fadeIn;
      }
      if (clip.fadeOut > 0 && clip.duration - localT < clip.fadeOut) {
        vol *= Math.max(0, (clip.duration - localT) / clip.fadeOut);
      }
      const node = getGainNodeForMedia(clip.mediaId, entry.el);
      if (node) {
        node.gain.gain.value = Math.max(0, Math.min(1.5, vol));
      } else {
        entry.el.volume = Math.max(0, Math.min(1, vol));
      }
    } else if (!entry.el.paused) {
      const usedElsewhere = activeClips.some(
        (other) => other.mediaId === clip.mediaId && t >= other.start && t < other.start + other.duration
      );
      if (!usedElsewhere) entry.el.pause();
    }
  }
}

function triggerAvatarSpeechIfAny(t) {
  if (!('speechSynthesis' in window) || !state.project) return;
  const av = state.project.clips.find(
    (c) => c.mediaType === 'avatar' && c.avatarScript && t >= c.start && t < c.start + c.duration
  );
  if (av) speakTextBrowser(av.avatarScript);
}

function updatePlayheadPositionOnly() {
  const x = state.currentTime * state.pxPerSec;
  $('timelinePlayhead').style.transform = `translateX(${x}px)`;
}

function renderTimeline() {
  if (!state.project) return;
  const px = state.pxPerSec;
  const totalDur = Math.max(12, getProjectDuration() + 5);
  const totalWidth = Math.ceil(totalDur * px);

  const tracksContainer = $('timelineTracks');
  tracksContainer.style.width = `${totalWidth}px`;

  const ruler = $('timelineRuler');
  ruler.innerHTML = '';
  const stepSec = px < 50 ? 2 : 1;
  for (let s = 0; s <= totalDur; s += stepSec) {
    const tick = document.createElement('div');
    tick.className = 'ruler-tick';
    tick.style.left = `${s * px}px`;
    tick.textContent = `${s}s`;
    ruler.appendChild(tick);
  }

  const addEndBtn = $('btnAddEndClip');
  ['trackVideo', 'trackOverlay', 'trackText', 'trackAudio'].forEach((id) => {
    const lane = $(id);
    Array.from(lane.children).forEach((child) => {
      if (child !== addEndBtn) child.remove();
    });
  });

  const videoSorted = state.project.clips
    .filter((c) => c.track === 'video')
    .sort((a, b) => a.start - b.start);

  for (const clip of state.project.clips) {
    const laneId =
      clip.track === 'video' ? 'trackVideo'
      : clip.track === 'overlay' ? 'trackOverlay'
      : clip.track === 'text' ? 'trackText'
      : 'trackAudio';

    const el = document.createElement('div');
    el.className = `tl-clip type-${clip.track}${state.selectedClipId === clip.id ? ' selected' : ''}`;
    el.dataset.clipId = clip.id;
    el.style.left = `${clip.start * px}px`;
    el.style.width = `${Math.max(24, clip.duration * px)}px`;

    const handleL = document.createElement('div');
    handleL.className = 'tl-trim-handle left';
    handleL.dataset.handle = 'left';

    const handleR = document.createElement('div');
    handleR.className = 'tl-trim-handle right';
    handleR.dataset.handle = 'right';

    const delBtn = document.createElement('button');
    delBtn.className = 'tl-longpress-delete';
    delBtn.type = 'button';
    delBtn.title = 'Borrar clip';
    delBtn.textContent = '×';
    delBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteClipById(clip.id);
    });

    const inner = document.createElement('div');
    inner.className = 'tl-clip-inner';
    const mediaEntry = clip.mediaId ? state.mediaCache.get(clip.mediaId) : null;
    if (mediaEntry?.record?.thumbUrl) {
      const img = document.createElement('img');
      img.className = 'tl-clip-thumb';
      img.src = mediaEntry.record.thumbUrl;
      img.alt = '';
      inner.appendChild(img);
    }

    const label = document.createElement('span');
    label.className = 'tl-clip-label';
    label.textContent = clip.track === 'text' ? (clip.text || 'Texto') : clip.name;
    inner.appendChild(label);

    el.appendChild(handleL);
    el.appendChild(inner);
    el.appendChild(handleR);
    el.appendChild(delBtn);

    if (clip.track === 'video') {
      const idx = videoSorted.findIndex((v) => v.id === clip.id);
      if (idx > 0) {
        const prev = videoSorted[idx - 1];
        if (Math.abs(clip.start - (prev.start + prev.duration)) <= 0.12) {
          const transBtn = document.createElement('button');
          transBtn.className = 'tl-transition-pill';
          transBtn.type = 'button';
          transBtn.title = 'Transición entre clips';
          transBtn.textContent = clip.transitionIn?.type && clip.transitionIn.type !== 'none' ? '⇄' : '+';
          transBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
          transBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            selectClip(clip.id);
            openToolDrawer('transicion');
          });
          el.appendChild(transBtn);
        }
      }
    }

    attachClipTouchGestures(el, clip);
    $(laneId).appendChild(el);
  }

  const endVideo = getNextVideoEndTime();
  addEndBtn.style.left = `${endVideo * px + 8}px`;

  updatePlayheadPositionOnly();
  updateTrackToggleIcons();
}

function attachClipTouchGestures(el, clip) {
  let mode = null;
  let startX = 0;
  let startY = 0;
  let origStart = 0;
  let origDur = 0;
  let origTrim = 0;
  let hasMoved = false;
  let longPressTimer = null;
  let snapshotBeforeDrag = null;

  el.addEventListener('pointerdown', (e) => {
    const handle = e.target.closest('.tl-trim-handle');
    mode = handle ? handle.dataset.handle : 'move';
    startX = e.clientX;
    startY = e.clientY;
    origStart = clip.start;
    origDur = clip.duration;
    origTrim = clip.trimStart || 0;
    hasMoved = false;
    snapshotBeforeDrag = JSON.stringify(state.project);

    el.setPointerCapture(e.pointerId);

    if (mode === 'move') {
      longPressTimer = setTimeout(() => {
        if (!hasMoved) {
          selectClip(clip.id, false);
          document.querySelectorAll('.tl-clip.long-pressed').forEach((n) => n.classList.remove('long-pressed'));
          el.classList.add('long-pressed');
          if (navigator.vibrate) navigator.vibrate(25);
        }
      }, 360);
    }
  });

  el.addEventListener('pointermove', (e) => {
    if (!mode) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (!hasMoved && Math.hypot(dx, dy) > 6) {
      hasMoved = true;
      clearTimeout(longPressTimer);
      el.classList.add('dragging');
      selectClip(clip.id, false);
    }
    if (!hasMoved) return;

    const px = state.pxPerSec;
    const dt = dx / px;

    if (mode === 'move') {
      let nextStart = Math.max(0, origStart + dt);
      if (Math.abs(nextStart - state.currentTime) < 0.08) {
        nextStart = state.currentTime;
      }
      clip.start = Number(nextStart.toFixed(3));
      el.style.left = `${clip.start * px}px`;
    } else if (mode === 'right') {
      const maxD = clip.maxDuration ? clip.maxDuration - (clip.trimStart || 0) : 120;
      const nextDur = Math.max(0.3, Math.min(maxD, origDur + dt));
      clip.duration = Number(nextDur.toFixed(3));
      el.style.width = `${Math.max(24, clip.duration * px)}px`;
    } else if (mode === 'left') {
      const maxShiftLeft = -origTrim;
      const maxShiftRight = origDur - 0.3;
      const clampedDt = Math.max(Math.max(-origStart, maxShiftLeft), Math.min(maxShiftRight, dt));
      clip.start = Number((origStart + clampedDt).toFixed(3));
      clip.duration = Number((origDur - clampedDt).toFixed(3));
      if (clip.mediaType === 'video' || clip.mediaType === 'audio') {
        clip.trimStart = Number((origTrim + clampedDt).toFixed(3));
      }
      el.style.left = `${clip.start * px}px`;
      el.style.width = `${Math.max(24, clip.duration * px)}px`;
    }

    renderPreviewOnce();
  });

  const endGesture = (e) => {
    clearTimeout(longPressTimer);
    if (!mode) return;
    el.classList.remove('dragging');
    try { el.releasePointerCapture(e.pointerId); } catch {}

    if (hasMoved) {
      pushUndoState(snapshotBeforeDrag);
      renderTimeline();
      scheduleSaveProject();
    } else {
      selectClip(clip.id, true);
    }
    mode = null;
  };

  el.addEventListener('pointerup', endGesture);
  el.addEventListener('pointercancel', endGesture);
}

function setupRulerScrubbing() {
  const ruler = $('timelineRuler');
  let scrubbing = false;

  const seekFromEvent = (e) => {
    const rect = ruler.getBoundingClientRect();
    const x = Math.max(0, e.clientX - rect.left);
    state.currentTime = Math.min(getProjectDuration(), x / state.pxPerSec);
    updatePlayheadPositionOnly();
    renderPreviewOnce();
  };

  ruler.addEventListener('pointerdown', (e) => {
    scrubbing = true;
    if (state.isPlaying) stopPlayback();
    ruler.setPointerCapture(e.pointerId);
    seekFromEvent(e);
  });

  ruler.addEventListener('pointermove', (e) => {
    if (scrubbing) seekFromEvent(e);
  });

  const stopScrub = (e) => {
    if (!scrubbing) return;
    scrubbing = false;
    try { ruler.releasePointerCapture(e.pointerId); } catch {}
  };
  ruler.addEventListener('pointerup', stopScrub);
  ruler.addEventListener('pointercancel', stopScrub);
}

function selectClip(clipId, clearLongPress = true) {
  state.selectedClipId = clipId;
  document.querySelectorAll('.tl-clip').forEach((node) => {
    node.classList.toggle('selected', node.dataset.clipId === clipId);
    if (clearLongPress) node.classList.remove('long-pressed');
  });
}

function syncEditorAfterStateChange() {
  if (!state.project) return;
  $('editorProjectTitle').value = state.project.name || 'Mi Video';
  syncPreviewCanvasDimensions();
  renderTimeline();
  renderPreviewOnce();
  scheduleSaveProject();
  if (state.activeTool) renderToolDrawerContent(state.activeTool);
}

function splitSelectedClip() {
  const clip = getSelectedClip();
  if (!clip) return showToast('Selecciona primero un clip para dividirlo');
  const t = state.currentTime;
  if (t <= clip.start + 0.15 || t >= clip.start + clip.duration - 0.15) {
    return showToast('Coloca el cabezal dentro del clip para dividirlo');
  }
  pushUndoState();
  const firstDur = Number((t - clip.start).toFixed(3));
  const secondDur = Number((clip.duration - firstDur).toFixed(3));
  const copy = JSON.parse(JSON.stringify(clip));
  copy.id = uid('clip');
  copy.start = Number(t.toFixed(3));
  copy.duration = secondDur;
  if (copy.mediaType === 'video' || copy.mediaType === 'audio') {
    copy.trimStart = Number(((clip.trimStart || 0) + firstDur).toFixed(3));
  }
  clip.duration = firstDur;
  state.project.clips.push(copy);
  state.selectedClipId = copy.id;
  syncEditorAfterStateChange();
  showToast('Clip dividido');
}

function duplicateSelectedClip() {
  const clip = getSelectedClip();
  if (!clip) return showToast('Selecciona un clip para duplicar');
  pushUndoState();
  const copy = JSON.parse(JSON.stringify(clip));
  copy.id = uid('clip');
  copy.start = Number((clip.start + clip.duration).toFixed(3));
  state.project.clips.push(copy);
  state.selectedClipId = copy.id;
  syncEditorAfterStateChange();
  showToast('Clip duplicado');
}

function toggleMuteSelectedClip() {
  const clip = getSelectedClip();
  if (!clip) return showToast('Selecciona un clip de video o audio');
  pushUndoState();
  clip.muted = !clip.muted;
  syncEditorAfterStateChange();
  showToast(clip.muted ? 'Clip silenciado' : 'Audio del clip activado');
}

function alignVideoClipsNoGaps() {
  if (!state.project) return;
  pushUndoState();
  const videos = state.project.clips
    .filter((c) => c.track === 'video')
    .sort((a, b) => a.start - b.start);
  let cursor = 0;
  for (const v of videos) {
    v.start = Number(cursor.toFixed(3));
    cursor += v.duration;
  }
  syncEditorAfterStateChange();
  showToast('Clips alineados sin huecos');
}

function deleteClipById(clipId) {
  if (!state.project) return;
  const idx = state.project.clips.findIndex((c) => c.id === clipId);
  if (idx < 0) return;
  pushUndoState();
  state.project.clips.splice(idx, 1);
  if (state.selectedClipId === clipId) state.selectedClipId = null;
  syncEditorAfterStateChange();
  showToast('Elemento eliminado');
}

function updateTrackToggleIcons() {
  if (!state.project) return;
  const ts = state.project.trackStates || {};
  $('btnMuteTrackVideo').textContent = ts.videoMuted ? '🔇' : '🔊';
  $('btnMuteTrackOverlay').textContent = ts.overlayHidden ? '🙈' : '👁';
  $('btnHideTrackText').textContent = ts.textHidden ? '🙈' : '👁';
  $('btnMuteTrackAudio').textContent = ts.audioMuted ? '🔇' : '🔊';
}

function openToolDrawer(toolKey) {
  state.activeTool = toolKey;
  document.querySelectorAll('.tool-tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tool === toolKey);
  });
  $('toolDrawer').classList.remove('hidden');
  renderToolDrawerContent(toolKey);
}

function closeToolDrawer() {
  state.activeTool = null;
  $('toolDrawer').classList.add('hidden');
  document.querySelectorAll('.tool-tab-btn').forEach((b) => b.classList.remove('active'));
}

function renderToolDrawerContent(toolKey) {
  const body = $('toolDrawerBody');
  const titleEl = $('toolDrawerTitle');
  const clip = getSelectedClip();
  const activeVideo =
    (clip && clip.track === 'video' ? clip : null) ||
    state.project?.clips.find((c) => c.track === 'video' && state.currentTime >= c.start && state.currentTime < c.start + c.duration) ||
    state.project?.clips.find((c) => c.track === 'video') ||
    null;

  body.innerHTML = '';

  if (toolKey === 'ediciones') {
    titleEl.textContent = 'Ediciones del clip';
    body.innerHTML = `
      <div class="drawer-grid">
        <button class="drawer-option-btn" id="drBtnImport" type="button">+ Video/Foto</button>
        <button class="drawer-option-btn" id="drBtnSplit" type="button">Dividir aquí</button>
        <button class="drawer-option-btn" id="drBtnDup" type="button">Duplicar</button>
        <button class="drawer-option-btn" id="drBtnAlign" type="button">Alinear clips</button>
        <button class="drawer-option-btn" id="drBtnTrans" type="button">Transición</button>
        <button class="drawer-option-btn" id="drBtnDel" type="button">Borrar clip</button>
      </div>
    `;
    $('drBtnImport').onclick = () => triggerMediaImport('addToCurrent');
    $('drBtnSplit').onclick = splitSelectedClip;
    $('drBtnDup').onclick = duplicateSelectedClip;
    $('drBtnAlign').onclick = alignVideoClipsNoGaps;
    $('drBtnTrans').onclick = () => openToolDrawer('transicion');
    $('drBtnDel').onclick = () => (clip ? deleteClipById(clip.id) : showToast('Selecciona un clip'));
  } else if (toolKey === 'transicion') {
    titleEl.textContent = 'Transición de entrada';
    const target = clip && clip.track === 'video' ? clip : activeVideo;
    if (!target) {
      body.innerHTML = '<p class="settings-help">Agrega al menos 2 clips de video para aplicar transiciones.</p>';
      return;
    }
    const curType = target.transitionIn?.type || 'none';
    const curDur = target.transitionIn?.duration || 0.5;
    const grid = document.createElement('div');
    grid.className = 'drawer-grid';
    Object.entries(TRANSITION_PRESETS).forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `drawer-option-btn${curType === k ? ' active' : ''}`;
      b.textContent = label;
      b.onclick = () => {
        pushUndoState();
        target.transitionIn = { type: k, duration: curDur };
        syncEditorAfterStateChange();
      };
      grid.appendChild(b);
    });
    body.appendChild(grid);

    const row = document.createElement('div');
    row.className = 'range-row';
    row.innerHTML = `<span>Duración</span><input type="range" min="0.25" max="1.0" step="0.05" value="${curDur}" /><strong>${curDur.toFixed(2)}s</strong>`;
    const range = row.querySelector('input');
    range.oninput = () => {
      target.transitionIn = { type: target.transitionIn?.type || 'fade', duration: Number(range.value) };
      row.querySelector('strong').textContent = `${Number(range.value).toFixed(2)}s`;
      scheduleSaveProject();
    };
    body.appendChild(row);
  } else if (toolKey === 'audio') {
    titleEl.textContent = 'Audio, Micrófono y Voz TTS';
    const audioClip = clip && (clip.track === 'audio' || clip.track === 'video') ? clip : activeVideo;
    body.innerHTML = `
      <div class="lab-row">
        <button class="btn-primary-sm" id="drBtnImportAudio" type="button">+ Importar música</button>
        <button class="btn-secondary-sm" id="drBtnRecMic" type="button">${state.isRecordingMic ? '⏹ Detener mic' : '🎙 Grabar voz'}</button>
      </div>
      <div class="lab-row">
        <input class="field-input" id="drTtsInput" type="text" placeholder="Escribe texto para locución gratuita (TTS)..." />
        <button class="btn-secondary-sm" id="drBtnSpeakTts" type="button">Probar TTS</button>
      </div>
      <p class="settings-help">La locución TTS se reproduce en vivo desde el navegador. Para incluir voz dentro del video .webm exportado, usa la grabadora de micrófono.</p>
    `;
    $('drBtnImportAudio').onclick = () => {
      $('inputAudioImport').value = '';
      $('inputAudioImport').click();
    };
    $('drBtnRecMic').onclick = toggleMicRecording;
    $('drBtnSpeakTts').onclick = () => {
      const txt = $('drTtsInput').value.trim();
      if (!txt) return showToast('Escribe una frase para probar la voz');
      speakTextBrowser(txt);
    };

    if (audioClip) {
      const ctrl = document.createElement('div');
      ctrl.innerHTML = `
        <div class="range-row"><span>Volumen (${Math.round((audioClip.volume ?? 1) * 100)}%)</span><input id="drVolRange" type="range" min="0" max="1.5" step="0.05" value="${audioClip.volume ?? 1}" /></div>
        <div class="range-row"><span>Fade In (${(audioClip.fadeIn ?? 0).toFixed(1)}s)</span><input id="drFadeIn" type="range" min="0" max="2" step="0.1" value="${audioClip.fadeIn ?? 0}" /></div>
        <div class="range-row"><span>Fade Out (${(audioClip.fadeOut ?? 0).toFixed(1)}s)</span><input id="drFadeOut" type="range" min="0" max="2" step="0.1" value="${audioClip.fadeOut ?? 0}" /></div>
      `;
      body.appendChild(ctrl);
      $('drVolRange').oninput = (e) => { audioClip.volume = Number(e.target.value); scheduleSaveProject(); };
      $('drFadeIn').oninput = (e) => { audioClip.fadeIn = Number(e.target.value); scheduleSaveProject(); };
      $('drFadeOut').oninput = (e) => { audioClip.fadeOut = Number(e.target.value); scheduleSaveProject(); };
    }
  } else if (toolKey === 'texto' || toolKey === 'subtitulos') {
    titleEl.textContent = toolKey === 'subtitulos' ? 'Plantillas de Subtítulos' : 'Editor de Texto';
    const txtClip = clip && clip.track === 'text' ? clip : null;

    const addBar = document.createElement('div');
    addBar.className = 'lab-row';
    addBar.innerHTML = `
      <input class="field-input" id="drNewTextVal" type="text" placeholder="Escribe tu texto o subtítulo..." value="${txtClip ? txtClip.text.replace(/"/g, '&quot;') : ''}" />
      <button class="btn-primary-sm" id="drApplyTextBtn" type="button">${txtClip ? 'Actualizar' : '+ Agregar'}</button>
    `;
    body.appendChild(addBar);

    const tplTitle = document.createElement('div');
    tplTitle.className = 'field-label';
    tplTitle.textContent = 'Plantillas con un toque:';
    body.appendChild(tplTitle);

    const tplGrid = document.createElement('div');
    tplGrid.className = 'drawer-grid';
    Object.entries(SUBTITLE_TEMPLATES).forEach(([k, tpl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `drawer-option-btn${txtClip?.template === k ? ' active' : ''}`;
      b.textContent = tpl.name;
      b.onclick = () => {
        pushUndoState();
        if (txtClip) {
          txtClip.template = k;
          txtClip.fontFamily = tpl.font;
          txtClip.fontSize = tpl.size;
          txtClip.color = tpl.color;
          txtClip.bgColor = tpl.bgColor;
          txtClip.bgOpacity = tpl.bgOpacity;
          txtClip.yPercent = tpl.yPercent;
          txtClip.animation = tpl.animation;
          txtClip.stroke = tpl.stroke;
        } else {
          const val = $('drNewTextVal').value.trim() || tpl.name;
          const nc = makeTextClip(val, state.currentTime, k);
          state.project.clips.push(nc);
          state.selectedClipId = nc.id;
        }
        syncEditorAfterStateChange();
      };
      tplGrid.appendChild(b);
    });
    body.appendChild(tplGrid);

    $('drApplyTextBtn').onclick = () => {
      const val = $('drNewTextVal').value.trim();
      if (!val) return showToast('Escribe algún texto');
      pushUndoState();
      if (txtClip) {
        txtClip.text = val;
        txtClip.name = val.slice(0, 22);
      } else {
        const nc = makeTextClip(val, state.currentTime, toolKey === 'subtitulos' ? 'viral' : 'clean');
        state.project.clips.push(nc);
        state.selectedClipId = nc.id;
      }
      syncEditorAfterStateChange();
    };

    if (txtClip) {
      const colors = ['#ffffff', '#fde047', '#22d3ee', '#a855f7', '#f472b6', '#10b981', '#0b0c10'];
      const swatches = document.createElement('div');
      swatches.className = 'color-swatches';
      colors.forEach((col) => {
        const s = document.createElement('button');
        s.type = 'button';
        s.className = `swatch-btn${txtClip.color === col ? ' active' : ''}`;
        s.style.background = col;
        s.onclick = () => {
          pushUndoState();
          txtClip.color = col;
          syncEditorAfterStateChange();
        };
        swatches.appendChild(s);
      });
      body.appendChild(swatches);

      const animGrid = document.createElement('div');
      animGrid.className = 'drawer-grid';
      [
        ['none', 'Sin anim.'],
        ['fade', 'Aparecer'],
        ['bounce', 'Rebote'],
        ['slideUp', 'Deslizar ↑'],
        ['typewriter', 'Máquina']
      ].forEach(([ak, al]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `drawer-option-btn${txtClip.animation === ak ? ' active' : ''}`;
        b.textContent = al;
        b.onclick = () => {
          pushUndoState();
          txtClip.animation = ak;
          syncEditorAfterStateChange();
        };
        animGrid.appendChild(b);
      });
      body.appendChild(animGrid);

      const posRow = document.createElement('div');
      posRow.className = 'range-row';
      posRow.innerHTML = `<span>Posición Y</span><input type="range" min="10" max="90" value="${txtClip.yPercent}" /><span>Tamaño</span><input type="range" min="20" max="72" value="${txtClip.fontSize}" />`;
      const inputs = posRow.querySelectorAll('input');
      inputs[0].oninput = (e) => { txtClip.yPercent = Number(e.target.value); renderPreviewOnce(); scheduleSaveProject(); };
      inputs[1].oninput = (e) => { txtClip.fontSize = Number(e.target.value); renderPreviewOnce(); scheduleSaveProject(); };
      body.appendChild(posRow);
    }
  } else if (toolKey === 'filtros') {
    titleEl.textContent = 'Filtros de color';
    if (!activeVideo) {
      body.innerHTML = '<p class="settings-help">Importa primero un video o foto.</p>';
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'drawer-grid';
    Object.entries(FILTER_PRESETS).forEach(([k, f]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `drawer-option-btn${activeVideo.filter === k ? ' active' : ''}`;
      b.textContent = f.label;
      b.onclick = () => {
        pushUndoState();
        activeVideo.filter = k;
        syncEditorAfterStateChange();
      };
      grid.appendChild(b);
    });
    body.appendChild(grid);
  } else if (toolKey === 'efectos') {
    titleEl.textContent = 'Efectos visuales';
    if (!activeVideo) {
      body.innerHTML = '<p class="settings-help">Importa primero un video o foto.</p>';
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'drawer-grid';
    Object.entries(EFFECT_PRESETS).forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `drawer-option-btn${activeVideo.effect === k ? ' active' : ''}`;
      b.textContent = label;
      b.onclick = () => {
        pushUndoState();
        activeVideo.effect = k;
        syncEditorAfterStateChange();
      };
      grid.appendChild(b);
    });
    body.appendChild(grid);
  } else if (toolKey === 'ajustar') {
    titleEl.textContent = 'Ajustes de imagen';
    if (!activeVideo) {
      body.innerHTML = '<p class="settings-help">Importa un clip para ajustar brillo, contraste y saturación.</p>';
      return;
    }
    body.innerHTML = `
      <div class="range-row"><span>Brillo</span><input id="adjBri" type="range" min="50" max="150" value="${activeVideo.brightness ?? 100}" /></div>
      <div class="range-row"><span>Contraste</span><input id="adjCon" type="range" min="50" max="150" value="${activeVideo.contrast ?? 100}" /></div>
      <div class="range-row"><span>Saturación</span><input id="adjSat" type="range" min="0" max="180" value="${activeVideo.saturation ?? 100}" /></div>
      <div class="lab-row">
        <button class="btn-secondary-sm" id="adjMirrorBtn" type="button">${activeVideo.mirror ? 'Espejo: Activado' : 'Espejo horizontal'}</button>
        <button class="btn-secondary-sm" id="adjResetBtn" type="button">Restablecer</button>
      </div>
    `;
    $('adjBri').oninput = (e) => { activeVideo.brightness = Number(e.target.value); renderPreviewOnce(); scheduleSaveProject(); };
    $('adjCon').oninput = (e) => { activeVideo.contrast = Number(e.target.value); renderPreviewOnce(); scheduleSaveProject(); };
    $('adjSat').oninput = (e) => { activeVideo.saturation = Number(e.target.value); renderPreviewOnce(); scheduleSaveProject(); };
    $('adjMirrorBtn').onclick = () => {
      pushUndoState();
      activeVideo.mirror = !activeVideo.mirror;
      syncEditorAfterStateChange();
    };
    $('adjResetBtn').onclick = () => {
      pushUndoState();
      activeVideo.brightness = 100;
      activeVideo.contrast = 100;
      activeVideo.saturation = 100;
      activeVideo.mirror = false;
      syncEditorAfterStateChange();
    };
  } else if (toolKey === 'superposicion') {
    titleEl.textContent = 'Superposición (PiP)';
    const ovClip = clip && clip.track === 'overlay' ? clip : null;
    body.innerHTML = `<button class="btn-primary-sm" id="drImportOv" type="button">+ Importar imagen o video encima</button>`;
    $('drImportOv').onclick = () => {
      $('inputOverlayImport').value = '';
      $('inputOverlayImport').click();
    };
    if (ovClip) {
      const box = document.createElement('div');
      box.innerHTML = `
        <div class="range-row"><span>Posición X</span><input id="ovX" type="range" min="10" max="90" value="${ovClip.xPercent}" /></div>
        <div class="range-row"><span>Posición Y</span><input id="ovY" type="range" min="10" max="90" value="${ovClip.yPercent}" /></div>
        <div class="range-row"><span>Tamaño</span><input id="ovScale" type="range" min="0.15" max="1.0" step="0.05" value="${ovClip.scale}" /></div>
      `;
      body.appendChild(box);
      $('ovX').oninput = (e) => { ovClip.xPercent = Number(e.target.value); renderPreviewOnce(); scheduleSaveProject(); };
      $('ovY').oninput = (e) => { ovClip.yPercent = Number(e.target.value); renderPreviewOnce(); scheduleSaveProject(); };
      $('ovScale').oninput = (e) => { ovClip.scale = Number(e.target.value); renderPreviewOnce(); scheduleSaveProject(); };
    }
  } else if (toolKey === 'stickers') {
    titleEl.textContent = 'Stickers rápidos';
    const grid = document.createElement('div');
    grid.className = 'drawer-grid';
    STICKERS_LIST.forEach((st) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'drawer-option-btn';
      b.style.fontSize = '1.15rem';
      b.textContent = st;
      b.onclick = () => {
        pushUndoState();
        const nc = makeStickerOrOverlayClip({ sticker: st, startTime: state.currentTime });
        state.project.clips.push(nc);
        state.selectedClipId = nc.id;
        syncEditorAfterStateChange();
      };
      grid.appendChild(b);
    });
    body.appendChild(grid);
  } else if (toolKey === 'aspecto') {
    titleEl.textContent = 'Relación de aspecto y Zona Segura';
    const grid = document.createElement('div');
    grid.className = 'drawer-grid';
    Object.entries(ASPECT_PRESETS).forEach(([k, info]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `drawer-option-btn${state.project.aspectRatio === k ? ' active' : ''}`;
      b.textContent = info.label;
      b.onclick = () => {
        pushUndoState();
        state.project.aspectRatio = k;
        syncEditorAfterStateChange();
      };
      grid.appendChild(b);
    });
    body.appendChild(grid);

    const safeBtn = document.createElement('button');
    safeBtn.type = 'button';
    safeBtn.className = `btn-secondary-sm${state.showSafeZone ? ' active' : ''}`;
    safeBtn.textContent = state.showSafeZone ? 'Ocultar guía de zona segura' : 'Mostrar guía de zona segura 9:16';
    safeBtn.onclick = () => {
      state.showSafeZone = !state.showSafeZone;
      syncPreviewCanvasDimensions();
      renderToolDrawerContent('aspecto');
    };
    body.appendChild(safeBtn);
  } else if (toolKey === 'fondo') {
    titleEl.textContent = 'Fondo del lienzo';
    body.innerHTML = `
      <div class="drawer-grid">
        <button class="drawer-option-btn${state.project.bgMode === 'blur' ? ' active' : ''}" id="bgBlurBtn" type="button">Difuminado Auto</button>
        <button class="drawer-option-btn${state.project.bgMode === 'solid' ? ' active' : ''}" id="bgSolidBtn" type="button">Color sólido</button>
        <button class="drawer-option-btn${state.project.bgMode === 'gradient' ? ' active' : ''}" id="bgGradBtn" type="button">Degradado</button>
      </div>
      <div class="color-swatches" id="bgSwatches"></div>
    `;
    $('bgBlurBtn').onclick = () => { pushUndoState(); state.project.bgMode = 'blur'; syncEditorAfterStateChange(); };
    $('bgSolidBtn').onclick = () => { pushUndoState(); state.project.bgMode = 'solid'; syncEditorAfterStateChange(); };
    $('bgGradBtn').onclick = () => { pushUndoState(); state.project.bgMode = 'gradient'; syncEditorAfterStateChange(); };
    ['#0b0c10', '#1e1b4b', '#3b0764', '#083344', '#ffffff'].forEach((col) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = `swatch-btn${state.project.bgColor === col ? ' active' : ''}`;
      sw.style.background = col;
      sw.onclick = () => {
        pushUndoState();
        state.project.bgMode = 'solid';
        state.project.bgColor = col;
        syncEditorAfterStateChange();
      };
      $('bgSwatches').appendChild(sw);
    });
  } else if (toolKey === 'generarIA') {
    titleEl.textContent = 'Genera archivos multimedia (IA)';
    body.innerHTML = `
      <textarea id="edAiPrompt" class="field-textarea" rows="2" placeholder="Describe la imagen o fondo a generar..."></textarea>
      <div class="lab-row">
        <button class="btn-primary-sm" id="edBtnAiGen" type="button">Generar con Gemini</button>
        <button class="btn-secondary-sm" id="edBtnLocalArt" type="button">Arte Canvas Gratis</button>
      </div>
      <p class="settings-help">${getAiKey() ? 'Clave configurada: listo para Gemini.' : 'Sin clave configurada: puedes usar Arte Canvas Gratis o añadir tu clave gratuita en Ajustes.'}</p>
    `;
    $('edBtnAiGen').onclick = async () => {
      const p = $('edAiPrompt').value.trim();
      if (!p) return showToast('Describe primero la imagen que deseas');
      const blob = await generateImageWithGemini(p);
      if (blob) {
        const rec = await registerMediaBlob(blob, `IA_${p.slice(0, 14)}.png`, 'image', 'ai');
        pushUndoState();
        const nc = makeVideoOrImageClip(rec, getNextVideoEndTime());
        state.project.clips.push(nc);
        syncEditorAfterStateChange();
        showToast('Imagen IA añadida a la línea de tiempo');
      }
    };
    $('edBtnLocalArt').onclick = async () => {
      const p = $('edAiPrompt').value.trim() || 'Neón MagicStudio';
      const blob = await generateProceduralCanvasArt(p, 'neon');
      const rec = await registerMediaBlob(blob, `Arte_${p.slice(0, 14)}.png`, 'image', 'local-art');
      pushUndoState();
      const nc = makeVideoOrImageClip(rec, getNextVideoEndTime());
      state.project.clips.push(nc);
      syncEditorAfterStateChange();
      showToast('Fondo artístico agregado gratis');
    };
  } else if (toolKey === 'avatarIA') {
    titleEl.textContent = 'Avatar de IA animado';
    body.innerHTML = `
      <div class="lab-row">
        <input id="edAvName" class="field-input" type="text" value="Nova MX" placeholder="Nombre" />
        <select id="edAvStyle" class="field-select">
          <option value="cyber">Cíber Violeta</option>
          <option value="studio">Estudio Cian</option>
          <option value="warm">Creador Dorado</option>
        </select>
      </div>
      <input id="edAvScript" class="field-input" type="text" placeholder="Frase que dirá el avatar..." />
      <button class="btn-primary-sm" id="edBtnAddAv" type="button">+ Insertar Avatar en línea de tiempo</button>
    `;
    $('edBtnAddAv').onclick = () => {
      const name = $('edAvName').value.trim() || 'Nova MX';
      const style = $('edAvStyle').value;
      const script = $('edAvScript').value.trim() || '¡Hola! Bienvenidos a mi video en MagicStudio.';
      pushUndoState();
      const av = makeAvatarClip({ name, style, script, startTime: state.currentTime });
      state.project.clips.push(av);
      state.selectedClipId = av.id;
      syncEditorAfterStateChange();
      showToast('Avatar agregado. Presiona Play para animarlo y escucharlo.');
    };
  }
}

async function toggleMicRecording() {
  if (state.isRecordingMic && state.micRecorder) {
    state.micRecorder.stop();
    state.isRecordingMic = false;
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return showToast('Tu navegador no permite grabar micrófono aquí', true);
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.micChunks = [];
    const rec = new MediaRecorder(stream);
    state.micRecorder = rec;
    state.isRecordingMic = true;

    rec.ondataavailable = (e) => {
      if (e.data.size > 0) state.micChunks.push(e.data);
    };

    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(state.micChunks, { type: rec.mimeType || 'audio/webm' });
      const med = await registerMediaBlob(blob, `Voz_${new Date().toLocaleTimeString('es-MX')}.webm`, 'audio', 'mic');
      pushUndoState();
      const ac = makeAudioClip(med, state.currentTime);
      state.project.clips.push(ac);
      state.selectedClipId = ac.id;
      syncEditorAfterStateChange();
      showToast('Voz grabada y añadida a la pista de Audio');
    };

    rec.start();
    showToast('Grabando voz... toca de nuevo para detener');
    if (state.activeTool === 'audio') renderToolDrawerContent('audio');
  } catch {
    state.isRecordingMic = false;
    showToast('No se pudo acceder al micrófono: concede permiso en Chrome', true);
  }
}

function speakTextBrowser(text) {
  if (!('speechSynthesis' in window)) {
    return showToast('Tu navegador no soporta lectura de voz TTS', true);
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const mxVoice =
    voices.find((v) => v.lang.toLowerCase().includes('es-mx')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('es'));
  if (mxVoice) utter.voice = mxVoice;
  utter.lang = 'es-MX';
  utter.rate = 1.02;
  window.speechSynthesis.speak(utter);
}

function captureCurrentFramePng() {
  if (!state.project) return;
  const preset = ASPECT_PRESETS[state.project.aspectRatio] || ASPECT_PRESETS['9:16'];
  const off = document.createElement('canvas');
  off.width = preset.w;
  off.height = preset.h;
  const ctx = off.getContext('2d');
  drawFrameToCanvas(ctx, off.width, off.height, state.currentTime, false);

  off.toBlob(async (blob) => {
    if (!blob) return showToast('No se pudo capturar la imagen', true);
    const filename = `${(state.project.name || 'portada').replace(/\s+/g, '_')}_${Date.now()}.png`;
    await registerMediaBlob(blob, filename, 'image', 'capture');
    downloadBlob(blob, filename);
    showToast(`Portada guardada: ${filename}`);
  }, 'image/png');
}

function openExportModal() {
  if (!state.project) return;
  const preset = ASPECT_PRESETS[state.project.aspectRatio] || ASPECT_PRESETS['9:16'];
  $('exportAspectLabel').textContent = `${state.project.aspectRatio} (${preset.w}×${preset.h})`;
  $('exportFpsSelect').value = localStorage.getItem(STORAGE_KEYS.DEFAULT_FPS) || '30';
  $('exportWatermarkToggle').value = localStorage.getItem(STORAGE_KEYS.DEFAULT_WATERMARK) || 'off';
  $('exportProgressWrap').classList.add('hidden');
  $('exportResultActions').classList.add('hidden');
  $('btnCancelExport').classList.add('hidden');
  $('btnStartExport').classList.remove('hidden');
  $('exportModal').classList.remove('hidden');
}

async function startWebmExport() {
  if (!state.project || state.isExporting) return;
  if (typeof MediaRecorder === 'undefined') {
    return showToast('Tu navegador no soporta MediaRecorder para exportar WebM', true);
  }

  stopPlayback();
  state.isExporting = true;
  state.exportAbort = false;
  state.lastExportBlob = null;

  const fps = Number($('exportFpsSelect').value) || 30;
  const addWatermark = $('exportWatermarkToggle').value === 'on';
  const includeAudio = $('exportAudioToggle').checked;
  const preset = ASPECT_PRESETS[state.project.aspectRatio] || ASPECT_PRESETS['9:16'];

  const scaleExport = preset.w > 1080 ? 0.75 : 1;
  const expCanvas = document.createElement('canvas');
  expCanvas.width = Math.round(preset.w * scaleExport);
  expCanvas.height = Math.round(preset.h * scaleExport);
  const expCtx = expCanvas.getContext('2d');

  $('exportProgressWrap').classList.remove('hidden');
  $('exportResultActions').classList.add('hidden');
  $('btnStartExport').classList.add('hidden');
  $('btnCancelExport').classList.remove('hidden');

  const videoStream = expCanvas.captureStream(fps);
  const tracks = [...videoStream.getVideoTracks()];

  if (includeAudio) {
    ensureAudioContext();
    if (state.audioDestination) {
      tracks.push(...state.audioDestination.stream.getAudioTracks());
    }
  }

  const combinedStream = new MediaStream(tracks);
  const mimeCandidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

  let recorder;
  try {
    recorder = new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 3800000 });
  } catch {
    recorder = new MediaRecorder(videoStream);
  }

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const totalDur = getProjectDuration();
  const frameMs = 1000 / fps;
  let simTime = 0;

  const finishedPromise = new Promise((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start(200);
  state.isPlaying = true;
  const startWall = performance.now();

  const renderLoop = () => {
    if (state.exportAbort) {
      if (recorder.state !== 'inactive') recorder.stop();
      return;
    }
    simTime = (performance.now() - startWall) / 1000;
    if (simTime >= totalDur) {
      drawFrameToCanvas(expCtx, expCanvas.width, expCanvas.height, totalDur, true);
      if (addWatermark) drawWatermark(expCtx, expCanvas.width, expCanvas.height);
      if (recorder.state !== 'inactive') recorder.stop();
      return;
    }

    syncActiveAudioVolumes(simTime);
    drawFrameToCanvas(expCtx, expCanvas.width, expCanvas.height, simTime, true);
    if (addWatermark) drawWatermark(expCtx, expCanvas.width, expCanvas.height);

    const pct = Math.min(99, Math.round((simTime / totalDur) * 100));
    $('exportProgressBar').style.width = `${pct}%`;
    $('exportProgressText').textContent = `Renderizando ${pct}% (${formatTime(simTime)} / ${formatTime(totalDur)})`;

    setTimeout(renderLoop, frameMs);
  };

  setTimeout(renderLoop, 60);
  await finishedPromise;

  state.isPlaying = false;
  state.isExporting = false;
  pauseAllMediaElements();
  $('btnCancelExport').classList.add('hidden');
  $('btnStartExport').classList.remove('hidden');

  if (state.exportAbort) {
    $('exportProgressText').textContent = 'Exportación cancelada.';
    return;
  }

  const outBlob = new Blob(chunks, { type: 'video/webm' });
  const cleanName = (state.project.name || 'MagicStudio_Video').replace(/[^\w\d\-]+/g, '_');
  const filename = `${cleanName}_${Date.now()}.webm`;

  state.lastExportBlob = outBlob;
  state.lastExportFilename = filename;

  $('exportProgressBar').style.width = '100%';
  $('exportProgressText').textContent = '¡Listo al 100%!';
  $('exportResultActions').classList.remove('hidden');
  $('exportFileNotice').textContent = `Archivo listo: ${filename} (${(outBlob.size / (1024 * 1024)).toFixed(2)} MB)`;
  downloadBlob(outBlob, filename);
  showToast(`Video descargado: ${filename}`);
}

function drawWatermark(ctx, w, h) {
  ctx.save();
  ctx.font = `700 ${Math.max(16, Math.round(w * 0.026))}px system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.textAlign = 'right';
  ctx.fillText('MagicStudio', w - 22, h - 22);
  ctx.restore();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function getAiKey() {
  return (localStorage.getItem(STORAGE_KEYS.API_KEY) || '').trim();
}

function getTextModel() {
  return localStorage.getItem(STORAGE_KEYS.TEXT_MODEL) || 'gemini-2.5-flash';
}

function getImageModel() {
  return localStorage.getItem(STORAGE_KEYS.IMAGE_MODEL) || 'gemini-2.5-flash-image';
}

async function testGeminiConnection() {
  const key = getAiKey();
  const out = $('aiTestResult');
  if (!key) {
    out.textContent = 'Ingresa primero una clave gratuita de Google AI Studio.';
    out.style.color = '#fca5a5';
    return;
  }
  if (!navigator.onLine) {
    out.textContent = 'Sin conexión a internet. Conéctate para probar la API.';
    out.style.color = '#fca5a5';
    return;
  }

  out.textContent = 'Probando conexión con Google AI Studio...';
  out.style.color = 'var(--cyan)';

  try {
    const model = getTextModel();
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Responde solo: OK MagicStudio' }] }]
        })
      }
    );
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || `Error HTTP ${res.status}`);
    }
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Conexión exitosa';
    out.textContent = `Conexión exitosa (${model}): ${reply.trim()}`;
    out.style.color = 'var(--success)';
    refreshAiStatusBanners();
  } catch (err) {
    out.textContent = `Error al conectar: ${err.message}`;
    out.style.color = '#fca5a5';
  }
}

async function generateImageWithGemini(prompt) {
  const key = getAiKey();
  if (!key) {
    showToast('Configura tu clave gratuita de Google AI Studio en Ajustes o usa "Arte Local Gratis"', true, 4200);
    return null;
  }
  if (!navigator.onLine) {
    showToast('Sin conexión a internet. Usa "Arte Local Gratis" sin internet.', true);
    return null;
  }

  showToast('Generando imagen con Gemini...');
  try {
    const model = getImageModel();
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
        })
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `Error ${res.status}`);

    const parts = data.candidates?.[0]?.content?.parts || [];
    const imgPart = parts.find((p) => p.inlineData?.data);
    if (!imgPart) {
      throw new Error('El modelo seleccionado no devolvió imagen. Cambia al modelo gemini-2.5-flash-image en Ajustes.');
    }

    const byteChars = atob(imgPart.inlineData.data);
    const bytes = new Uint8Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i);
    return new Blob([bytes], { type: imgPart.inlineData.mimeType || 'image/png' });
  } catch (err) {
    showToast(`No se pudo generar con IA: ${err.message}`, true, 4500);
    return null;
  }
}

async function generateProceduralCanvasArt(prompt, style = 'neon') {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1920;
  const ctx = c.getContext('2d');

  const palettes = {
    neon: ['#0b0c10', '#4c1d95', '#22d3ee', '#a855f7'],
    cinema: ['#090d16', '#1e293b', '#38bdf8', '#818cf8'],
    minimal: ['#111827', '#1f2937', '#e5e7eb', '#a78bfa'],
    sunset: ['#1f1024', '#9d174d', '#f59e0b', '#ec4899']
  };
  const [bg1, bg2, acc1, acc2] = palettes[style] || palettes.neon;

  const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, bg1);
  grad.addColorStop(0.6, bg2);
  grad.addColorStop(1, bg1);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  let seed = 0;
  for (let i = 0; i < prompt.length; i++) seed += prompt.charCodeAt(i);
  for (let i = 0; i < 9; i++) {
    const x = (seed * (i + 3) * 97) % c.width;
    const y = (seed * (i + 7) * 131) % c.height;
    const r = 140 + ((seed * (i + 1)) % 320);
    const rg = ctx.createRadialGradient(x, y, 10, x, y, r);
    rg.addColorStop(0, i % 2 === 0 ? `${acc1}55` : `${acc2}55`);
    rg.addColorStop(1, 'transparent');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return new Promise((resolve) => c.toBlob((blob) => resolve(blob), 'image/png'));
}

async function generateScriptLines(topic, tone) {
  const key = getAiKey();
  if (key && navigator.onLine) {
    try {
      const model = getTextModel();
      const prompt = `Eres guionista de videos cortos en español de México. Tema: "${topic}". Estilo: ${tone}. Genera exactamente 4 frases cortas (máximo 9 palabras cada una) separadas por salto de línea, sin numeración ni asteriscos, listas para usarse como subtítulos de video.`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );
      const data = await res.json();
      if (res.ok) {
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const lines = text.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 5);
        if (lines.length) return { lines, source: 'Gemini IA' };
      }
    } catch {}
  }

  const cleanTopic = topic || 'tus videos';
  const templates = {
    viral: [
      `¿Todavía editas ${cleanTopic} lento?`,
      'Checa este truco que casi nadie usa',
      'Aplícalo en segundos desde tu celular',
      'Guarda este video antes de olvidarlo'
    ],
    tutorial: [
      `Hoy aprendemos sobre ${cleanTopic}`,
      'Paso 1: ordena tus clips sin huecos',
      'Paso 2: agrega subtítulos de alto contraste',
      'Listo para publicar con calidad limpia'
    ],
    story: [
      `Lo que aprendí sobre ${cleanTopic}`,
      'Al inicio parecía complicado empezar',
      'Pero cada intento suma experiencia real',
      'Sigue creando a tu propio ritmo'
    ]
  };
  return { lines: templates[tone] || templates.viral, source: 'Plantilla local gratuita' };
}

function displayLabImageResult(blob, filename, source) {
  const box = $('labImgResultBox');
  const previewUrl = URL.createObjectURL(blob);
  box.innerHTML = `
    <img class="lab-result-preview-img" src="${previewUrl}" alt="Imagen generada" />
    <div class="lab-row">
      <button class="btn-secondary-sm" id="btnLabSaveImg" type="button">Guardar en Biblioteca</button>
      <button class="btn-primary-sm" id="btnLabUseImg" type="button">Abrir en Editor</button>
    </div>
  `;
  $('btnLabSaveImg').onclick = async () => {
    await registerMediaBlob(blob, filename, 'image', source);
    showToast('Imagen guardada en Biblioteca');
  };
  $('btnLabUseImg').onclick = async () => {
    const rec = await registerMediaBlob(blob, filename, 'image', source);
    const proj = createEmptyProject(filename.replace(/\.[^.]+$/, ''), {
      clips: [makeVideoOrImageClip(rec, 0)]
    });
    enterEditorWithProject(proj);
  };
}

function switchHomeTab(tabId) {
  document.querySelectorAll('.home-tab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === tabId);
  });
  document.querySelectorAll('.home-nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.homeTab === tabId);
  });
  if (tabId === 'tabBiblioteca') renderLibraryGrid();
  if (tabId === 'tabLabIA') refreshAiStatusBanners();
  if (tabId === 'tabAjustes') updateStorageEstimate();
}

function enterEditorWithProject(project, initialTool = null) {
  state.project = project;
  state.selectedClipId = project.clips[0]?.id || null;
  state.currentTime = 0;
  state.undoStack = [];
  state.redoStack = [];
  updateUndoRedoButtons();

  $('homeView').classList.add('hidden');
  $('editorView').classList.remove('hidden');

  preloadProjectMedia(project).then(() => {
    syncEditorAfterStateChange();
    if (initialTool) openToolDrawer(initialTool);
    else closeToolDrawer();
  });
}

function exitEditorToHome() {
  stopPlayback();
  closeToolDrawer();
  $('editorView').classList.add('hidden');
  $('homeView').classList.remove('hidden');
  renderRecentProjects();
}

function triggerMediaImport(action) {
  state.pendingImportAction = action;
  $('inputMediaImport').value = '';
  $('inputMediaImport').click();
}

async function handleSelectedFilesForEditor(files, mode = 'addToCurrent') {
  if (!files || !files.length) return;
  showToast('Cargando archivos...');

  const loaded = [];
  for (const f of files) {
    const rec = await registerMediaBlob(f, f.name);
    loaded.push(rec);
  }

  if (mode === 'newProject' || mode === 'autocut' || !state.project) {
    const pName =
      mode === 'autocut'
        ? 'Autocortes Rápidos'
        : loaded[0]?.name.replace(/\.[^.]+$/, '') || 'Nuevo Proyecto';
    const proj = createEmptyProject(pName, { aspectRatio: '9:16', bgMode: 'blur' });
    let cursor = 0;
    loaded.forEach((rec, idx) => {
      const c = makeVideoOrImageClip(rec, cursor);
      if (mode === 'autocut') {
        if (rec.type === 'video' && c.duration > 3.5) c.duration = 3.2;
        if (idx > 0) c.transitionIn = { type: idx % 2 === 0 ? 'zoom' : 'fade', duration: 0.45 };
      }
      proj.clips.push(c);
      cursor += c.duration;
    });
    enterEditorWithProject(proj);
    showToast(mode === 'autocut' ? 'Clips encadenados con transiciones' : 'Proyecto creado');
  } else {
    pushUndoState();
    let cursor = getNextVideoEndTime();
    for (const rec of loaded) {
      const c = makeVideoOrImageClip(rec, cursor);
      state.project.clips.push(c);
      state.selectedClipId = c.id;
      cursor += c.duration;
    }
    syncEditorAfterStateChange();
    showToast(`${loaded.length} archivo(s) agregado(s)`);
  }
}

async function renderRecentProjects() {
  const list = $('recentProjectsList');
  const query = ($('homeSearchInput').value || '').trim().toLowerCase();
  const projects = (await storage.getAll('projects'))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .filter((p) => !query || (p.name || '').toLowerCase().includes(query));

  list.innerHTML = '';
  if (!projects.length) {
    list.innerHTML = '<div class="empty-state-box">Aún no tienes proyectos guardados. Toca <strong>Nuevo proyecto</strong> para comenzar.</div>';
    return;
  }

  for (const item of projects) {
    const row = document.createElement('div');
    row.className = 'project-row-card';
    const info = document.createElement('div');
    info.className = 'project-row-info';

    const thumb = item.thumbnailDataUrl
      ? `<img class="project-thumb-mini" src="${item.thumbnailDataUrl}" alt="" />`
      : `<div class="project-thumb-mini">${item.data?.aspectRatio || '9:16'}</div>`;

    const dateStr = new Date(item.updatedAt || Date.now()).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
    info.innerHTML = `${thumb}<div class="project-row-meta"><strong>${item.name || 'Proyecto'}</strong><span>${item.data?.clips?.length || 0} clips · ${dateStr}</span></div>`;
    info.onclick = () => enterEditorWithProject(item.data);

    const del = document.createElement('button');
    del.className = 'btn-danger-sm';
    del.type = 'button';
    del.textContent = 'Borrar';
    del.onclick = async () => {
      await storage.delete('projects', item.id);
      renderRecentProjects();
      showToast('Proyecto eliminado');
    };

    row.appendChild(info);
    row.appendChild(del);
    list.appendChild(row);
  }
}

function renderIdeasAndTemplates() {
  const ideasRow = $('homeIdeasRow');
  ideasRow.innerHTML = '';
  PROJECT_TEMPLATES.slice(0, 4).forEach((tpl) => {
    const card = document.createElement('button');
    card.className = 'idea-card';
    card.type = 'button';
    card.innerHTML = `<span class="idea-tag">${tpl.ratio}</span><strong>${tpl.title}</strong><span>${tpl.subtitleText}</span>`;
    card.onclick = () => applyProjectTemplate(tpl);
    ideasRow.appendChild(card);
  });

  renderTemplatesGrid('all');
}

function renderTemplatesGrid(cat = 'all') {
  const grid = $('templatesGrid');
  grid.innerHTML = '';
  const items = PROJECT_TEMPLATES.filter((t) => cat === 'all' || t.cat === cat);
  for (const tpl of items) {
    const card = document.createElement('div');
    card.className = 'tpl-card';
    card.innerHTML = `
      <div class="tpl-preview-box" style="background:${tpl.gradient}">${tpl.subtitleText}</div>
      <div>
        <strong style="font-size:0.86rem;display:block">${tpl.title}</strong>
        <span style="font-size:0.74rem;color:var(--text-muted)">${tpl.ratio} · Filtro ${FILTER_PRESETS[tpl.filter]?.label || ''}</span>
      </div>
      <button class="btn-primary-sm" type="button">Usar plantilla</button>
    `;
    card.querySelector('button').onclick = () => applyProjectTemplate(tpl);
    grid.appendChild(card);
  }
}

async function applyProjectTemplate(tpl) {
  const artBlob = await generateProceduralCanvasArt(tpl.title, 'neon');
  const rec = await registerMediaBlob(artBlob, `${tpl.title}.png`, 'image', 'template');
  const vClip = makeVideoOrImageClip(rec, 0);
  vClip.filter = tpl.filter;
  vClip.transitionIn = { type: tpl.transition, duration: 0.45 };
  const tClip = makeTextClip(tpl.subtitleText, 0.2, tpl.subtitleTpl);
  const proj = createEmptyProject(tpl.title, {
    aspectRatio: tpl.ratio,
    bgMode: tpl.bgMode,
    clips: [vClip, tClip]
  });
  enterEditorWithProject(proj, 'subtitulos');
  showToast(`Plantilla "${tpl.title}" lista. Agrega tu video o edita el texto.`);
}

async function renderLibraryGrid() {
  const list = $('libraryList');
  const items = (await storage.getAll('media')).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  list.innerHTML = '';
  if (!items.length) {
    list.innerHTML = '<div class="empty-state-box" style="grid-column:1/-1">Tu biblioteca está vacía. Importa archivos o genera fondos en Lab. de IA.</div>';
    return;
  }

  for (const med of items) {
    const card = document.createElement('div');
    card.className = 'lib-card';
    const mediaPreview = med.thumbUrl
      ? `<img class="lib-thumb" src="${med.thumbUrl}" alt="" />`
      : `<div class="lib-thumb">${med.type === 'audio' ? '🎵 Audio' : '🎬 Video'}</div>`;
    card.innerHTML = `
      ${mediaPreview}
      <div class="lib-name" title="${med.name}">${med.name}</div>
      <div class="lab-row">
        <button class="btn-primary-sm" type="button">Usar</button>
        <button class="btn-danger-sm" type="button">×</button>
      </div>
    `;
    const [useBtn, delBtn] = card.querySelectorAll('button');
    useBtn.onclick = async () => {
      await ensureMediaLoaded(med);
      if (state.project) {
        pushUndoState();
        const c =
          med.type === 'audio'
            ? makeAudioClip(med, state.currentTime)
            : makeVideoOrImageClip(med, getNextVideoEndTime());
        state.project.clips.push(c);
        enterEditorWithProject(state.project);
      } else {
        const proj = createEmptyProject(med.name.replace(/\.[^.]+$/, ''), {
          clips: [makeVideoOrImageClip(med, 0)]
        });
        enterEditorWithProject(proj);
      }
    };
    delBtn.onclick = async () => {
      await storage.delete('media', med.id);
      renderLibraryGrid();
      showToast('Archivo eliminado de Biblioteca');
    };
    list.appendChild(card);
  }
}

function refreshAiStatusBanners() {
  const hasKey = Boolean(getAiKey());
  const online = navigator.onLine;
  $('homeStatusBadge').textContent = online
    ? hasKey
      ? 'En línea · IA lista'
      : 'En línea · Gratis'
    : 'Modo offline';
  $('labAiStatusText').textContent = hasKey
    ? online
      ? `Conectado con modelo ${getTextModel()} (${getImageModel()})`
      : 'Clave guardada, pero estás sin internet. Usa herramientas locales.'
    : 'Sin clave de API. Puedes usar el Arte Local, Plantillas de guion y Avatar gratis o añadir tu clave gratuita de Google AI Studio.';
}

async function updateStorageEstimate() {
  const lbl = $('storageUsageLabel');
  if (navigator.storage?.estimate) {
    const est = await navigator.storage.estimate();
    const usedMb = ((est.usage || 0) / (1024 * 1024)).toFixed(2);
    lbl.textContent = `Espacio local usado: ${usedMb} MB (${storage.getMode() === 'hybrid-beta' ? 'Híbrida beta activa' : 'Estándar'})`;
  } else {
    lbl.textContent = `Modo activo: ${storage.getMode()}`;
  }
}

function bindEvents() {
  document.querySelectorAll('.home-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchHomeTab(btn.dataset.homeTab));
  });

  $('btnHomeQuickImport').addEventListener('click', () => triggerMediaImport('newProject'));
  $('cardNewProject').addEventListener('click', () => triggerMediaImport('newProject'));
  $('cardAutoCut').addEventListener('click', () => {
    $('inputAutocutImport').value = '';
    $('inputAutocutImport').click();
  });

  $('inputMediaImport').addEventListener('change', (e) => {
    handleSelectedFilesForEditor(Array.from(e.target.files || []), state.pendingImportAction || 'newProject');
  });
  $('inputAutocutImport').addEventListener('change', (e) => {
    handleSelectedFilesForEditor(Array.from(e.target.files || []), 'autocut');
  });
  $('inputOverlayImport').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f || !state.project) return;
    const rec = await registerMediaBlob(f, f.name);
    pushUndoState();
    const ov = makeStickerOrOverlayClip({ mediaRecord: rec, startTime: state.currentTime });
    state.project.clips.push(ov);
    state.selectedClipId = ov.id;
    syncEditorAfterStateChange();
    showToast('Superposición agregada');
  });
  $('inputAudioImport').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f || !state.project) return;
    const rec = await registerMediaBlob(f, f.name, 'audio');
    pushUndoState();
    const ac = makeAudioClip(rec, state.currentTime);
    state.project.clips.push(ac);
    state.selectedClipId = ac.id;
    syncEditorAfterStateChange();
    showToast('Pista de audio agregada');
  });

  $('homeSearchInput').addEventListener('input', () => {
    const q = $('homeSearchInput').value.trim().toLowerCase();
    document.querySelectorAll('#homeQuickToolsGrid .quick-tool-btn').forEach((btn) => {
      const hay = (btn.textContent + ' ' + (btn.dataset.search || '')).toLowerCase();
      btn.style.display = !q || hay.includes(q) ? 'flex' : 'none';
    });
    renderRecentProjects();
  });

  document.querySelectorAll('#homeQuickToolsGrid .quick-tool-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const tool = btn.dataset.quickTool;
      if (tool === 'aiMedia' || tool === 'aiAvatar') {
        switchHomeTab('tabLabIA');
        return;
      }
      const toolMap = {
        subtitles: 'subtitulos',
        cover: 'ediciones',
        audio: 'audio',
        ratio: 'aspecto',
        filters: 'filtros',
        blurbg: 'fondo'
      };
      const artBlob = await generateProceduralCanvasArt('MagicStudio', 'neon');
      const rec = await registerMediaBlob(artBlob, 'Lienzo_Inicio.png', 'image', 'local-art');
      const proj = createEmptyProject('Edición Rápida', {
        aspectRatio: '9:16',
        bgMode: tool === 'blurbg' ? 'blur' : 'solid',
        clips: [makeVideoOrImageClip(rec, 0)]
      });
      if (tool === 'subtitles') {
        proj.clips.push(makeTextClip('Tu subtítulo aquí', 0.2, 'viral'));
      }
      enterEditorWithProject(proj, toolMap[tool] || null);
    });
  });

  document.querySelectorAll('#templatesFilterBar .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#templatesFilterBar .chip-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderTemplatesGrid(btn.dataset.tplCat);
    });
  });

  $('labBtnOpenSettings').addEventListener('click', () => switchHomeTab('tabAjustes'));
  $('labBtnGenImg').addEventListener('click', async () => {
    const prompt = $('labImgPrompt').value.trim();
    if (!prompt) return showToast('Escribe una descripción para generar la imagen');
    const blob = await generateImageWithGemini(prompt);
    if (blob) displayLabImageResult(blob, `IA_${prompt.slice(0, 15)}.png`, 'ai');
  });
  $('labBtnGenLocalArt').addEventListener('click', async () => {
    const prompt = $('labImgPrompt').value.trim() || 'Fondo Creativo';
    const style = $('labImgStyle').value;
    const blob = await generateProceduralCanvasArt(prompt, style);
    displayLabImageResult(blob, `Arte_${prompt.slice(0, 15)}.png`, 'local-art');
  });
  $('labBtnGenScript').addEventListener('click', async () => {
    const topic = $('labScriptTopic').value.trim() || 'edición móvil';
    const tone = $('labScriptTone').value;
    $('labScriptResultBox').textContent = 'Generando guion...';
    const res = await generateScriptLines(topic, tone);
    const box = $('labScriptResultBox');
    box.innerHTML = `<p style="margin:0 0 6px;color:var(--cyan)">Fuente: ${res.source}</p><div style="display:flex;flex-direction:column;gap:4px;margin-bottom:8px">${res.lines.map((l) => `<div>• ${l}</div>`).join('')}</div><button class="btn-primary-sm" id="btnUseScriptInEditor" type="button">Crear proyecto con estos subtítulos</button>`;
    $('btnUseScriptInEditor').onclick = async () => {
      const art = await generateProceduralCanvasArt(topic, 'neon');
      const rec = await registerMediaBlob(art, `${topic}.png`, 'image', 'local-art');
      const v = makeVideoOrImageClip(rec, 0);
      v.duration = res.lines.length * 3;
      const subs = res.lines.map((ln, idx) => {
        const sc = makeTextClip(ln, idx * 3, tone === 'story' ? 'quote' : 'viral');
        sc.duration = 2.8;
        return sc;
      });
      enterEditorWithProject(createEmptyProject(topic, { clips: [v, ...subs] }), 'subtitulos');
    };
  });
  $('labBtnAddAvatar').addEventListener('click', async () => {
    const name = $('labAvatarName').value.trim() || 'Nova MX';
    const style = $('labAvatarStyle').value;
    const script = $('labAvatarScript').value.trim() || '¡Qué onda! Hoy editamos gratis en MagicStudio.';
    const bgBlob = await generateProceduralCanvasArt(name, 'cinema');
    const rec = await registerMediaBlob(bgBlob, `Fondo_${name}.png`, 'image', 'local-art');
    const av = makeAvatarClip({ name, style, script, startTime: 0 });
    const bgClip = makeVideoOrImageClip(rec, 0);
    bgClip.duration = av.duration;
    const sub = makeTextClip(script, 0.1, 'capsule');
    sub.duration = av.duration - 0.2;
    enterEditorWithProject(createEmptyProject(`Avatar ${name}`, { clips: [bgClip, av, sub] }));
  });

  $('btnLibraryImport').addEventListener('click', () => triggerMediaImport('newProject'));

  $('settingApiKey').value = getAiKey();
  $('settingTextModel').value = getTextModel();
  $('settingImageModel').value = getImageModel();
  $('settingStorageMode').value = storage.getMode();
  $('settingDefaultFps').value = localStorage.getItem(STORAGE_KEYS.DEFAULT_FPS) || '30';
  $('settingDefaultWatermark').value = localStorage.getItem(STORAGE_KEYS.DEFAULT_WATERMARK) || 'off';

  $('settingApiKey').addEventListener('input', (e) => {
    localStorage.setItem(STORAGE_KEYS.API_KEY, e.target.value.trim());
    refreshAiStatusBanners();
  });
  $('btnToggleApiKey').addEventListener('click', () => {
    const inp = $('settingApiKey');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    $('btnToggleApiKey').textContent = show ? 'Ocultar' : 'Ver';
  });
  $('settingTextModel').addEventListener('change', (e) => {
    localStorage.setItem(STORAGE_KEYS.TEXT_MODEL, e.target.value);
    refreshAiStatusBanners();
  });
  $('settingImageModel').addEventListener('change', (e) => {
    localStorage.setItem(STORAGE_KEYS.IMAGE_MODEL, e.target.value);
    refreshAiStatusBanners();
  });
  $('btnTestAiConnection').addEventListener('click', testGeminiConnection);

  $('settingStorageMode').addEventListener('change', (e) => {
    localStorage.setItem(STORAGE_KEYS.STORAGE_MODE, e.target.value);
    updateStorageEstimate();
    showToast(`Modo de almacenamiento: ${e.target.value === 'hybrid-beta' ? 'Híbrida beta' : 'Estándar'}`);
  });
  $('settingDefaultFps').addEventListener('change', (e) => {
    localStorage.setItem(STORAGE_KEYS.DEFAULT_FPS, e.target.value);
  });
  $('settingDefaultWatermark').addEventListener('change', (e) => {
    localStorage.setItem(STORAGE_KEYS.DEFAULT_WATERMARK, e.target.value);
  });

  $('btnClearStorage').addEventListener('click', async () => {
    if (!window.confirm('¿Borrar todos los proyectos y archivos guardados localmente en este dispositivo?')) return;
    await storage.clearAll();
    state.mediaCache.clear();
    renderRecentProjects();
    renderLibraryGrid();
    updateStorageEstimate();
    showToast('Almacenamiento local limpiado');
  });

  $('btnInstallPwa').addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    const res = await state.deferredInstallPrompt.userChoice;
    if (res.outcome === 'accepted') {
      $('btnInstallPwa').hidden = true;
      showToast('MagicStudio instalado en tu dispositivo');
    }
    state.deferredInstallPrompt = null;
  });

  $('btnBackHome').addEventListener('click', exitEditorToHome);
  $('editorProjectTitle').addEventListener('input', (e) => {
    if (!state.project) return;
    state.project.name = e.target.value.trim() || 'Mi Video';
    scheduleSaveProject();
  });
  $('btnAspectBadge').addEventListener('click', () => openToolDrawer('aspecto'));
  $('btnUndo').addEventListener('click', undo);
  $('btnRedo').addEventListener('click', redo);
  $('btnCaptureFrame').addEventListener('click', captureCurrentFramePng);
  $('btnOpenExport').addEventListener('click', openExportModal);

  $('previewCanvas').addEventListener('click', togglePlay);
  $('btnPlayPause').addEventListener('click', togglePlay);
  $('timelineZoomRange').addEventListener('input', (e) => {
    state.pxPerSec = Number(e.target.value) || 72;
    renderTimeline();
  });

  $('btnFullscreen').addEventListener('click', () => {
    $('fullscreenModal').classList.remove('hidden');
    renderPreviewOnce();
    const shell = document.querySelector('.fullscreen-shell');
    if (shell?.requestFullscreen) {
      shell.requestFullscreen().catch(() => {});
    }
  });
  $('btnCloseFullscreen').addEventListener('click', () => {
    $('fullscreenModal').classList.add('hidden');
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  });
  $('fullscreenCanvas').addEventListener('click', togglePlay);
  $('btnFsPlayPause').addEventListener('click', togglePlay);
  $('fsScrubber').addEventListener('input', (e) => {
    if (state.isPlaying) stopPlayback();
    state.currentTime = Number(e.target.value) || 0;
    updatePlayheadPositionOnly();
    renderPreviewOnce();
  });

  $('btnQuickSplit').addEventListener('click', splitSelectedClip);
  $('btnQuickDuplicate').addEventListener('click', duplicateSelectedClip);
  $('btnQuickMute').addEventListener('click', toggleMuteSelectedClip);
  $('btnQuickAlign').addEventListener('click', alignVideoClipsNoGaps);
  $('btnQuickTransition').addEventListener('click', () => openToolDrawer('transicion'));
  $('btnQuickDelete').addEventListener('click', () => {
    const clip = getSelectedClip();
    if (!clip) return showToast('Selecciona primero un clip para borrar');
    deleteClipById(clip.id);
  });

  $('btnAddEndClip').addEventListener('click', () => triggerMediaImport('addToCurrent'));
  $('btnMuteTrackVideo').addEventListener('click', () => {
    if (!state.project) return;
    state.project.trackStates.videoMuted = !state.project.trackStates.videoMuted;
    updateTrackToggleIcons();
    scheduleSaveProject();
  });
  $('btnMuteTrackOverlay').addEventListener('click', () => {
    if (!state.project) return;
    state.project.trackStates.overlayHidden = !state.project.trackStates.overlayHidden;
    updateTrackToggleIcons();
    renderPreviewOnce();
    scheduleSaveProject();
  });
  $('btnHideTrackText').addEventListener('click', () => {
    if (!state.project) return;
    state.project.trackStates.textHidden = !state.project.trackStates.textHidden;
    updateTrackToggleIcons();
    renderPreviewOnce();
    scheduleSaveProject();
  });
  $('btnMuteTrackAudio').addEventListener('click', () => {
    if (!state.project) return;
    state.project.trackStates.audioMuted = !state.project.trackStates.audioMuted;
    updateTrackToggleIcons();
    scheduleSaveProject();
  });

  $('btnCloseToolDrawer').addEventListener('click', closeToolDrawer);
  document.querySelectorAll('.tool-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.tool;
      if (state.activeTool === tool) closeToolDrawer();
      else openToolDrawer(tool);
    });
  });

  $('btnCloseExport').addEventListener('click', () => {
    if (state.isExporting) state.exportAbort = true;
    $('exportModal').classList.add('hidden');
  });
  $('btnStartExport').addEventListener('click', startWebmExport);
  $('btnCancelExport').addEventListener('click', () => {
    state.exportAbort = true;
  });
  $('btnDownloadExport').addEventListener('click', () => {
    if (state.lastExportBlob) downloadBlob(state.lastExportBlob, state.lastExportFilename);
  });
  $('btnShareExport').addEventListener('click', async () => {
    if (!state.lastExportBlob) return;
    const file = new File([state.lastExportBlob], state.lastExportFilename, { type: 'video/webm' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ title: state.project?.name || 'MagicStudio', files: [file] });
      } catch {}
    } else {
      downloadBlob(state.lastExportBlob, state.lastExportFilename);
      showToast('Tu navegador no soporta compartir archivos directo; se descargó el video.');
    }
  });

  window.addEventListener('online', refreshAiStatusBanners);
  window.addEventListener('offline', refreshAiStatusBanners);
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    $('btnInstallPwa').hidden = false;
  });

  setupRulerScrubbing();
}

async function initApp() {
  await storage.init();
  bindEvents();
  renderIdeasAndTemplates();
  await renderRecentProjects();
  refreshAiStatusBanners();
  updateStorageEstimate();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service Worker no registrado:', err);
      });
    });
  }

  setTimeout(() => {
    const splash = $('splashScreen');
    if (splash) {
      splash.classList.add('fade-out');
      setTimeout(() => {
        splash.style.display = 'none';
      }, 480);
    }
  }, 2300);
}

document.addEventListener('DOMContentLoaded', initApp);
```
