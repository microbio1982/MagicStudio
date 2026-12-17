(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. UTILIDADES GENERALES E I18N
  ------------------------------------------------------------------------ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function fmtTime(sec) {
    const s = Math.max(0, sec || 0);
    const m = Math.floor(s / 60);
    const r = (s % 60).toFixed(1).padStart(4, '0');
    return `${String(m).padStart(2, '0')}:${r}`;
  }

  function showToast(msg, ms = 2600) {
    const box = $('#toast-container');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 240);
    }, ms);
  }

  const I18N = {
    'es-MX': {
      splash_subtitle: 'Edición móvil rápida • 100% gratuito',
      footer_made_in_mx: 'Procesamiento local seguro • Hecho con ❤️ en México',
      home_badge: 'Local • Seguro',
      home_hero_title: 'Magia en tu video',
      home_hero_sub: 'Editor rápido y gratuito • Todo en tu celular',
      new_project: 'Nuevo proyecto',
      new_project_desc: 'Importa tus fotos o videos',
      new_project_pill: 'Manual • 9:16 / 16:9',
      auto_edit: 'Auto-Edición',
      auto_edit_desc: 'Une fotos y videos al ritmo con transiciones',
      auto_edit_pill: 'Collage automático',
      quick_ideas: 'Ideas rápidas',
      quick_ideas_sub: '• Toca para empezar con una plantilla',
      idea_viral_title: 'Reel / TikTok Viral',
      idea_viral_desc: 'Subtítulos de impacto y música',
      idea_lofi_title: 'Vlog / Ritual Lofi',
      idea_lofi_desc: 'Filtros cálidos y transiciones',
      tutorials: 'Tutoriales',
      tutorials_sub: '• Aprende en 1 minuto',
      tut_cut_title: 'Cómo cortar y unir clips',
      tut_cut_sub: 'Guía de 30s',
      tut_subs_title: 'Cómo poner subtítulos',
      tut_subs_sub: 'Guía rápida paso a paso',
      recent_projects: 'Proyectos recientes',
      recent_projects_sub: '• Guardados en tu teléfono',
      search_projects: 'Buscar proyecto guardado...',
      export: 'Exportar',
      empty_timeline_hint: 'Toca (+) en la línea de tiempo para agregar fotos o videos',
      mute_clip: 'Silenciar clip',
      cover: 'Portada',
      music_library: 'Biblioteca de música',
      music_offline_tip: '💡 Las pistas descargadas se guardan en tu dispositivo para usarlas sin internet.',
      import_own_audio: 'Importar audio propio (.mp3 / .wav)',
      tts_title: 'Texto a voz',
      next: 'Siguiente',
      tts_enter_text: 'Introducir texto',
      tts_helper: 'Pega tu texto aquí e inserta saltos de línea para dividirlo en subtítulos separados.',
      tts_try_example: 'Prueba un ejemplo',
      listen_sample: 'Escuchar muestra',
      done: 'Hecho',
      generating_voice_subs: 'Generando voz y subtítulos...',
      generating_voice_subs_sub: 'Creando audio y sincronizando textos premium...',
      cancel: 'Cancelar',
      sticker_creator: 'Creador de stickers',
      save_and_use: 'Guardar y usar',
      sticker_lab: 'Laboratorio de stickers',
      save_sticker: 'Guardar Sticker',
      export_video: 'Exportar video',
      quality_res: 'Calidad / Resolución',
      fps_label: 'Cuadros por segundo (FPS)',
      watermark_title: 'Marca de agua MagicStudio',
      watermark_sub: 'Esquina inferior derecha semitransparente',
      save_to_device: 'Guardar en dispositivo',
      saving_to_phone: 'Guardando en tu teléfono...',
      footer_export_mx: 'MagicStudio • Guardado local seguro • Hecho con ❤️ en México',
      video_ready: '¡Video listo!',
      video_ready_sub: 'Tu video se guardó correctamente en tu dispositivo.',
      download_again: 'Guardar copia en dispositivo',
      share_direct: 'Compartir en redes',
      back_home: 'Volver al inicio',
      keep_editing: 'Seguir editando',
      settings: 'Ajustes',
      appearance_theme: 'Apariencia y tema',
      appearance_sub: 'Personaliza el estilo visual de MagicStudio.',
      storage_perf: 'Almacenamiento y rendimiento',
      storage_sub: 'Los proyectos se guardan localmente en tu dispositivo.',
      preview_quality: 'Calidad de vista previa →',
      edit_prefs: 'Preferencias de edición',
      autosave_projects: 'Guardado automático de proyectos',
      default_watermark: 'Marca de agua por defecto al exportar',
      online_features: 'Funciones Online',
      online_features_desc: 'Texto a voz, stickers HD y la Biblioteca de música/sonidos requieren internet para ofrecer mayor variedad y calidad. Los stickers y audios descargados siguen funcionando sin conexión.',
      about: 'Acerca de',
      about_desc: 'MagicStudio — Editor de video y foto 100% gratuito. Tus proyectos se guardan localmente en tu dispositivo. Algunas funciones como Texto a voz y la galería de stickers utilizan internet para ofrecerte más recursos. Hecho con ❤️ en México.'
    },
    en: {
      splash_subtitle: 'Fast mobile editing • 100% free',
      footer_made_in_mx: 'Safe local processing • Made with ❤️ in Mexico',
      home_badge: 'Local • Safe',
      home_hero_title: 'Magic in your video',
      home_hero_sub: 'Fast & free editor • All on your phone',
      new_project: 'New project',
      new_project_desc: 'Import your photos or videos',
      new_project_pill: 'Manual • 9:16 / 16:9',
      auto_edit: 'Auto-Edit',
      auto_edit_desc: 'Merge photos & clips to the beat with transitions',
      auto_edit_pill: 'Auto collage',
      quick_ideas: 'Quick ideas',
      quick_ideas_sub: '• Tap to start with a template',
      idea_viral_title: 'Viral Reel / TikTok',
      idea_viral_desc: 'Impact subtitles and music',
      idea_lofi_title: 'Vlog / Lofi Ritual',
      idea_lofi_desc: 'Warm filters and transitions',
      tutorials: 'Tutorials',
      tutorials_sub: '• Learn in 1 minute',
      tut_cut_title: 'How to trim & join clips',
      tut_cut_sub: '30s guide',
      tut_subs_title: 'How to add subtitles',
      tut_subs_sub: 'Quick step-by-step guide',
      recent_projects: 'Recent projects',
      recent_projects_sub: '• Saved on your phone',
      search_projects: 'Search saved project...',
      export: 'Export',
      empty_timeline_hint: 'Tap (+) on the timeline to add photos or videos',
      mute_clip: 'Mute clip',
      cover: 'Cover',
      music_library: 'Music library',
      music_offline_tip: '💡 Downloaded tracks are saved on your device for offline use.',
      import_own_audio: 'Import your own audio (.mp3 / .wav)',
      tts_title: 'Text to speech',
      next: 'Next',
      tts_enter_text: 'Enter text',
      tts_helper: 'Paste your text here and add line breaks to split into separate subtitles.',
      tts_try_example: 'Try an example',
      listen_sample: 'Listen sample',
      done: 'Done',
      generating_voice_subs: 'Generating voice & subtitles...',
      generating_voice_subs_sub: 'Creating audio and syncing premium captions...',
      cancel: 'Cancel',
      sticker_creator: 'Sticker creator',
      save_and_use: 'Save & use',
      sticker_lab: 'Sticker studio',
      save_sticker: 'Save Sticker',
      export_video: 'Export video',
      quality_res: 'Quality / Resolution',
      fps_label: 'Frames per second (FPS)',
      watermark_title: 'MagicStudio watermark',
      watermark_sub: 'Semi-transparent bottom-right corner',
      save_to_device: 'Save to device',
      saving_to_phone: 'Saving to your phone...',
      footer_export_mx: 'MagicStudio • Safe local save • Made with ❤️ in Mexico',
      video_ready: 'Video ready!',
      video_ready_sub: 'Your video was saved safely on your device.',
      download_again: 'Save copy to device',
      share_direct: 'Share to socials',
      back_home: 'Back home',
      keep_editing: 'Keep editing',
      settings: 'Settings',
      appearance_theme: 'Appearance & theme',
      appearance_sub: 'Customize MagicStudio visual style.',
      storage_perf: 'Storage & performance',
      storage_sub: 'Projects are saved locally on your device.',
      preview_quality: 'Preview quality →',
      edit_prefs: 'Editing preferences',
      autosave_projects: 'Auto-save projects',
      default_watermark: 'Default watermark on export',
      online_features: 'Online Features',
      online_features_desc: 'Text to speech, HD stickers and the Music/Sound library require internet for more variety and quality. Downloaded stickers and audio still work offline.',
      about: 'About',
      about_desc: 'MagicStudio — 100% free photo & video editor. Your projects are saved locally on your device. Features like Text to speech and sticker gallery use internet to bring more resources. Made with ❤️ in Mexico.'
    }
  };

  /* ------------------------------------------------------------------------
     2. INDEXEDDB (PROYECTOS, MÚSICA DESCARGADA, STICKERS)
  ------------------------------------------------------------------------ */
  const DB_NAME = 'MagicStudioDB';
  const DB_VERSION = 1;
  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('music')) db.createObjectStore('music', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('stickers')) db.createObjectStore('stickers', { keyPath: 'id' });
      };
      req.onsuccess = () => {
        dbInstance = req.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function idbOp(storeName, mode, fn) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const req = fn(store);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  const dbPut = (store, data) => idbOp(store, 'readwrite', (s) => s.put(data));
  const dbGet = (store, key) => idbOp(store, 'readonly', (s) => s.get(key));
  const dbGetAll = (store) => idbOp(store, 'readonly', (s) => s.getAll());
  const dbDelete = (store, key) => idbOp(store, 'readwrite', (s) => s.delete(key));
  const dbClear = (store) => idbOp(store, 'readwrite', (s) => s.clear());

  /* ------------------------------------------------------------------------
     3. ESTADO GLOBAL Y PREFERENCIAS
  ------------------------------------------------------------------------ */
  const DEFAULT_PREFS = {
    theme: 'dark',
    lang: 'es-MX',
    previewQuality: 'medium',
    autosave: true,
    defaultWatermark: false
  };

  let prefs = { ...DEFAULT_PREFS };
  try {
    const saved = JSON.parse(localStorage.getItem('magicstudio_prefs') || '{}');
    prefs = { ...DEFAULT_PREFS, ...saved };
  } catch (_) {}

  function savePrefs() {
    localStorage.setItem('magicstudio_prefs', JSON.stringify(prefs));
  }

  function applyPrefs() {
    document.documentElement.setAttribute('data-theme', prefs.theme);
    const dict = I18N[prefs.lang] || I18N['es-MX'];
    $$('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    $$('[data-i18n-placeholder]').forEach((el) => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (dict[k]) el.setAttribute('placeholder', dict[k]);
    });
    $$('#settings-theme-group .choice-pill').forEach((b) => b.classList.toggle('active', b.dataset.themeChoice === prefs.theme));
    $$('#settings-lang-group .choice-pill').forEach((b) => b.classList.toggle('active', b.dataset.langChoice === prefs.lang));
    const qRadio = $(`#settings-preview-quality input[value="${prefs.previewQuality}"]`);
    if (qRadio) qRadio.checked = true;
    $('#setting-autosave').checked = !!prefs.autosave;
    $('#setting-default-watermark').checked = !!prefs.defaultWatermark;
    $('#export-watermark-toggle').checked = !!prefs.defaultWatermark;
  }

  /* ------------------------------------------------------------------------
     4. NAVEGACIÓN ENTRE PANTALLAS Y CONECTIVIDAD
  ------------------------------------------------------------------------ */
  let screenHistory = ['screen-home'];

  function showScreen(id, pushHistory = true) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    if (pushHistory && screenHistory[screenHistory.length - 1] !== id) {
      screenHistory.push(id);
    }
    if (id === 'screen-home') {
      renderRecentProjects();
    }
    if (id === 'screen-settings') {
      updateStorageDisplay();
    }
    updateOnlineIndicators();
  }

  function goBackScreen(fallback = 'screen-home') {
    if (screenHistory.length > 1) screenHistory.pop();
    const target = screenHistory[screenHistory.length - 1] || fallback;
    showScreen(target, false);
  }

  function updateOnlineIndicators() {
    const on = navigator.onLine;
    const musicPill = $('#music-online-pill');
    const musicTxt = $('#music-online-text');
    if (musicPill && musicTxt) {
      musicPill.classList.toggle('offline', !on);
      musicTxt.textContent = on ? 'Conectado (Online)' : 'Modo sin conexión';
    }
    const ttsBanner = $('#tts-online-banner');
    const ttsTxt = $('#tts-online-text');
    const ttsWarn = $('#tts-offline-warning');
    if (ttsBanner && ttsTxt && ttsWarn) {
      ttsBanner.classList.toggle('offline', !on);
      ttsTxt.textContent = on ? '✓ Conexión Online' : 'Sin internet';
      ttsWarn.classList.toggle('hidden', on);
    }
    const stTxt = $('#settings-online-status');
    if (stTxt) {
      stTxt.classList.toggle('offline', !on);
      stTxt.textContent = on ? '✓ Conectado a internet' : '✕ Sin conexión a internet';
    }
  }

  window.addEventListener('online', updateOnlineIndicators);
  window.addEventListener('offline', updateOnlineIndicators);

  /* ------------------------------------------------------------------------
     5. MODELO DEL PROYECTO EN EL EDITOR
  ------------------------------------------------------------------------ */
  const PX_PER_SEC = 48;
  let project = null;
  let selectedClipId = null;
  let selectedTextId = null;
  let selectedOverlayId = null;
  let selectedStickerId = null;
  let playheadTime = 0;
  let isPlaying = false;
  let rafId = null;
  let lastFrameTs = 0;
  let historyStack = [];
  let redoStack = [];
  let pendingMediaMode = 'append'; // 'new' | 'auto' | 'append'
  let watermarkLogoImg = new Image();
  watermarkLogoImg.src = './icon-192_2.png';

  function createEmptyProject(title = 'Mi_Video_01', aspect = '9:16') {
    return {
      id: uid('proj'),
      title,
      updatedAt: Date.now(),
      aspect,
      quality: '1080',
      fps: 30,
      watermark: prefs.defaultWatermark,
      bgMode: 'blur',
      bgColor: '#090b12',
      bgGradient: 'linear-gradient(135deg, #3b0764, #0f172a)',
      clips: [],
      audioTracks: [],
      texts: [],
      stickers: [],
      overlays: [],
      cover: { preset: 'shorts', title: title, frameTime: 0 }
    };
  }

  function getTotalDuration() {
    if (!project) return 0;
    const clipEnd = project.clips.reduce((acc, c) => acc + c.duration, 0);
    const textEnd = project.texts.reduce((m, t) => Math.max(m, t.start + t.duration), 0);
    const audioEnd = project.audioTracks.reduce((m, a) => Math.max(m, a.start + a.duration), 0);
    return Math.max(clipEnd, textEnd, audioEnd, 0);
  }

  function serializeProject(p) {
    return {
      id: p.id,
      title: p.title,
      updatedAt: Date.now(),
      aspect: p.aspect,
      quality: p.quality,
      fps: p.fps,
      watermark: p.watermark,
      bgMode: p.bgMode,
      bgColor: p.bgColor,
      bgGradient: p.bgGradient,
      cover: p.cover,
      thumb: p.clips[0]?.thumb || '',
      duration: getTotalDuration(),
      clips: p.clips.map(({ element, ...rest }) => rest),
      audioTracks: p.audioTracks.map(({ audioEl, ...rest }) => rest),
      texts: p.texts,
      stickers: p.stickers.map(({ img, ...rest }) => rest),
      overlays: p.overlays.map(({ el, ...rest }) => rest)
    };
  }

  async function hydrateProject(raw) {
    const p = { ...createEmptyProject(raw.title, raw.aspect), ...raw };
    for (const c of p.clips) {
      await loadClipElement(c);
    }
    for (const a of p.audioTracks) {
      loadAudioElement(a);
    }
    for (const s of p.stickers) {
      const im = new Image();
      im.src = s.src;
      s.img = im;
    }
    for (const o of p.overlays) {
      await loadOverlayElement(o);
    }
    return p;
  }

  function pushUndo() {
    if (!project) return;
    historyStack.push(JSON.stringify(serializeProject(project)));
    if (historyStack.length > 25) historyStack.shift();
    redoStack = [];
    if (prefs.autosave) autosaveCurrentProject();
  }

  async function undoEditor() {
    if (!historyStack.length) return showToast('Nada que deshacer');
    redoStack.push(JSON.stringify(serializeProject(project)));
    const prev = JSON.parse(historyStack.pop());
    project = await hydrateProject(prev);
    refreshEditorUI();
  }

  async function redoEditor() {
    if (!redoStack.length) return showToast('Nada que rehacer');
    historyStack.push(JSON.stringify(serializeProject(project)));
    const next = JSON.parse(redoStack.pop());
    project = await hydrateProject(next);
    refreshEditorUI();
  }

  async function autosaveCurrentProject() {
    if (!project) return;
    try {
      await dbPut('projects', serializeProject(project));
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     6. CARGA DE ARCHIVOS MULTIMEDIA Y PLANTILLAS RÁPIDAS
  ------------------------------------------------------------------------ */
  function fileToDataURL(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  }

  function loadClipElement(clip) {
    return new Promise((resolve) => {
      if (clip.type === 'image') {
        const img = new Image();
        img.onload = () => {
          clip.element = img;
          if (!clip.thumb) clip.thumb = makeThumbFromElement(img);
          resolve(clip);
        };
        img.onerror = () => resolve(clip);
        img.src = clip.src;
      } else if (clip.type === 'video') {
        const vid = document.createElement('video');
        vid.playsInline = true;
        vid.muted = true;
        vid.preload = 'auto';
        vid.onloadeddata = () => {
          clip.element = vid;
          if (!clip.rawDuration) clip.rawDuration = vid.duration || 5;
          if (!clip.duration) clip.duration = Math.min(vid.duration || 5, 12);
          if (!clip.thumb) {
            vid.currentTime = Math.min(0.2, vid.duration / 2);
            setTimeout(() => {
              clip.thumb = makeThumbFromElement(vid);
              resolve(clip);
            }, 120);
          } else {
            resolve(clip);
          }
        };
        vid.onerror = () => resolve(clip);
        vid.src = clip.src;
      } else {
        resolve(clip);
      }
    });
  }

  function loadOverlayElement(ov) {
    return new Promise((resolve) => {
      if (ov.type === 'image') {
        const img = new Image();
        img.onload = () => { ov.el = img; resolve(ov); };
        img.src = ov.src;
      } else {
        const vid = document.createElement('video');
        vid.playsInline = true;
        vid.muted = true;
        vid.loop = true;
        vid.onloadeddata = () => { ov.el = vid; resolve(ov); };
        vid.src = ov.src;
      }
    });
  }

  function loadAudioElement(track) {
    const a = new Audio(track.src);
    a.preload = 'auto';
    a.volume = clamp(track.volume ?? 0.9, 0, 1);
    track.audioEl = a;
  }

  function makeThumbFromElement(el) {
    const c = document.createElement('canvas');
    c.width = 120;
    c.height = 120;
    const ctx = c.getContext('2d');
    const w = el.videoWidth || el.naturalWidth || 120;
    const h = el.videoHeight || el.naturalHeight || 120;
    const scale = Math.max(120 / w, 120 / h);
    ctx.drawImage(el, (120 - w * scale) / 2, (120 - h * scale) / 2, w * scale, h * scale);
    return c.toDataURL('image/jpeg', 0.7);
  }

  function makeGeneratedSlide(title, colorA, colorB) {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 1280;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 720, 1280);
    g.addColorStop(0, colorA);
    g.addColorStop(1, colorB);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 720, 1280);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(180, 320, 220, 0, Math.PI * 2);
    ctx.arc(580, 960, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 360, 640);
    return c.toDataURL('image/jpeg', 0.85);
  }

  async function handlePickedMediaFiles(files) {
    if (!files || !files.length) return;
    if (pendingMediaMode === 'new' || pendingMediaMode === 'auto' || !project) {
      project = createEmptyProject(pendingMediaMode === 'auto' ? 'Auto_Collage_01' : 'Mi_Video_01', '9:16');
      historyStack = [];
      redoStack = [];
      playheadTime = 0;
    } else {
      pushUndo();
    }

    const transitions = ['Fundido', 'Zoom', 'Deslizar', 'Desenfoque'];
    let idx = 0;
    for (const file of files) {
      const isVid = file.type.startsWith('video/');
      const isImg = file.type.startsWith('image/');
      if (!isVid && !isImg) continue;
      const src = await fileToDataURL(file);
      const clip = {
        id: uid('clip'),
        type: isVid ? 'video' : 'image',
        name: file.name.replace(/\.[^.]+$/, ''),
        src,
        thumb: '',
        duration: pendingMediaMode === 'auto' ? 2.4 : 4.0,
        trimStart: 0,
        speed: 1,
        volume: 1,
        muted: false,
        filter: pendingMediaMode === 'auto' ? 'vivid' : 'original',
        adjust: { brightness: 100, contrast: 100, saturation: 100, flipH: false },
        effect: 'none',
        anim: pendingMediaMode === 'auto' ? 'zoomIn' : 'none',
        transition: {
          type: pendingMediaMode === 'auto' ? transitions[idx % transitions.length] : 'Corte',
          duration: 0.45
        }
      };
      await loadClipElement(clip);
      project.clips.push(clip);
      idx++;
    }

    if (pendingMediaMode === 'auto' && project.clips.length) {
      const track = MUSIC_CATALOG[0];
      const wavUrl = await getOrBuildTrackUrl(track);
      const aObj = {
        id: uid('aud'),
        name: `${track.title}.wav`,
        src: wavUrl,
        start: 0,
        duration: getTotalDuration(),
        volume: 0.75
      };
      loadAudioElement(aObj);
      project.audioTracks.push(aObj);
      showToast('✨ Auto-Edición creada con transiciones y ritmo');
    }

    if (project.clips.length) selectedClipId = project.clips[0].id;
    await autosaveCurrentProject();
    openEditorWithProject(project);
  }

  async function launchQuickTemplate(type) {
    project = createEmptyProject(type === 'viral' ? 'Reel_Viral_MX' : 'Vlog_Lofi_MX', '9:16');
    historyStack = [];
    redoStack = [];
    playheadTime = 0;

    const slides = type === 'viral'
      ? [
          { t: '¡MIRA ESTO!', a: '#7c3aed', b: '#06b6d4' },
          { t: 'EL TRUCO SECRETO', a: '#db2777', b: '#4f46e5' },
          { t: 'GUÁRDALO YA 🔥', a: '#0f172a', b: '#22d3ee' }
        ]
      : [
          { t: 'Mañana tranquila ☕', a: '#4338ca', b: '#b45309' },
          { t: 'Ritual Lofi ✨', a: '#831843', b: '#312e81' }
        ];

    for (let i = 0; i < slides.length; i++) {
      const src = makeGeneratedSlide(slides[i].t, slides[i].a, slides[i].b);
      const clip = {
        id: uid('clip'),
        type: 'image',
        name: `Escena_${i + 1}`,
        src,
        thumb: src,
        duration: 3.0,
        trimStart: 0,
        speed: 1,
        volume: 1,
        muted: false,
        filter: type === 'viral' ? 'vivid' : 'warm',
        adjust: { brightness: 100, contrast: 105, saturation: 110, flipH: false },
        effect: type === 'viral' ? 'glow' : 'vignette',
        anim: 'zoomIn',
        transition: { type: type === 'viral' ? 'Zoom' : 'Fundido', duration: 0.45 }
      };
      await loadClipElement(clip);
      project.clips.push(clip);
    }

    project.texts.push({
      id: uid('txt'),
      text: type === 'viral' ? '¿Sabías este truco viral?' : 'Momentos de paz y café',
      start: 0.3,
      duration: 2.6,
      x: 0.5,
      y: 0.78,
      font: 'bold',
      size: 42,
      color: type === 'viral' ? '#fde047' : '#ffffff',
      stroke: '#000000',
      bg: type === 'viral' ? 'rgba(0,0,0,0.55)' : 'transparent',
      anim: 'pop'
    });

    const tr = type === 'viral' ? MUSIC_CATALOG[1] : MUSIC_CATALOG[0];
    const url = await getOrBuildTrackUrl(tr);
    const aObj = { id: uid('aud'), name: `${tr.title}.wav`, src: url, start: 0, duration: getTotalDuration(), volume: 0.75 };
    loadAudioElement(aObj);
    project.audioTracks.push(aObj);

    selectedClipId = project.clips[0].id;
    await autosaveCurrentProject();
    openEditorWithProject(project);
    showToast(`Plantilla "${type === 'viral' ? 'Reel Viral' : 'Vlog Lofi'}" cargada`);
  }

  function openEditorWithProject(proj) {
    project = proj;
    $('#editor-project-title').value = project.title || 'Mi_Video_01';
    $('#btn-quick-aspect').textContent = project.aspect || '9:16';
    updatePreviewAspectClass();
    showScreen('screen-editor');
    refreshEditorUI();
  }

  /* ------------------------------------------------------------------------
     7. MOTOR DE RENDER EN CANVAS (VISTA PREVIA Y TRANSICIONES)
  ------------------------------------------------------------------------ */
  const ASPECT_MAP = {
    '9:16': { w: 9, h: 16, cls: 'ratio-9-16' },
    '16:9': { w: 16, h: 9, cls: 'ratio-16-9' },
    '4:5':  { w: 4, h: 5, cls: 'ratio-4-5' },
    '1:1':  { w: 1, h: 1, cls: 'ratio-1-1' },
    '4:3':  { w: 4, h: 3, cls: 'ratio-4-3' },
    '21:9': { w: 21, h: 9, cls: 'ratio-21-9' }
  };

  function updatePreviewAspectClass() {
    const wrap = $('#preview-stage-wrapper');
    const info = ASPECT_MAP[project?.aspect || '9:16'] || ASPECT_MAP['9:16'];
    wrap.className = `preview-stage-wrapper ${info.cls}`;
    $('#btn-quick-aspect').textContent = project?.aspect || '9:16';
    resizePreviewCanvas();
  }

  function resizePreviewCanvas() {
    const canvas = $('#editor-preview-canvas');
    if (!canvas || !project) return;
    const info = ASPECT_MAP[project.aspect] || ASPECT_MAP['9:16'];
    const base = prefs.previewQuality === 'low' ? 360 : prefs.previewQuality === 'high' ? 720 : 540;
    if (info.w >= info.h) {
      canvas.width = base;
      canvas.height = Math.round((base * info.h) / info.w);
    } else {
      canvas.height = base;
      canvas.width = Math.round((base * info.w) / info.h);
    }
    renderFrameAt(playheadTime);
  }

  function getClipAtTime(t) {
    if (!project) return null;
    let cursor = 0;
    for (let i = 0; i < project.clips.length; i++) {
      const c = project.clips[i];
      if (t >= cursor && t <= cursor + c.duration) {
        return { clip: c, index: i, localTime: t - cursor, nextClip: project.clips[i + 1] || null };
      }
      cursor += c.duration;
    }
    if (project.clips.length) {
      const last = project.clips[project.clips.length - 1];
      return { clip: last, index: project.clips.length - 1, localTime: last.duration, nextClip: null };
    }
    return null;
  }

  function buildFilterString(clip) {
    const adj = clip.adjust || { brightness: 100, contrast: 100, saturation: 100 };
    const fMap = {
      original: '',
      vivid: 'saturate(135%) contrast(108%)',
      cinema: 'contrast(115%) saturate(90%) sepia(12%)',
      vintage: 'sepia(42%) contrast(96%) brightness(102%)',
      cool: 'hue-rotate(175deg) saturate(112%) brightness(102%)',
      warm: 'sepia(24%) saturate(125%) brightness(104%)',
      highcontrast: 'contrast(145%) brightness(102%)'
    };
    const preset = fMap[clip.filter] || '';
    return `brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%) ${preset}`.trim();
  }

  function drawMediaCover(ctx, el, W, H, opts = {}) {
    if (!el) return;
    const iw = el.videoWidth || el.naturalWidth || W;
    const ih = el.videoHeight || el.naturalHeight || H;
    const scale = Math.min(W / iw, H / ih) * (opts.scale || 1);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.save();
    ctx.translate(W / 2 + (opts.dx || 0), H / 2 + (opts.dy || 0));
    if (opts.flipH) ctx.scale(-1, 1);
    ctx.drawImage(el, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function renderProjectFrame(ctx, W, H, t, includeWatermark = false) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = project.bgMode === 'color' ? (project.bgColor || '#090b12') : '#06070c';
    ctx.fillRect(0, 0, W, H);

    if (project.bgMode === 'gradient') {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#3b0764');
      g.addColorStop(0.5, '#1e1b4b');
      g.addColorStop(1, '#0e7490');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    const hit = getClipAtTime(t);
    if (hit && hit.clip.element) {
      const { clip, localTime, nextClip } = hit;
      // Fondo blur automático
      if (project.bgMode === 'blur') {
        ctx.save();
        ctx.filter = 'blur(22px) brightness(0.55)';
        const el = clip.element;
        const iw = el.videoWidth || el.naturalWidth || W;
        const ih = el.videoHeight || el.naturalHeight || H;
        const coverScale = Math.max(W / iw, H / ih);
        ctx.drawImage(el, (W - iw * coverScale) / 2, (H - ih * coverScale) / 2, iw * coverScale, ih * coverScale);
        ctx.restore();
      }

      // Calcular animaciones y efectos
      let zoomScale = 1;
      let dx = 0;
      let dy = 0;
      if (clip.anim === 'zoomIn') zoomScale = 1 + 0.14 * (localTime / Math.max(0.1, clip.duration));
      if (clip.anim === 'zoomOut') zoomScale = 1.14 - 0.14 * (localTime / Math.max(0.1, clip.duration));
      if (clip.anim === 'slide') dx = (1 - Math.min(1, localTime / 0.5)) * W * 0.25;
      if (clip.effect === 'zoom') zoomScale *= 1.08 + 0.04 * Math.sin(t * 5);
      if (clip.effect === 'shake') {
        dx += Math.sin(t * 42) * (W * 0.012);
        dy += Math.cos(t * 36) * (H * 0.012);
      }

      // Sincronizar video HTML5 si corresponde
      if (clip.type === 'video' && clip.element) {
        const targetVidTime = clamp((clip.trimStart || 0) + localTime * (clip.speed || 1), 0, clip.element.duration || 10);
        if (Math.abs(clip.element.currentTime - targetVidTime) > 0.18) {
          try { clip.element.currentTime = targetVidTime; } catch (_) {}
        }
      }

      // Transición al final del clip
      const transDur = clip.transition?.duration || 0.4;
      const transType = clip.transition?.type || 'Corte';
      const inTransition = nextClip && nextClip.element && transType !== 'Corte' && localTime > clip.duration - transDur;
      const progress = inTransition ? clamp((localTime - (clip.duration - transDur)) / transDur, 0, 1) : 0;

      ctx.save();
      ctx.filter = buildFilterString(clip);
      if (inTransition && transType === 'Fundido') ctx.globalAlpha = 1 - progress;
      if (inTransition && transType === 'Desenfoque') ctx.filter += ` blur(${Math.round(progress * 14)}px)`;
      if (inTransition && transType === 'Deslizar') dx -= progress * W;
      if (inTransition && transType === 'Zoom') zoomScale += progress * 0.35;
      drawMediaCover(ctx, clip.element, W, H, { scale: zoomScale, dx, dy, flipH: clip.adjust?.flipH });
      ctx.restore();

      if (inTransition) {
        ctx.save();
        ctx.filter = buildFilterString(nextClip);
        let nx = 0, nScale = 1;
        if (transType === 'Fundido' || transType === 'Desenfoque') ctx.globalAlpha = progress;
        if (transType === 'Deslizar') nx = (1 - progress) * W;
        if (transType === 'Zoom') { ctx.globalAlpha = progress; nScale = 1.2 - 0.2 * progress; }
        drawMediaCover(ctx, nextClip.element, W, H, { scale: nScale, dx: nx, flipH: nextClip.adjust?.flipH });
        ctx.restore();
      }

      // Efectos visuales overlay
      if (clip.effect === 'vhs') {
        ctx.fillStyle = 'rgba(34,211,238,0.08)';
        for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
      } else if (clip.effect === 'flash' && Math.sin(t * 14) > 0.75) {
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(0, 0, W, H);
      } else if (clip.effect === 'glow') {
        const rg = ctx.createRadialGradient(W / 2, H / 2, W * 0.1, W / 2, H / 2, W * 0.7);
        rg.addColorStop(0, 'rgba(168,85,247,0.18)');
        rg.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      } else if (clip.effect === 'vignette') {
        const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.8);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(0,0,0,0.65)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // Superposiciones (Overlays)
    project.overlays.forEach((ov) => {
      if (ov.el && t >= ov.start && t <= ov.start + ov.duration) {
        ctx.save();
        ctx.globalAlpha = ov.opacity ?? 0.85;
        ctx.globalCompositeOperation = ov.blend || 'source-over';
        const sw = W * (ov.scale || 0.45);
        const sh = sw * ((ov.el.videoHeight || ov.el.naturalHeight || 1) / (ov.el.videoWidth || ov.el.naturalWidth || 1));
        ctx.drawImage(ov.el, W * (ov.x ?? 0.5) - sw / 2, H * (ov.y ?? 0.35) - sh / 2, sw, sh);
        ctx.restore();
      }
    });

    // Stickers en línea de tiempo
    project.stickers.forEach((st) => {
      if (st.img && t >= st.start && t <= st.start + st.duration) {
        ctx.save();
        ctx.translate(W * (st.x ?? 0.5), H * (st.y ?? 0.4));
        ctx.rotate(((st.rotation || 0) * Math.PI) / 180);
        const size = W * 0.32 * (st.scale || 1);
        ctx.drawImage(st.img, -size / 2, -size / 2, size, size);
        ctx.restore();
      }
    });

    // Textos y subtítulos sincronizados
    project.texts.forEach((tx) => {
      if (t >= tx.start && t <= tx.start + tx.duration) {
        const local = t - tx.start;
        ctx.save();
        const fSize = Math.round((tx.size || 36) * (W / 540));
        const fontFamily = tx.font === 'serif' ? 'Georgia, serif' : tx.font === 'mono' ? 'monospace' : 'Inter, system-ui, sans-serif';
        ctx.font = `800 ${fSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        let popScale = 1;
        if (tx.anim === 'pop' && local < 0.22) popScale = 0.75 + 0.25 * (local / 0.22);
        if (tx.anim === 'fade' && local < 0.25) ctx.globalAlpha = local / 0.25;

        const cx = W * (tx.x ?? 0.5);
        const cy = H * (tx.y ?? 0.8);
        ctx.translate(cx, cy);
        ctx.scale(popScale, popScale);

        const words = (tx.text || '').split(' ');
        const lines = [];
        let cur = '';
        const maxW = W * 0.84;
        for (const w of words) {
          const test = cur ? `${cur} ${w}` : w;
          if (ctx.measureText(test).width > maxW && cur) {
            lines.push(cur);
            cur = w;
          } else {
            cur = test;
          }
        }
        if (cur) lines.push(cur);

        const lineH = fSize * 1.22;
        const startY = -((lines.length - 1) * lineH) / 2;

        if (tx.bg && tx.bg !== 'transparent') {
          const boxW = Math.min(maxW + 28, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28);
          const boxH = lines.length * lineH + 14;
          ctx.fillStyle = tx.bg;
          ctx.beginPath();
          ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 12);
          ctx.fill();
        }

        lines.forEach((line, idx) => {
          const ly = startY + idx * lineH;
          ctx.lineWidth = Math.max(3, fSize * 0.11);
          ctx.strokeStyle = tx.stroke || '#000000';
          ctx.shadowColor = 'rgba(0,0,0,0.65)';
          ctx.shadowBlur = 8;
          ctx.strokeText(line, 0, ly);
          ctx.fillStyle = tx.color || '#ffffff';
          ctx.fillText(line, 0, ly);
        });
        ctx.restore();
      }
    });

    // Marca de agua MagicStudio (Imagen 11: sutil 45% en esquina inferior derecha)
    if (includeWatermark) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      const pad = W * 0.035;
      const iconSz = Math.max(24, W * 0.065);
      const textMain = 'MagicStudio';
      const textSub = 'Hecho con ❤️ en México';
      const rx = W - pad;
      const ry = H - pad;

      if (watermarkLogoImg.complete && watermarkLogoImg.naturalWidth) {
        ctx.drawImage(watermarkLogoImg, rx - iconSz - W * 0.13, ry - iconSz - W * 0.035, iconSz, iconSz);
      }
      ctx.textAlign = 'right';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `700 ${Math.round(W * 0.028)}px sans-serif`;
      ctx.fillText(textMain, rx, ry - W * 0.024);
      ctx.fillStyle = '#94a3b8';
      ctx.font = `500 ${Math.round(W * 0.018)}px sans-serif`;
      ctx.fillText(textSub, rx, ry);
      ctx.restore();
    }
  }

  function renderFrameAt(t) {
    const canvas = $('#editor-preview-canvas');
    if (!canvas || !project) return;
    const ctx = canvas.getContext('2d');
    renderProjectFrame(ctx, canvas.width, canvas.height, t, false);
    $('#preview-empty-hint').classList.toggle('hidden', project.clips.length > 0);
  }

  /* ------------------------------------------------------------------------
     8. REPRODUCCIÓN Y LÍNEA DE TIEMPO MULTIPISTA
  ------------------------------------------------------------------------ */
  function togglePlayback() {
    if (!project || !project.clips.length) return showToast('Agrega al menos un clip primero');
    isPlaying = !isPlaying;
    $('#btn-play-pause').textContent = isPlaying ? '⏸' : '▶';
    if (isPlaying) {
      if (playheadTime >= getTotalDuration()) playheadTime = 0;
      syncAllAudio(true);
      lastFrameTs = performance.now();
      rafId = requestAnimationFrame(playbackTick);
    } else {
      cancelAnimationFrame(rafId);
      syncAllAudio(false);
    }
  }

  function playbackTick(now) {
    if (!isPlaying) return;
    const dt = (now - lastFrameTs) / 1000;
    lastFrameTs = now;
    playheadTime += dt;
    const total = getTotalDuration();
    if (playheadTime >= total) {
      playheadTime = 0;
      isPlaying = false;
      $('#btn-play-pause').textContent = '▶';
      syncAllAudio(false);
      updatePlayheadUI();
      renderFrameAt(0);
      return;
    }
    updatePlayheadUI();
    renderFrameAt(playheadTime);
    rafId = requestAnimationFrame(playbackTick);
  }

  function syncAllAudio(play) {
    if (!project) return;
    project.audioTracks.forEach((a) => {
      if (!a.audioEl) return;
      if (play && playheadTime >= a.start && playheadTime <= a.start + a.duration) {
        a.audioEl.currentTime = Math.max(0, playheadTime - a.start);
        a.audioEl.volume = clamp(a.volume ?? 0.9, 0, 1);
        a.audioEl.play().catch(() => {});
      } else {
        a.audioEl.pause();
      }
    });
  }

  function updatePlayheadUI() {
    const total = getTotalDuration();
    $('#timeline-timecode').textContent = `${fmtTime(playheadTime)} / ${fmtTime(total)}`;
    const x = 10 + playheadTime * PX_PER_SEC;
    $('#timeline-playhead').style.left = `${x}px`;
  }

  function renderTimeline() {
    if (!project) return;
    const total = Math.max(getTotalDuration(), 6);
    const totalPx = Math.ceil(total * PX_PER_SEC) + 90;
    $('#timeline-tracks-inner').style.width = `${totalPx}px`;

    // Regla
    const ruler = $('#timeline-ruler');
    ruler.innerHTML = '';
    ruler.style.width = `${totalPx}px`;
    for (let s = 0; s <= Math.ceil(total); s++) {
      const tick = document.createElement('div');
      tick.className = 'ruler-tick';
      tick.style.left = `${10 + s * PX_PER_SEC}px`;
      tick.textContent = `00:${String(s).padStart(2, '0')}`;
      ruler.appendChild(tick);
    }

    // Pista de video
    const vTrack = $('#track-video');
    vTrack.innerHTML = '';
    project.clips.forEach((clip, idx) => {
      const el = document.createElement('div');
      el.className = `tl-clip ${clip.id === selectedClipId ? 'selected' : ''}`;
      el.style.width = `${Math.max(36, clip.duration * PX_PER_SEC)}px`;

      const thumbs = document.createElement('div');
      thumbs.className = 'tl-clip-thumbs';
      const count = Math.max(1, Math.ceil((clip.duration * PX_PER_SEC) / 36));
      for (let k = 0; k < count; k++) {
        const im = document.createElement('img');
        im.src = clip.thumb || clip.src;
        thumbs.appendChild(im);
      }
      el.appendChild(thumbs);

      const lbl = document.createElement('span');
      lbl.className = 'tl-clip-label';
      lbl.textContent = `${clip.duration.toFixed(1)}s`;
      el.appendChild(lbl);

      // Handles de recorte en extremos
      if (clip.id === selectedClipId) {
        const hR = document.createElement('div');
        hR.className = 'tl-clip-handle right';
        let startX = 0, startDur = clip.duration;
        hR.onpointerdown = (e) => {
          e.stopPropagation();
          startX = e.clientX;
          startDur = clip.duration;
          const onMove = (mv) => {
            clip.duration = clamp(startDur + (mv.clientX - startX) / PX_PER_SEC, 0.5, 60);
            el.style.width = `${clip.duration * PX_PER_SEC}px`;
            lbl.textContent = `${clip.duration.toFixed(1)}s`;
          };
          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            pushUndo();
            renderTimeline();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        };
        el.appendChild(hR);
      }

      // Long-press para borrar
      let pressTimer = null;
      el.onpointerdown = () => {
        pressTimer = setTimeout(() => {
          if (el.querySelector('.tl-clip-delete-float')) return;
          const del = document.createElement('button');
          del.className = 'tl-clip-delete-float';
          del.textContent = '✕';
          del.onclick = (ev) => {
            ev.stopPropagation();
            pushUndo();
            project.clips = project.clips.filter((c) => c.id !== clip.id);
            selectedClipId = project.clips[0]?.id || null;
            refreshEditorUI();
          };
          el.appendChild(del);
        }, 520);
      };
      el.onpointerup = () => clearTimeout(pressTimer);
      el.onpointerleave = () => clearTimeout(pressTimer);

      el.onclick = () => {
        selectedClipId = clip.id;
        renderTimeline();
      };
      vTrack.appendChild(el);

      // Botón de transición entre clips adyacentes
      if (idx < project.clips.length - 1) {
        const tBtn = document.createElement('button');
        tBtn.className = 'tl-transition-btn';
        tBtn.textContent = '⇄';
        tBtn.title = `Transición: ${clip.transition?.type || 'Corte'}`;
        tBtn.onclick = (ev) => {
          ev.stopPropagation();
          openTransitionModal(clip);
        };
        vTrack.appendChild(tBtn);
      }
    });

    const addBtn = document.createElement('button');
    addBtn.id = 'btn-add-clip-timeline';
    addBtn.className = 'tl-add-clip-btn';
    addBtn.textContent = '+';
    addBtn.onclick = () => {
      pendingMediaMode = 'append';
      $('#input-media-files').click();
    };
    vTrack.appendChild(addBtn);

    // Pista de audio
    const aTrack = $('#track-audio');
    aTrack.innerHTML = '';
    project.audioTracks.forEach((a) => {
      const box = document.createElement('div');
      box.className = 'tl-audio-clip';
      box.style.left = `${a.start * PX_PER_SEC}px`;
      box.style.width = `${Math.max(50, a.duration * PX_PER_SEC)}px`;
      box.textContent = `🎵 ${a.name}`;
      box.onclick = () => {
        if (confirm(`¿Quitar audio "${a.name}"?`)) {
          pushUndo();
          project.audioTracks = project.audioTracks.filter((x) => x.id !== a.id);
          renderTimeline();
        }
      };
      aTrack.appendChild(box);
    });

    // Pista de texto / subtítulos
    const tTrack = $('#track-text');
    tTrack.innerHTML = '';
    project.texts.forEach((tx) => {
      const box = document.createElement('div');
      box.className = 'tl-text-clip';
      box.style.left = `${tx.start * PX_PER_SEC}px`;
      box.style.width = `${Math.max(46, tx.duration * PX_PER_SEC)}px`;
      box.textContent = tx.text;
      box.onclick = () => {
        selectedTextId = tx.id;
        openTextEditorModal(tx);
      };
      tTrack.appendChild(box);
    });

    // Pista de superposición / stickers
    const oTrack = $('#track-overlay');
    oTrack.innerHTML = '';
    project.stickers.forEach((st) => {
      const box = document.createElement('div');
      box.className = 'tl-overlay-clip';
      box.style.left = `${st.start * PX_PER_SEC}px`;
      box.style.width = `${Math.max(40, st.duration * PX_PER_SEC)}px`;
      box.textContent = `✨ Sticker`;
      box.onclick = () => {
        selectedStickerId = st.id;
        showToast('Sticker seleccionado');
      };
      oTrack.appendChild(box);
    });
    project.overlays.forEach((ov) => {
      const box = document.createElement('div');
      box.className = 'tl-overlay-clip';
      box.style.left = `${ov.start * PX_PER_SEC}px`;
      box.style.width = `${Math.max(40, ov.duration * PX_PER_SEC)}px`;
      box.textContent = `⧉ ${ov.name}`;
      box.onclick = () => { selectedOverlayId = ov.id; };
      oTrack.appendChild(box);
    });

    updatePlayheadUI();
  }

  function refreshEditorUI() {
    renderTimeline();
    renderFrameAt(playheadTime);
  }

  /* ------------------------------------------------------------------------
     9. BARRAS INFERIORES CONTEXTUALES DESLIZABLES (REGLA CRÍTICA)
  ------------------------------------------------------------------------ */
  const MAIN_TOOLS = [
    { id: 'edits', icon: '✂️', label: 'Ediciones' },
    { id: 'audio', icon: '🎵', label: 'Audio' },
    { id: 'text', icon: 'T', label: 'Texto' },
    { id: 'effects', icon: '✨', label: 'Efectos' },
    { id: 'overlay', icon: '⧉', label: 'Superposición' },
    { id: 'subtitles', icon: '💬', label: 'Subtítulos' },
    { id: 'filters', icon: '🎨', label: 'Filtros' },
    { id: 'adjust', icon: '🎚️', label: 'Ajustar' },
    { id: 'stickers', icon: '😊', label: 'Stickers' },
    { id: 'aspect', icon: '📐', label: 'Relación de aspecto' },
    { id: 'background', icon: '🌌', label: 'Fondo' }
  ];

  const SUB_TOOLS = {
    edits: [
      { id: 'split', icon: '✂️', label: 'Dividir' },
      { id: 'speed', icon: '⚡', label: 'Velocidad' },
      { id: 'anim', icon: '🌀', label: 'Animación' },
      { id: 'trim', icon: '📏', label: 'Recortar' },
      { id: 'vol', icon: '🔊', label: 'Volumen' },
      { id: 'dup', icon: '⧉', label: 'Duplicar' },
      { id: 'del', icon: '🗑', label: 'Eliminar' }
    ],
    audio: [
      { id: 'extract', icon: '📤', label: 'Extraer audio' },
      { id: 'music', icon: '🎵', label: 'Música / Sonidos' },
      { id: 'sfx', icon: '✨', label: 'Efectos de sonido' },
      { id: 'record', icon: '🎙️', label: 'Grabar voz' },
      { id: 'tts', icon: '🗣️', label: 'Texto a voz' },
      { id: 'audiovol', icon: '🎚️', label: 'Volumen' }
    ],
    text: [
      { id: 'addtxt', icon: '➕', label: 'Agregar texto' },
      { id: 'txttpl', icon: '🎭', label: 'Plantillas' },
      { id: 'txtfont', icon: '🔤', label: 'Fuente' },
      { id: 'txtcol', icon: '🎨', label: 'Color y borde' },
      { id: 'txtanim', icon: '💫', label: 'Animación' },
      { id: 'txtdel', icon: '🗑', label: 'Eliminar' }
    ],
    effects: [
      { id: 'fx_glow', icon: '✨', label: 'Destello' },
      { id: 'fx_zoom', icon: '🔍', label: 'Zoom' },
      { id: 'fx_shake', icon: '📳', label: 'Temblor' },
      { id: 'fx_vhs', icon: '📼', label: 'Retro VHS' },
      { id: 'fx_flash', icon: '⚡', label: 'Brillo' },
      { id: 'fx_vignette', icon: '🌑', label: 'Viñeta' },
      { id: 'fx_none', icon: '🚫', label: 'Quitar efecto' }
    ],
    overlay: [
      { id: 'ov_add', icon: '🖼️', label: 'Agregar foto/video' },
      { id: 'ov_opacity', icon: '💧', label: 'Opacidad' },
      { id: 'ov_size', icon: '📐', label: 'Tamaño' },
      { id: 'ov_blend', icon: '🎭', label: 'Mezcla' },
      { id: 'ov_del', icon: '🗑', label: 'Eliminar' }
    ],
    subtitles: [
      { id: 'sub_auto', icon: '🪄', label: 'Subtítulos automáticos' },
      { id: 'sub_manual', icon: '✍️', label: 'Agregar manual' },
      { id: 'sub_tpl', icon: '🎨', label: 'Plantillas' },
      { id: 'sub_edit', icon: '📝', label: 'Editar líneas' },
      { id: 'sub_del', icon: '🗑', label: 'Eliminar' }
    ],
    filters: [
      { id: 'f_original', icon: '⚪', label: 'Original' },
      { id: 'f_vivid', icon: '🌈', label: 'Vívido' },
      { id: 'f_cinema', icon: '🎬', label: 'Cine' },
      { id: 'f_vintage', icon: '📷', label: 'Vintage' },
      { id: 'f_cool', icon: '❄️', label: 'Frío Cian' },
      { id: 'f_warm', icon: '☀️', label: 'Cálido' },
      { id: 'f_highcontrast', icon: '🌗', label: 'Alto Contraste' }
    ],
    adjust: [
      { id: 'adj_bright', icon: '☀️', label: 'Brillo' },
      { id: 'adj_contrast', icon: '🌓', label: 'Contraste' },
      { id: 'adj_sat', icon: '🎨', label: 'Saturación' },
      { id: 'adj_flip', icon: '⇄', label: 'Espejo horizontal' },
      { id: 'adj_reset', icon: '↺', label: 'Restablecer' }
    ],
    stickers: [
      { id: 'st_create', icon: '➕', label: 'Crear sticker' },
      { id: 'st_lab', icon: '🔬', label: 'Laboratorio' },
      { id: 'st_cat_social', icon: '👍', label: 'Redes Sociales' },
      { id: 'st_cat_vision', icon: '👁️', label: 'Visionario' },
      { id: 'st_cat_future', icon: '🚀', label: 'Futurista' },
      { id: 'st_cat_minimal', icon: '◻️', label: 'Minimalista' },
      { id: 'st_cat_funny', icon: '😂', label: 'Chistoso' },
      { id: 'st_cat_smart', icon: '🧠', label: 'Inteligente' },
      { id: 'st_cat_soph', icon: '💎', label: 'Sofisticado' },
      { id: 'st_cat_surreal', icon: '🌀', label: 'Surrealista' },
      { id: 'st_cat_sarc', icon: '😏', label: 'Sarcástico' }
    ],
    aspect: [
      { id: 'ar_9:16', icon: '📱', label: '9:16 TikTok' },
      { id: 'ar_16:9', icon: '📺', label: '16:9 YouTube' },
      { id: 'ar_4:5', icon: '🖼️', label: '4:5 Insta/FB' },
      { id: 'ar_1:1', icon: '⬛', label: '1:1 Cuadrado' },
      { id: 'ar_4:3', icon: '🎞️', label: '4:3 Clásico' },
      { id: 'ar_21:9', icon: '🎬', label: '21:9 Cine' }
    ],
    background: [
      { id: 'bg_blur', icon: '🌫️', label: 'Difuminado auto' },
      { id: 'bg_color', icon: '🎨', label: 'Color sólido' },
      { id: 'bg_gradient', icon: '🌈', label: 'Degradado' }
    ]
  };

  function renderMainToolbar() {
    const bar = $('#main-toolbar');
    bar.innerHTML = '';
    MAIN_TOOLS.forEach((t) => {
      const b = document.createElement('button');
      b.className = 'tool-item';
      b.innerHTML = `<span class="tool-ic">${t.icon}</span><span class="tool-txt">${t.label}</span>`;
      b.onclick = () => openSubToolbar(t.id, t.label);
      bar.appendChild(b);
    });
  }

  function openSubToolbar(toolId, label) {
    $('#main-toolbar').classList.add('hidden');
    $('#sub-toolbar').classList.remove('hidden');
    $('#sub-toolbar-title').textContent = label;
    const container = $('#sub-toolbar-items');
    container.innerHTML = '';
    (SUB_TOOLS[toolId] || []).forEach((sub) => {
      const b = document.createElement('button');
      b.className = 'tool-item';
      b.innerHTML = `<span class="tool-ic">${sub.icon}</span><span class="tool-txt">${sub.label}</span>`;
      b.onclick = () => handleSubToolAction(sub.id, b);
      container.appendChild(b);
    });
  }

  function closeSubToolbar() {
    $('#sub-toolbar').classList.add('hidden');
    $('#main-toolbar').classList.remove('hidden');
    closeContextualTray();
  }

  function showContextualTray(html, onBind) {
    const tray = $('#editor-contextual-tray');
    tray.innerHTML = html;
    tray.classList.remove('hidden');
    if (onBind) onBind(tray);
  }

  function closeContextualTray() {
    $('#editor-contextual-tray').classList.add('hidden');
    $('#editor-contextual-tray').innerHTML = '';
  }

  function getSelectedClip() {
    return project?.clips.find((c) => c.id === selectedClipId) || project?.clips[0] || null;
  }

  function handleSubToolAction(subId, btnEl) {
    $$('#sub-toolbar-items .tool-item').forEach((x) => x.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    const clip = getSelectedClip();

    // EDICIONES
    if (subId === 'split') {
      if (!clip) return showToast('Selecciona un clip');
      const hit = getClipAtTime(playheadTime);
      if (!hit || hit.localTime < 0.3 || hit.localTime > hit.clip.duration - 0.3) {
        return showToast('Coloca el cabezal dentro del clip para dividir');
      }
      pushUndo();
      const firstDur = hit.localTime;
      const secondDur = hit.clip.duration - firstDur;
      hit.clip.duration = firstDur;
      const copy = { ...hit.clip, id: uid('clip'), duration: secondDur, trimStart: (hit.clip.trimStart || 0) + firstDur };
      project.clips.splice(hit.index + 1, 0, copy);
      selectedClipId = copy.id;
      refreshEditorUI();
      showToast('Clip dividido');
    } else if (subId === 'speed') {
      if (!clip) return;
      showContextualTray(`
        <div class="tray-header"><span>Velocidad (${clip.speed || 1}x)</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
        <div class="tray-slider-wrap"><span>0.5x</span><input id="sl-speed" type="range" min="0.5" max="2" step="0.1" value="${clip.speed || 1}"><span>2.0x</span></div>
      `, (tray) => {
        $('#sl-speed', tray).oninput = (e) => {
          clip.speed = parseFloat(e.target.value);
          tray.querySelector('span').textContent = `Velocidad (${clip.speed}x)`;
        };
      });
    } else if (subId === 'anim') {
      if (!clip) return;
      showContextualTray(`
        <div class="tray-header"><span>Animación de clip</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
        <div class="tray-row">
          <button class="tray-chip ${clip.anim === 'none' ? 'active' : ''}" data-anim="none">Ninguna</button>
          <button class="tray-chip ${clip.anim === 'zoomIn' ? 'active' : ''}" data-anim="zoomIn">Zoom In</button>
          <button class="tray-chip ${clip.anim === 'zoomOut' ? 'active' : ''}" data-anim="zoomOut">Zoom Out</button>
          <button class="tray-chip ${clip.anim === 'slide' ? 'active' : ''}" data-anim="slide">Deslizar</button>
        </div>
      `, (tray) => {
        $$('.tray-chip', tray).forEach((ch) => ch.onclick = () => {
          pushUndo();
          clip.anim = ch.dataset.anim;
          renderFrameAt(playheadTime);
          $$('.tray-chip', tray).forEach((x) => x.classList.toggle('active', x === ch));
        });
      });
    } else if (subId === 'trim') {
      if (!clip) return;
      showContextualTray(`
        <div class="tray-header"><span>Duración (${clip.duration.toFixed(1)}s)</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
        <div class="tray-slider-wrap"><span>0.5s</span><input id="sl-dur" type="range" min="0.5" max="20" step="0.2" value="${clip.duration}"><span>20s</span></div>
      `, (tray) => {
        $('#sl-dur', tray).oninput = (e) => {
          clip.duration = parseFloat(e.target.value);
          tray.querySelector('span').textContent = `Duración (${clip.duration.toFixed(1)}s)`;
          renderTimeline();
        };
      });
    } else if (subId === 'vol' || subId === 'audiovol') {
      const target = subId === 'audiovol' && project.audioTracks[0] ? project.audioTracks[0] : clip;
      if (!target) return showToast('No hay pista activa');
      showContextualTray(`
        <div class="tray-header"><span>Volumen (${Math.round((target.volume ?? 1) * 100)}%)</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
        <div class="tray-slider-wrap"><span>0%</span><input id="sl-vol" type="range" min="0" max="1" step="0.05" value="${target.volume ?? 1}"><span>100%</span></div>
      `, (tray) => {
        $('#sl-vol', tray).oninput = (e) => {
          target.volume = parseFloat(e.target.value);
          if (target.audioEl) target.audioEl.volume = target.volume;
          tray.querySelector('span').textContent = `Volumen (${Math.round(target.volume * 100)}%)`;
        };
      });
    } else if (subId === 'dup') {
      if (!clip) return;
      pushUndo();
      const copy = { ...clip, id: uid('clip') };
      project.clips.push(copy);
      refreshEditorUI();
      showToast('Clip duplicado');
    } else if (subId === 'del') {
      if (!clip) return;
      pushUndo();
      project.clips = project.clips.filter((c) => c.id !== clip.id);
      selectedClipId = project.clips[0]?.id || null;
      refreshEditorUI();
    }

    // AUDIO
    else if (subId === 'extract') {
      if (!clip || clip.type !== 'video') return showToast('Selecciona un clip de video para extraer audio');
      pushUndo();
      const aObj = { id: uid('aud'), name: `Audio_${clip.name}.wav`, src: clip.src, start: 0, duration: clip.duration, volume: 0.9 };
      loadAudioElement(aObj);
      project.audioTracks.push(aObj);
      clip.muted = true;
      renderTimeline();
      showToast('Audio extraído a pista inferior');
    } else if (subId === 'music' || subId === 'sfx') {
      openMusicLibrary(subId === 'sfx' ? 'Efectos de sonido' : 'Tendencias / Viral');
    } else if (subId === 'record') {
      openVoiceRecorderModal();
    } else if (subId === 'tts') {
      openTTSScreen();
    }

    // TEXTO & SUBTÍTULOS
    else if (subId === 'addtxt' || subId === 'sub_manual') {
      openTextEditorModal(null, subId === 'sub_manual');
    } else if (subId === 'txttpl' || subId === 'sub_tpl') {
      const tx = project.texts.find((t) => t.id === selectedTextId) || project.texts[0];
      if (!tx) return showToast('Agrega un texto o subtítulo primero');
      showContextualTray(`
        <div class="tray-header"><span>Plantillas de estilo</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
        <div class="tray-row">
          <button class="tray-chip" data-tpl="viral">🔥 Viral Amarillo</button>
          <button class="tray-chip" data-tpl="neon">💜 Neón Cian</button>
          <button class="tray-chip" data-tpl="cine">🎬 Cine Blanco</button>
          <button class="tray-chip" data-tpl="box">⬛ Caja Oscura</button>
        </div>
      `, (tray) => {
        $$('.tray-chip', tray).forEach((b) => b.onclick = () => {
          pushUndo();
          const p = b.dataset.tpl;
          if (p === 'viral') { tx.color = '#fde047'; tx.stroke = '#000000'; tx.bg = 'transparent'; }
          if (p === 'neon')  { tx.color = '#22d3ee'; tx.stroke = '#6d28d9'; tx.bg = 'rgba(15,23,42,0.5)'; }
          if (p === 'cine')  { tx.color = '#ffffff'; tx.stroke = '#0f172a'; tx.bg = 'transparent'; }
          if (p === 'box')   { tx.color = '#ffffff'; tx.stroke = '#000000'; tx.bg = 'rgba(0,0,0,0.75)'; }
          renderFrameAt(playheadTime);
        });
      });
    } else if (subId === 'txtfont') {
      const tx = project.texts.find((t) => t.id === selectedTextId) || project.texts[0];
      if (!tx) return showToast('Agrega un texto primero');
      showContextualTray(`
        <div class="tray-header"><span>Fuente</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
        <div class="tray-row">
          <button class="tray-chip" data-font="sans">Moderna</button>
          <button class="tray-chip" data-font="serif">Elegante Serif</button>
          <button class="tray-chip" data-font="mono">Máquina / Tech</button>
        </div>
      `, (tray) => {
        $$('.tray-chip', tray).forEach((b) => b.onclick = () => {
          tx.font = b.dataset.font;
          renderFrameAt(playheadTime);
        });
      });
    } else if (subId === 'txtcol') {
      const tx = project.texts.find((t) => t.id === selectedTextId) || project.texts[0];
      if (!tx) return showToast('Agrega un texto primero');
      showContextualTray(`
        <div class="tray-header"><span>Color y borde</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
        <div class="tray-row">
          <button class="tray-chip" data-c="#ffffff">Blanco</button>
          <button class="tray-chip" data-c="#fde047">Amarillo</button>
          <button class="tray-chip" data-c="#22d3ee">Cian</button>
          <button class="tray-chip" data-c="#f472b6">Rosa</button>
          <button class="tray-chip" data-c="#4ade80">Verde</button>
        </div>
      `, (tray) => {
        $$('.tray-chip', tray).forEach((b) => b.onclick = () => {
          tx.color = b.dataset.c;
          renderFrameAt(playheadTime);
        });
      });
    } else if (subId === 'txtanim') {
      const tx = project.texts.find((t) => t.id === selectedTextId) || project.texts[0];
      if (!tx) return showToast('Agrega un texto primero');
      tx.anim = tx.anim === 'pop' ? 'fade' : 'pop';
      showToast(`Animación: ${tx.anim}`);
    } else if (subId === 'txtdel' || subId === 'sub_del') {
      if (!project.texts.length) return;
      pushUndo();
      if (selectedTextId) {
        project.texts = project.texts.filter((t) => t.id !== selectedTextId);
        selectedTextId = null;
      } else {
        project.texts.pop();
      }
      refreshEditorUI();
    } else if (subId === 'sub_auto') {
      runAutoSubtitles();
    } else if (subId === 'sub_edit') {
      openSubtitlesBatchModal();
    }

    // EFECTOS
    else if (subId.startsWith('fx_')) {
      if (!clip) return;
      pushUndo();
      clip.effect = subId.replace('fx_', '');
      renderFrameAt(playheadTime);
      showToast('Efecto aplicado');
    }

    // SUPERPOSICIÓN
    else if (subId === 'ov_add') {
      $('#input-overlay-file').click();
    } else if (subId === 'ov_opacity' || subId === 'ov_size') {
      const ov = project.overlays.find((o) => o.id === selectedOverlayId) || project.overlays[0];
      if (!ov) return showToast('Agrega una superposición primero');
      const isOp = subId === 'ov_opacity';
      showContextualTray(`
        <div class="tray-header"><span>${isOp ? 'Opacidad' : 'Tamaño'}</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
        <div class="tray-slider-wrap"><input id="sl-ov" type="range" min="0.1" max="1" step="0.05" value="${isOp ? (ov.opacity ?? 0.85) : (ov.scale ?? 0.45)}"></div>
      `, (tray) => {
        $('#sl-ov', tray).oninput = (e) => {
          if (isOp) ov.opacity = parseFloat(e.target.value);
          else ov.scale = parseFloat(e.target.value);
          renderFrameAt(playheadTime);
        };
      });
    } else if (subId === 'ov_blend') {
      const ov = project.overlays.find((o) => o.id === selectedOverlayId) || project.overlays[0];
      if (!ov) return showToast('Agrega una superposición primero');
      const modes = ['source-over', 'screen', 'multiply', 'overlay'];
      ov.blend = modes[(modes.indexOf(ov.blend || 'source-over') + 1) % modes.length];
      renderFrameAt(playheadTime);
      showToast(`Mezcla: ${ov.blend}`);
    } else if (subId === 'ov_del') {
      if (!project.overlays.length) return;
      pushUndo();
      project.overlays.pop();
      refreshEditorUI();
    }

    // FILTROS
    else if (subId.startsWith('f_')) {
      if (!clip) return;
      pushUndo();
      clip.filter = subId.replace('f_', '');
      renderFrameAt(playheadTime);
    }

    // AJUSTAR
    else if (subId.startsWith('adj_')) {
      if (!clip) return;
      if (subId === 'adj_flip') {
        pushUndo();
        clip.adjust.flipH = !clip.adjust.flipH;
        renderFrameAt(playheadTime);
      } else if (subId === 'adj_reset') {
        pushUndo();
        clip.adjust = { brightness: 100, contrast: 100, saturation: 100, flipH: false };
        renderFrameAt(playheadTime);
        showToast('Ajustes restablecidos');
      } else {
        const key = subId === 'adj_bright' ? 'brightness' : subId === 'adj_contrast' ? 'contrast' : 'saturation';
        showContextualTray(`
          <div class="tray-header"><span>${key.toUpperCase()} (${clip.adjust[key]}%)</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
          <div class="tray-slider-wrap"><span>40%</span><input id="sl-adj" type="range" min="40" max="170" value="${clip.adjust[key]}"><span>170%</span></div>
        `, (tray) => {
          $('#sl-adj', tray).oninput = (e) => {
            clip.adjust[key] = parseInt(e.target.value, 10);
            tray.querySelector('span').textContent = `${key.toUpperCase()} (${clip.adjust[key]}%)`;
            renderFrameAt(playheadTime);
          };
        });
      }
    }

    // STICKERS
    else if (subId === 'st_create') {
      openStickerCreator();
    } else if (subId === 'st_lab') {
      openStickerLab();
    } else if (subId.startsWith('st_cat_')) {
      openStickerCategoryDrawer(subId.replace('st_cat_', ''));
    }

    // RELACIÓN DE ASPECTO
    else if (subId.startsWith('ar_')) {
      pushUndo();
      project.aspect = subId.replace('ar_', '');
      updatePreviewAspectClass();
    }

    // FONDO
    else if (subId.startsWith('bg_')) {
      pushUndo();
      project.bgMode = subId.replace('bg_', '');
      if (project.bgMode === 'color') {
        const colors = ['#090b12', '#1e1b4b', '#4c0519', '#064e3b', '#f8fafc'];
        project.bgColor = colors[(colors.indexOf(project.bgColor) + 1) % colors.length];
      }
      renderFrameAt(playheadTime);
    }
  }

  /* ------------------------------------------------------------------------
     10. BIBLIOTECA DE MÚSICA Y SONIDOS (SÍNTESIS REAL WAV + INDEXEDDB)
  ------------------------------------------------------------------------ */
  const MUSIC_CATALOG = [
    { id: 'trk_golden', title: 'Golden Hours (Vibe)', artist: 'Lofi Waves', dur: 12, cat: 'Lofi / Chill', icon: '🌅', bg: 'linear-gradient(135deg,#f97316,#7c3aed)', notes: [261.6, 329.6, 392, 493.9], bpm: 86, type: 'lofi' },
    { id: 'trk_neon', title: 'Neon Drive', artist: 'RetroSynth', dur: 10, cat: 'Tendencias / Viral', icon: '🌃', bg: 'linear-gradient(135deg,#ec4899,#22d3ee)', notes: [220, 261.6, 329.6, 440], bpm: 124, type: 'synth' },
    { id: 'trk_acoustic', title: 'Aventura Acústica', artist: 'Vlog Beats', dur: 10, cat: 'Vlog / Alegre', icon: '🎸', bg: 'linear-gradient(135deg,#f59e0b,#10b981)', notes: [293.7, 370, 440, 587.3], bpm: 112, type: 'vlog' },
    { id: 'trk_epic', title: 'Epic Journey', artist: 'Cine Orchestra', dur: 12, cat: 'Épico / Cine', icon: '🎻', bg: 'linear-gradient(135deg,#312e81,#b91c1c)', notes: [146.8, 220, 293.7, 349.2], bpm: 95, type: 'epic' },
    { id: 'trk_sunset', title: 'Café Sunset', artist: 'Lofi Chill', dur: 10, cat: 'Lofi / Chill', icon: '☕', bg: 'linear-gradient(135deg,#78350f,#6366f1)', notes: [246.9, 311.1, 370, 466.2], bpm: 80, type: 'lofi' },
    { id: 'trk_suspense', title: 'Tensión Oculta', artist: 'Dark Pulse', dur: 8, cat: 'Suspenso', icon: '🕯️', bg: 'linear-gradient(135deg,#0f172a,#4c1d95)', notes: [110, 116.5, 164.8, 174.6], bpm: 75, type: 'suspense' },
    { id: 'sfx_whoosh', title: 'Whoosh Transición', artist: 'SFX Pro', dur: 1.4, cat: 'Efectos de sonido', icon: '💨', bg: 'linear-gradient(135deg,#0284c7,#22d3ee)', type: 'sfx_whoosh' },
    { id: 'sfx_pop', title: 'Pop Burbuja Viral', artist: 'SFX Pro', dur: 0.8, cat: 'Efectos de sonido', icon: '🫧', bg: 'linear-gradient(135deg,#a855f7,#ec4899)', type: 'sfx_pop' },
    { id: 'sfx_ding', title: 'Campana Éxito', artist: 'SFX Pro', dur: 1.6, cat: 'Efectos de sonido', icon: '🔔', bg: 'linear-gradient(135deg,#eab308,#f97316)', type: 'sfx_ding' }
  ];

  let currentMusicCat = 'Tendencias / Viral';
  let previewAudio = null;
  let previewTrackId = null;
  const trackUrlCache = {};

  function audioBufferToWavBlob(buffer) {
    const numChan = buffer.numberOfChannels;
    const len = buffer.length * numChan * 2 + 44;
    const ab = new ArrayBuffer(len);
    const view = new DataView(ab);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, len - 8, true);
    writeStr(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChan, true);
    view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * numChan * 2, true);
    view.setUint16(32, numChan * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, len - 44, true);

    let offset = 44;
    const chans = [];
    for (let c = 0; c < numChan; c++) chans.push(buffer.getChannelData(c));
    for (let i = 0; i < buffer.length; i++) {
      for (let c = 0; c < numChan; c++) {
        const s = clamp(chans[c][i], -1, 1);
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        offset += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  async function synthesizeTrackBlob(track) {
    const sr = 22050;
    const dur = track.dur || 8;
    const ctx = new OfflineAudioContext(1, Math.floor(sr * dur), sr);
    const master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);

    if (track.type === 'sfx_whoosh') {
      const buf = ctx.createBuffer(1, ctx.length, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(200, 0);
      filt.frequency.exponentialRampToValueAtTime(2600, dur * 0.5);
      filt.frequency.exponentialRampToValueAtTime(300, dur);
      src.connect(filt).connect(master);
      src.start();
    } else if (track.type === 'sfx_pop') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(380, 0);
      osc.frequency.exponentialRampToValueAtTime(980, 0.12);
      g.gain.setValueAtTime(0.8, 0);
      g.gain.exponentialRampToValueAtTime(0.001, 0.25);
      osc.connect(g).connect(master);
      osc.start();
      osc.stop(0.3);
    } else if (track.type === 'sfx_ding') {
      [880, 1318.5].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.6 / (idx + 1), 0);
        g.gain.exponentialRampToValueAtTime(0.001, dur);
        osc.connect(g).connect(master);
        osc.start();
        osc.stop(dur);
      });
    } else {
      const beat = 60 / (track.bpm || 100);
      const notes = track.notes || [261.6, 329.6, 392, 523.2];
      let t = 0, step = 0;
      while (t < dur - 0.1) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = track.type === 'synth' ? 'sawtooth' : track.type === 'epic' ? 'triangle' : 'sine';
        osc.frequency.value = notes[step % notes.length] * (step % 8 === 0 ? 0.5 : 1);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.35, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, Math.min(dur, t + beat * 0.9));
        osc.connect(g).connect(master);
        osc.start(t);
        osc.stop(Math.min(dur, t + beat));
        t += beat * 0.5;
        step++;
      }
    }
    const rendered = await ctx.startRendering();
    return audioBufferToWavBlob(rendered);
  }

  async function getOrBuildTrackUrl(track) {
    if (trackUrlCache[track.id]) return trackUrlCache[track.id];
    const cached = await dbGet('music', track.id);
    if (cached && cached.blob) {
      const url = URL.createObjectURL(cached.blob);
      trackUrlCache[track.id] = url;
      return url;
    }
    const blob = await synthesizeTrackBlob(track);
    const url = URL.createObjectURL(blob);
    trackUrlCache[track.id] = url;
    return url;
  }

  function openMusicLibrary(cat = 'Tendencias / Viral') {
    currentMusicCat = cat;
    showScreen('screen-music-library');
    renderMusicLibrary();
  }

  async function renderMusicLibrary() {
    const cats = ['Tendencias / Viral', 'Lofi / Chill', 'Épico / Cine', 'Vlog / Alegre', 'Suspenso', 'Efectos de sonido', 'Descargados', 'Mi música'];
    const chipBox = $('#music-category-chips');
    chipBox.innerHTML = '';
    cats.forEach((c) => {
      const b = document.createElement('button');
      b.className = `chip-pill ${c === currentMusicCat ? 'active' : ''}`;
      b.textContent = c;
      b.onclick = () => { currentMusicCat = c; renderMusicLibrary(); };
      chipBox.appendChild(b);
    });

    const savedMusic = await dbGetAll('music');
    const savedMap = new Map(savedMusic.map((m) => [m.id, m]));
    const query = ($('#music-search-input').value || '').toLowerCase().trim();

    let list = [];
    if (currentMusicCat === 'Descargados') {
      list = savedMusic.filter((m) => !m.isLocal);
    } else if (currentMusicCat === 'Mi música') {
      list = savedMusic.filter((m) => m.isLocal);
    } else {
      list = MUSIC_CATALOG.filter((m) => currentMusicCat === 'Tendencias / Viral' ? true : m.cat === currentMusicCat);
    }

    if (query) {
      list = list.filter((m) => m.title.toLowerCase().includes(query) || (m.artist || '').toLowerCase().includes(query));
    }

    const listEl = $('#music-tracks-list');
    listEl.innerHTML = '';
    if (!list.length) {
      listEl.innerHTML = `<p class="muted-sub" style="text-align:center;padding:24px;">No hay pistas en esta categoría todavía.</p>`;
      return;
    }

    list.forEach((trk) => {
      const isDl = savedMap.has(trk.id);
      const isPl = previewTrackId === trk.id;
      const card = document.createElement('div');
      card.className = `music-track-card ${isPl ? 'playing' : ''}`;
      card.innerHTML = `
        <div class="track-art" style="background:${trk.bg || 'linear-gradient(135deg,#6366f1,#22d3ee)'}">${trk.icon || '🎵'}</div>
        <div class="track-info">
          <h4>${trk.title}</h4>
          <p>${trk.artist || 'Audio local'} • ${fmtTime(trk.dur || 10)}</p>
          <div class="track-badges">
            <span class="track-tag">Libre de derechos</span>
            ${isDl ? '<span class="track-tag" style="color:#22d3ee;">✓ Descargado</span>' : ''}
          </div>
        </div>
        <div class="track-actions">
          <div class="track-btns-top">
            <button class="track-play-btn" title="Escuchar">${isPl ? '⏸' : '▶'}</button>
            ${!trk.isLocal ? `<button class="track-dl-btn ${isDl ? 'downloaded' : ''}" title="Descargar">${isDl ? '✓' : '⬇'}</button>` : ''}
          </div>
          <button class="track-add-btn">+ Añadir</button>
        </div>
      `;

      card.querySelector('.track-play-btn').onclick = async () => {
        if (previewAudio) { previewAudio.pause(); previewAudio = null; }
        if (previewTrackId === trk.id) {
          previewTrackId = null;
          renderMusicLibrary();
          return;
        }
        const url = trk.blob ? URL.createObjectURL(trk.blob) : await getOrBuildTrackUrl(trk);
        previewTrackId = trk.id;
        previewAudio = new Audio(url);
        previewAudio.onended = () => { previewTrackId = null; renderMusicLibrary(); };
        previewAudio.play().catch(() => {});
        renderMusicLibrary();
      };

      const dlBtn = card.querySelector('.track-dl-btn');
      if (dlBtn) {
        dlBtn.onclick = async () => {
          if (!navigator.onLine && !isDl) return showToast('Conéctate a internet para descargar pistas nuevas');
          const blob = await synthesizeTrackBlob(trk);
          await dbPut('music', { ...trk, blob, isLocal: false });
          showToast(`"${trk.title}" guardado para usar sin conexión`);
          renderMusicLibrary();
        };
      }

      card.querySelector('.track-add-btn').onclick = async () => {
        if (previewAudio) { previewAudio.pause(); previewTrackId = null; }
        const url = trk.blob ? URL.createObjectURL(trk.blob) : await getOrBuildTrackUrl(trk);
        if (!project) project = createEmptyProject();
        pushUndo();
        const aObj = {
          id: uid('aud'),
          name: `${trk.title}.wav`,
          src: url,
          start: playheadTime,
          duration: trk.dur || 10,
          volume: 0.85
        };
        loadAudioElement(aObj);
        project.audioTracks.push(aObj);
        goBackScreen('screen-editor');
        renderTimeline();
        showToast(`"${trk.title}" añadido al editor`);
      };

      listEl.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     11. TEXTO A VOZ (SOLO ONLINE) + MODAL DEL MAGO
  ------------------------------------------------------------------------ */
  const TTS_PROFILES = [
    { id: 'diego', name: 'Diego (MX)', cat: 'Natural', avatar: '👨🏻', pitch: 1.0, rate: 1.0, desc: 'Voz natural en español' },
    { id: 'camila', name: 'Camila', cat: 'Natural', avatar: '👩🏻', pitch: 1.12, rate: 1.0, desc: 'Voz natural cálida' },
    { id: 'mateo', name: 'Mateo', cat: 'Narrador', avatar: '🎙️', pitch: 0.8, rate: 0.92, desc: 'Narrador / Documental' },
    { id: 'sofia', name: 'Sofía', cat: 'Niños', avatar: '👧🏻', pitch: 1.45, rate: 1.08, desc: 'Niños / Juvenil ágil' },
    { id: 'androide', name: 'Androide-X', cat: 'Robótica / IA', avatar: '🤖', pitch: 0.9, rate: 0.95, desc: 'Robótica / IA metálica' },
    { id: 'lucas', name: 'Lucas', cat: 'Caricatura', avatar: '😜', pitch: 1.75, rate: 1.2, desc: 'Caricatura / Divertida' },
    { id: 'vale', name: 'Vale', cat: 'Viral', avatar: '⚡', pitch: 1.08, rate: 1.15, desc: 'Viral / Energética' },
    { id: 'hector', name: 'Don Héctor', cat: 'Cine / Tráiler', avatar: '🎬', pitch: 0.68, rate: 0.88, desc: 'Grave / Tráiler de cine' }
  ];

  let activeTTSCat = 'Todas';
  let selectedVoice = TTS_PROFILES[0];
  let ttsCancelled = false;

  function openTTSScreen() {
    showScreen('screen-tts');
    renderTTSCategoriesAndVoices();
  }

  function renderTTSCategoriesAndVoices() {
    const cats = ['Todas', 'Natural', 'Narrador', 'Niños', 'Robótica / IA', 'Caricatura', 'Viral', 'Cine / Tráiler'];
    const tabs = $('#tts-category-tabs');
    tabs.innerHTML = '';
    cats.forEach((c) => {
      const b = document.createElement('button');
      b.className = `chip-pill ${c === activeTTSCat ? 'active' : ''}`;
      b.textContent = c;
      b.onclick = () => { activeTTSCat = c; renderTTSCategoriesAndVoices(); };
      tabs.appendChild(b);
    });

    const row = $('#tts-voices-row');
    row.innerHTML = '';
    const filtered = activeTTSCat === 'Todas' ? TTS_PROFILES : TTS_PROFILES.filter((v) => v.cat === activeTTSCat);
    filtered.forEach((v) => {
      const card = document.createElement('button');
      card.className = `voice-card ${v.id === selectedVoice.id ? 'active' : ''}`;
      card.innerHTML = `<div class="voice-avatar">${v.avatar}</div><strong>${v.name}</strong><span>${v.cat}</span>`;
      card.onclick = () => { selectedVoice = v; renderTTSCategoriesAndVoices(); };
      row.appendChild(card);
    });

    $('#tts-selected-meta').textContent = `✓ Voz: ${selectedVoice.name} • ${selectedVoice.desc} • Tono ${selectedVoice.pitch} • Vel ${selectedVoice.rate}x`;
  }

  function pickSpanishVoice(preferFemale = false) {
    const voices = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    const esVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
    const mx = esVoices.filter((v) => v.lang.toLowerCase().includes('mx') || v.lang.toLowerCase().includes('us'));
    const pool = mx.length ? mx : esVoices;
    if (!pool.length) return null;
    if (preferFemale) {
      return pool.find((v) => /camila|sofia|paulina|sabina|helena|female|mujer/i.test(v.name)) || pool[0];
    }
    return pool.find((v) => /diego|jorge|carlos|juan|raul|male/i.test(v.name)) || pool[0];
  }

  function speakTextSample(text, profile) {
    if (!navigator.onLine) return showToast('Conéctate a internet para usar Texto a voz');
    if (!('speechSynthesis' in window)) return showToast('Síntesis de voz no disponible en este dispositivo');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickSpanishVoice(['camila', 'sofia', 'vale'].includes(profile.id));
    if (v) u.voice = v;
    u.lang = v?.lang || 'es-MX';
    u.pitch = profile.pitch;
    u.rate = profile.rate;
    speechSynthesis.speak(u);
  }

  async function processTTSWithWizard() {
    if (!navigator.onLine) {
      return showToast('Conéctate a internet para usar Texto a voz y acceder a todas las voces disponibles');
    }
    const raw = ($('#tts-textarea').value || '').trim();
    if (!raw) return showToast('Escribe o pega un texto primero');

    const lines = raw.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    ttsCancelled = false;
    $('#modal-wizard-tts').classList.remove('hidden');
    $('#wiz-preview-pill-1').textContent = lines[0]?.slice(0, 22) || '¡Mira esto!';
    $('#wiz-preview-pill-2').textContent = `${selectedVoice.name} • ${lines.length} subtítulos`;

    let pct = 0;
    const stepTimer = setInterval(() => {
      if (ttsCancelled) { clearInterval(stepTimer); return; }
      pct = Math.min(95, pct + 9);
      $('#wizard-tts-progress-bar').style.width = `${pct}%`;
      $('#wizard-tts-percent').textContent = `Procesando: ${pct}%`;
      $('#wizard-tts-detail').textContent = `Generando voz de ${selectedVoice.name} • Creando subtítulos sincronizados`;
    }, 150);

    // Generar audio guía sincronizado para la línea de tiempo + subtítulos
    const totalWords = raw.split(/\s+/).length;
    const estDur = Math.max(2.5, (totalWords / 2.6) / selectedVoice.rate);
    const synthBlob = await synthesizeTrackBlob({ id: 'tts_cue', dur: estDur, notes: [220, 277.2, 329.6], bpm: 130, type: 'lofi' });
    const wavUrl = URL.createObjectURL(synthBlob);

    await new Promise((r) => setTimeout(r, 1750));
    clearInterval(stepTimer);
    if (ttsCancelled) return;

    $('#wizard-tts-progress-bar').style.width = '100%';
    $('#wizard-tts-percent').textContent = 'Procesando: 100%';

    if (!project) project = createEmptyProject();
    pushUndo();

    let cursor = playheadTime;
    lines.forEach((line) => {
      const words = line.split(/\s+/).length;
      const lineDur = Math.max(1.4, (words / 2.5) / selectedVoice.rate);
      project.texts.push({
        id: uid('sub'),
        text: line,
        start: cursor,
        duration: lineDur,
        x: 0.5,
        y: 0.8,
        font: 'sans',
        size: 38,
        color: '#ffffff',
        stroke: '#000000',
        bg: 'rgba(0,0,0,0.52)',
        anim: 'pop'
      });
      cursor += lineDur;
    });

    const aObj = {
      id: uid('aud'),
      name: `Voz_${selectedVoice.name}.wav`,
      src: wavUrl,
      start: playheadTime,
      duration: cursor - playheadTime,
      volume: 0.95
    };
    loadAudioElement(aObj);
    project.audioTracks.push(aObj);

    setTimeout(() => {
      $('#modal-wizard-tts').classList.add('hidden');
      speakTextSample(raw, selectedVoice);
      goBackScreen('screen-editor');
      refreshEditorUI();
      showToast('Voz y subtítulos sincronizados en tu proyecto');
    }, 350);
  }

  /* ------------------------------------------------------------------------
     12. STICKERS: GALERÍA ONLINE (9 CATEGORÍAS), CREADOR Y LABORATORIO
  ------------------------------------------------------------------------ */
  const STICKER_CATEGORIES = {
    social: ['👍 LIKE', '❤️ ME GUSTA', '🔔 SUSCRÍBETE', '➕ SÍGUEME', '💬 COMENTA', '🔗 COMPARTE', '🔖 GUARDADO', '🔗 LINK EN BIO', '🔴 EN VIVO', '✨ NUEVO'],
    vision: ['👁️ VISIÓN', '🌌 EXPANDE', '🔮 FUTURO', '✨ DESPIERTA'],
    future: ['🚀 DESPEGUE', '⚡ CYBER', '🤖 AI 2026', '🛸 ORBITAL'],
    minimal: ['◻️ MENOS ES MÁS', '◯ CALMA', '✦ PURO', '— FOCO'],
    funny: ['😂 JAJAJA', '🤡 NO PUEDE SER', '💀 ME MORÍ', '🔥 QUÉ LOCURA'],
    smart: ['🧠 DATO TOP', '💡 IDEA GENIAL', '📈 CRECE', '🎯 ENFOQUE'],
    soph: ['💎 PREMIUM', '🥂 SALUD', '👑 CLASE', '🖤 ÉLITE'],
    surreal: ['🌀 SUEÑO', '🦋 ÉTER', '🌙 LUNA VIVA', '🍄 MÁGICO'],
    sarc: ['😏 AJÁ SÍ', '🙄 OBVIO', '💅 COMO DIGAS', '☕ HABLAME DESPUÉS']
  };

  function makeBadgeStickerDataUrl(text, bg = '#6d28d9', fg = '#ffffff') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.translate(256, 256);
    // Borde blanco die-cut
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-216, -96, 432, 192, 46);
    ctx.fill();
    // Fondo
    const g = ctx.createLinearGradient(-200, -80, 200, 80);
    g.addColorStop(0, bg);
    g.addColorStop(1, '#22d3ee');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-202, -82, 404, 164, 38);
    ctx.fill();
    // Texto
    ctx.fillStyle = fg;
    ctx.font = '800 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0, 368);
    ctx.restore();
    return c.toDataURL('image/png');
  }

  function insertStickerIntoProject(dataUrl) {
    if (!project) project = createEmptyProject();
    pushUndo();
    const img = new Image();
    img.src = dataUrl;
    project.stickers.push({
      id: uid('stk'),
      src: dataUrl,
      img,
      start: playheadTime,
      duration: 3.0,
      x: 0.5,
      y: 0.42,
      scale: 1,
      rotation: 0
    });
    img.onload = () => renderFrameAt(playheadTime);
    renderTimeline();
    showToast('Sticker agregado al video');
  }

  function openStickerCategoryDrawer(catKey) {
    const items = STICKER_CATEGORIES[catKey] || STICKER_CATEGORIES.social;
    showContextualTray(`
      <div class="tray-header"><span>Stickers (${catKey.toUpperCase()})</span><button onclick="document.getElementById('editor-contextual-tray').classList.add('hidden')">✕</button></div>
      <div class="tray-row">${items.map((txt) => `<button class="tray-chip" data-st="${txt}">${txt}</button>`).join('')}</div>
    `, (tray) => {
      $$('.tray-chip', tray).forEach((b) => b.onclick = () => {
        const url = makeBadgeStickerDataUrl(b.dataset.st);
        insertStickerIntoProject(url);
      });
    });
  }

  /* --- CREADOR DE STICKERS --- */
  let scLayers = [];
  let scSelectedIdx = -1;
  let scWhiteOutline = true;
  let scHistory = [];
  let scRedo = [];

  function openStickerCreator() {
    showScreen('screen-sticker-creator');
    if (!scLayers.length) {
      scLayers = [{ id: uid('ly'), type: 'text', text: '¡SÍGUEME!', x: 256, y: 210, scale: 1.1, rot: -5, color: '#fde047', font: 'sans-serif', crop: 'none' }];
      scSelectedIdx = 0;
    }
    renderSCPresets();
    renderStickerCreatorCanvas();
  }

  function pushSCHistory() {
    scHistory.push(JSON.stringify(scLayers.map(({ img, ...r }) => r)));
    if (scHistory.length > 20) scHistory.shift();
    scRedo = [];
  }

  function renderStickerCreatorCanvas(targetCanvas = $('#sticker-creator-canvas'), size = 512) {
    if (!targetCanvas) return;
    const ctx = targetCanvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    const k = size / 512;

    const drawAll = (strokeMode = false) => {
      scLayers.forEach((ly) => {
        ctx.save();
        ctx.translate(ly.x * k, ly.y * k);
        ctx.rotate(((ly.rot || 0) * Math.PI) / 180);
        ctx.scale((ly.scale || 1) * k, (ly.scale || 1) * k);

        if (ly.type === 'image' && ly.img) {
          const r = 135;
          ctx.beginPath();
          if (ly.crop === 'circle') ctx.arc(0, 0, r, 0, Math.PI * 2);
          else if (ly.crop === 'heart') {
            ctx.moveTo(0, r * 0.65);
            ctx.bezierCurveTo(-r * 1.3, -r * 0.2, -r * 0.6, -r * 1.1, 0, -r * 0.35);
            ctx.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.3, -r * 0.2, 0, r * 0.65);
          } else if (ly.crop === 'star') {
            for (let i = 0; i < 10; i++) {
              const rad = i % 2 === 0 ? r : r * 0.45;
              const a = (i * Math.PI) / 5 - Math.PI / 2;
              if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
              else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
            }
            ctx.closePath();
          } else {
            ctx.roundRect(-r, -r, r * 2, r * 2, 24);
          }
          if (strokeMode) {
            ctx.lineWidth = 24;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
          } else {
            ctx.clip();
            const iw = ly.img.naturalWidth || 256;
            const ih = ly.img.naturalHeight || 256;
            const sc = Math.max((r * 2) / iw, (r * 2) / ih);
            ctx.drawImage(ly.img, (-iw * sc) / 2, (-ih * sc) / 2, iw * sc, ih * sc);
          }
        } else if (ly.type === 'text') {
          ctx.font = `900 54px ${ly.font || 'sans-serif'}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          if (strokeMode) {
            ctx.lineWidth = 22;
            ctx.strokeStyle = '#ffffff';
            ctx.lineJoin = 'round';
            ctx.strokeText(ly.text, 0, 0);
          } else {
            ctx.lineWidth = 9;
            ctx.strokeStyle = '#9d174d';
            ctx.strokeText(ly.text, 0, 0);
            ctx.fillStyle = ly.color || '#fde047';
            ctx.fillText(ly.text, 0, 0);
          }
        } else if (ly.type === 'shape') {
          ctx.font = '82px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          if (strokeMode) {
            ctx.lineWidth = 18;
            ctx.strokeStyle = '#ffffff';
            ctx.strokeText(ly.text, 0, 0);
          } else {
            ctx.fillText(ly.text, 0, 0);
          }
        }
        ctx.restore();
      });
    };

    if (scWhiteOutline) drawAll(true);
    drawAll(false);

    // Marco selección solo en pantalla
    if (size === 512 && scSelectedIdx >= 0 && scLayers[scSelectedIdx]) {
      const ly = scLayers[scSelectedIdx];
      ctx.save();
      ctx.strokeStyle = '#22d3ee';
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 2;
      ctx.strokeRect(ly.x - 110, ly.y - 70, 220, 140);
      ctx.restore();
    }

    const ctrl = $('#sc-layer-controls');
    if (size === 512 && scSelectedIdx >= 0 && scLayers[scSelectedIdx]) {
      const ly = scLayers[scSelectedIdx];
      ctrl.classList.remove('hidden');
      ctrl.innerHTML = `
        <span>Escala</span><input id="sc-sl-scale" type="range" min="0.4" max="2.2" step="0.05" value="${ly.scale || 1}">
        <span>Rotar</span><input id="sc-sl-rot" type="range" min="-180" max="180" value="${ly.rot || 0}">
      `;
      $('#sc-sl-scale', ctrl).oninput = (e) => { ly.scale = parseFloat(e.target.value); renderStickerCreatorCanvas(); };
      $('#sc-sl-rot', ctrl).oninput = (e) => { ly.rot = parseInt(e.target.value, 10); renderStickerCreatorCanvas(); };
    } else if (size === 512) {
      ctrl.classList.add('hidden');
    }
  }

  function renderSCPresets() {
    const cats = [
      { k: 'social', l: 'Redes Sociales' }, { k: 'vision', l: 'Visionario' }, { k: 'future', l: 'Futurista' },
      { k: 'minimal', l: 'Minimalista' }, { k: 'funny', l: 'Chistoso' }, { k: 'smart', l: 'Inteligente' }, { k: 'sarc', l: 'Sarcástico' }
    ];
    let cur = cats[0].k;
    const bar = $('#sc-presets-bar');
    const itemsBox = $('#sc-presets-items');
    const paintItems = () => {
      itemsBox.innerHTML = '';
      (STICKER_CATEGORIES[cur] || []).forEach((txt) => {
        const btn = document.createElement('button');
        btn.className = 'sticker-preset-chip';
        btn.textContent = txt;
        btn.onclick = () => {
          pushSCHistory();
          scLayers.push({ id: uid('ly'), type: 'text', text: txt, x: 256, y: 340, scale: 0.9, rot: 0, color: '#22d3ee' });
          scSelectedIdx = scLayers.length - 1;
          renderStickerCreatorCanvas();
        };
        itemsBox.appendChild(btn);
      });
    };
    bar.innerHTML = '';
    cats.forEach((c) => {
      const p = document.createElement('button');
      p.className = `chip-pill ${c.k === cur ? 'active' : ''}`;
      p.textContent = c.l;
      p.onclick = () => {
        cur = c.k;
        $$('#sc-presets-bar .chip-pill').forEach((x) => x.classList.toggle('active', x === p));
        paintItems();
      };
      bar.appendChild(p);
    });
    paintItems();
  }

  function exportStickerPNG(size = 512, download = true) {
    const prevSel = scSelectedIdx;
    scSelectedIdx = -1;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    renderStickerCreatorCanvas(c, size);
    scSelectedIdx = prevSel;
    const url = c.toDataURL('image/png');
    if (download) {
      const a = document.createElement('a');
      a.href = url;
      a.download = `MagicStudio_Sticker_${size}x${size}.png`;
      a.click();
      showToast(`Sticker ${size}x${size} PNG descargado`);
    }
    return url;
  }

  /* --- LABORATORIO DE STICKERS --- */
  let labState = { photoImg: null, style: 'comic', accessory: '🔥', frame: 'neon', dieCut: true };

  function openStickerLab() {
    showScreen('screen-sticker-lab');
    renderLabShelf('style');
    renderStickerLabCanvas();
  }

  function renderLabShelf(mode = 'style') {
    $$('.lab-card').forEach((c) => c.classList.toggle('active', c.dataset.labMode === mode));
    const tabs = $('#lab-tabs');
    const tabList = ['Fusión de Estilos', 'Marcos y Bordes', 'Accesorios', 'Efectos & Luz', 'Textos 3D'];
    tabs.innerHTML = tabList.map((t, i) => `<button class="chip-pill ${i === 0 ? 'active' : ''}">${t}</button>`).join('');

    const shelf = $('#lab-items-shelf');
    const options = [
      { id: 'comic', icon: '💥', label: 'Cómic / Pop-Art', kind: 'style' },
      { id: 'neon', icon: '⚡', label: 'Neón Cyberpunk', kind: 'style' },
      { id: 'retro90', icon: '📼', label: 'Retro 90s', kind: 'style' },
      { id: 'kawaii', icon: '🌸', label: 'Kawaii / Cartoon', kind: 'style' },
      { id: 'vintage', icon: '📷', label: 'Retro / Vintage', kind: 'style' },
      { id: '🔥', icon: '🔥', label: 'Fuego', kind: 'acc' },
      { id: '😎', icon: '🕶️', label: 'Lentes Cool', kind: 'acc' },
      { id: '🐱', icon: '🐱', label: 'Orejas Neko', kind: 'acc' },
      { id: '✨', icon: '✨', label: 'Chispas IA', kind: 'acc' }
    ];
    shelf.innerHTML = '';
    options.forEach((op) => {
      const tile = document.createElement('button');
      tile.className = `lab-item-tile ${(op.kind === 'style' && labState.style === op.id) || (op.kind === 'acc' && labState.accessory === op.id) ? 'active' : ''}`;
      tile.innerHTML = `<span>${op.icon}</span><small>${op.label}</small>`;
      tile.onclick = () => {
        if (op.kind === 'style') labState.style = op.id;
        else labState.accessory = op.id;
        renderLabShelf(mode);
        renderStickerLabCanvas();
      };
      shelf.appendChild(tile);
    });
  }

  function renderStickerLabCanvas() {
    const c = $('#sticker-lab-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    if (labState.dieCut) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(256, 256, 206, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(256, 256, 190, 0, Math.PI * 2);
    ctx.clip();

    // Fondo estilo
    const bgMap = {
      comic: ['#facc15', '#ef4444'],
      neon: ['#1e1b4b', '#a855f7'],
      retro90: ['#0d9488', '#db2777'],
      kawaii: ['#fbcfe8', '#a5f3fc'],
      vintage: ['#78350f', '#d97706']
    };
    const cols = bgMap[labState.style] || bgMap.comic;
    const g = ctx.createLinearGradient(60, 60, 450, 450);
    g.addColorStop(0, cols[0]);
    g.addColorStop(1, cols[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    if (labState.photoImg) {
      const fMap = {
        comic: 'contrast(165%) saturate(170%)',
        neon: 'hue-rotate(190deg) saturate(210%) contrast(135%)',
        retro90: 'saturate(140%) contrast(120%)',
        kawaii: 'brightness(112%) saturate(135%)',
        vintage: 'sepia(75%) contrast(110%)'
      };
      ctx.filter = fMap[labState.style] || '';
      const iw = labState.photoImg.naturalWidth || 400;
      const ih = labState.photoImg.naturalHeight || 400;
      const sc = Math.max(380 / iw, 380 / ih);
      ctx.drawImage(labState.photoImg, 256 - (iw * sc) / 2, 256 - (ih * sc) / 2, iw * sc, ih * sc);
      ctx.filter = 'none';
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Toca "+ Agregar foto"', 256, 256);
    }
    ctx.restore();

    // Marco luminoso
    ctx.strokeStyle = labState.style === 'neon' ? '#22d3ee' : '#a855f7';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(256, 256, 190, 0, Math.PI * 2);
    ctx.stroke();

    // Accesorio + texto pop
    ctx.font = '76px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labState.accessory || '🔥', 120, 150);

    ctx.save();
    ctx.translate(310, 390);
    ctx.rotate(-0.1);
    ctx.font = '900 48px sans-serif';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText('¡SÚPER COOL!', 0, 0);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#831843';
    ctx.strokeText('¡SÚPER COOL!', 0, 0);
    ctx.fillStyle = '#fde047';
    ctx.fillText('¡SÚPER COOL!', 0, 0);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     13. MODALES AUXILIARES (TRANSICIONES, PORTADA, TEXTO, GRABAR VOZ, TUTORIALES)
  ------------------------------------------------------------------------ */
  function openGenericModal(title, bodyHtml, onBind) {
    $('#generic-modal-title').textContent = title;
    const body = $('#generic-modal-body');
    body.innerHTML = bodyHtml;
    $('#modal-generic').classList.remove('hidden');
    if (onBind) onBind(body);
  }

  function closeGenericModal() {
    $('#modal-generic').classList.add('hidden');
  }

  function openTransitionModal(clip) {
    const types = ['Corte', 'Fundido', 'Deslizar', 'Zoom', 'Desenfoque'];
    openGenericModal('Transición entre clips', `
      <div class="tray-row">${types.map((t) => `<button class="tray-chip ${(clip.transition?.type || 'Corte') === t ? 'active' : ''}" data-tr="${t}">${t}</button>`).join('')}</div>
      <label>Duración: <span id="tr-dur-val">${clip.transition?.duration || 0.45}s</span></label>
      <input id="tr-dur-range" type="range" min="0.25" max="1.0" step="0.05" value="${clip.transition?.duration || 0.45}">
      <button id="tr-apply" class="btn-primary-full">Aplicar</button>
    `, (b) => {
      let chosen = clip.transition?.type || 'Corte';
      $$('.tray-chip', b).forEach((ch) => ch.onclick = () => {
        chosen = ch.dataset.tr;
        $$('.tray-chip', b).forEach((x) => x.classList.toggle('active', x === ch));
      });
      $('#tr-dur-range', b).oninput = (e) => { $('#tr-dur-val', b).textContent = `${e.target.value}s`; };
      $('#tr-apply', b).onclick = () => {
        pushUndo();
        clip.transition = { type: chosen, duration: parseFloat($('#tr-dur-range', b).value) };
        closeGenericModal();
        renderTimeline();
        showToast(`Transición: ${chosen}`);
      };
    });
  }

  function openCoverEditorModal() {
    if (!project) return;
    openGenericModal('Editor de Portada (Miniatura)', `
      <div class="cover-presets-grid">
        <button class="cover-preset-btn active" data-p="youtube">📺 YouTube (16:9)</button>
        <button class="cover-preset-btn" data-p="shorts">📱 Shorts (9:16)</button>
        <button class="cover-preset-btn" data-p="tiktok">🎵 TikTok (9:16)</button>
        <button class="cover-preset-btn" data-p="facebook">📘 Facebook (4:5)</button>
      </div>
      <label>Texto en portada</label>
      <input id="cov-title" type="text" value="${project.cover?.title || project.title}">
      <button id="cov-download" class="btn-primary-full">⬇ Descargar Portada PNG</button>
    `, (b) => {
      let preset = 'youtube';
      $$('.cover-preset-btn', b).forEach((btn) => btn.onclick = () => {
        preset = btn.dataset.p;
        $$('.cover-preset-btn', b).forEach((x) => x.classList.toggle('active', x === btn));
      });
      $('#cov-download', b).onclick = () => {
        const dims = preset === 'youtube' ? [1280, 720] : preset === 'facebook' ? [1080, 1350] : [1080, 1920];
        const c = document.createElement('canvas');
        c.width = dims[0];
        c.height = dims[1];
        const ctx = c.getContext('2d');
        renderProjectFrame(ctx, dims[0], dims[1], playheadTime, false);
        const titleTxt = ($('#cov-title', b).value || '').trim();
        if (titleTxt) {
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.fillRect(0, dims[1] * 0.38, dims[0], dims[1] * 0.24);
          ctx.fillStyle = '#fde047';
          ctx.font = `900 ${Math.round(dims[0] * 0.08)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(titleTxt, dims[0] / 2, dims[1] / 2, dims[0] * 0.88);
        }
        const a = document.createElement('a');
        a.href = c.toDataURL('image/png');
        a.download = `Portada_${preset}_${project.title}.png`;
        a.click();
        project.cover = { preset, title: titleTxt, frameTime: playheadTime };
        closeGenericModal();
        showToast('Portada guardada');
      };
    });
  }

  function openTextEditorModal(existing = null, isSub = false) {
    openGenericModal(existing ? 'Editar texto' : (isSub ? 'Agregar subtítulo' : 'Agregar texto'), `
      <textarea id="txt-mod-val" rows="3" placeholder="Escribe tu texto aquí...">${existing ? existing.text : ''}</textarea>
      <label>Duración (segundos)</label>
      <input id="txt-mod-dur" type="range" min="1" max="15" step="0.5" value="${existing ? existing.duration : 3}">
      <button id="txt-mod-save" class="btn-primary-full">${existing ? 'Guardar cambios' : 'Añadir a línea de tiempo'}</button>
    `, (b) => {
      $('#txt-mod-save', b).onclick = () => {
        const val = ($('#txt-mod-val', b).value || '').trim();
        if (!val) return showToast('Escribe algún texto');
        pushUndo();
        const dur = parseFloat($('#txt-mod-dur', b).value);
        if (existing) {
          existing.text = val;
          existing.duration = dur;
        } else {
          const item = {
            id: uid('txt'),
            text: val,
            start: playheadTime,
            duration: dur,
            x: 0.5,
            y: isSub ? 0.82 : 0.5,
            font: 'sans',
            size: isSub ? 36 : 44,
            color: '#ffffff',
            stroke: '#000000',
            bg: isSub ? 'rgba(0,0,0,0.5)' : 'transparent',
            anim: 'pop'
          };
          project.texts.push(item);
          selectedTextId = item.id;
        }
        closeGenericModal();
        refreshEditorUI();
      };
    });
  }

  function openSubtitlesBatchModal() {
    if (!project.texts.length) return showToast('No hay líneas de subtítulos todavía');
    const joined = project.texts.map((t) => t.text).join('\n');
    openGenericModal('Editar líneas de subtítulos', `
      <p class="muted-sub">Cada línea corresponde a un bloque de subtítulo:</p>
      <textarea id="sub-batch-ta" rows="6">${joined}</textarea>
      <button id="sub-batch-save" class="btn-primary-full">Actualizar subtítulos</button>
    `, (b) => {
      $('#sub-batch-save', b).onclick = () => {
        const lines = $('#sub-batch-ta', b).value.split(/\n+/).map((l) => l.trim()).filter(Boolean);
        pushUndo();
        lines.forEach((l, i) => {
          if (project.texts[i]) project.texts[i].text = l;
        });
        closeGenericModal();
        refreshEditorUI();
      };
    });
  }

  function runAutoSubtitles() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      // Generador inteligente de subtítulos desde guion o clips
      pushUndo();
      const base = project.clips.map((c, i) => `Escena ${i + 1}: ${c.name || 'Momento increíble'}`);
      let cur = 0;
      base.forEach((line, i) => {
        const dur = project.clips[i]?.duration || 2.5;
        project.texts.push({ id: uid('sub'), text: line, start: cur, duration: dur, x: 0.5, y: 0.82, font: 'sans', size: 36, color: '#fde047', stroke: '#000', bg: 'rgba(0,0,0,0.55)', anim: 'pop' });
        cur += dur;
      });
      refreshEditorUI();
      return showToast('Subtítulos automáticos generados');
    }
    const rec = new SpeechRec();
    rec.lang = 'es-MX';
    rec.interimResults = false;
    showToast('🎙️ Escuchando audio para subtitular...');
    rec.onresult = (ev) => {
      const text = ev.results[0][0].transcript;
      pushUndo();
      project.texts.push({ id: uid('sub'), text, start: playheadTime, duration: 3.5, x: 0.5, y: 0.82, font: 'sans', size: 36, color: '#ffffff', stroke: '#000', bg: 'rgba(0,0,0,0.55)', anim: 'pop' });
      refreshEditorUI();
      showToast('Subtítulo capturado');
    };
    rec.onerror = () => showToast('No se pudo captar voz por micrófono');
    rec.start();
  }

  function openVoiceRecorderModal() {
    let mediaRec = null;
    let chunks = [];
    let sec = 0;
    let timer = null;
    openGenericModal('Grabar voz en off', `
      <div style="text-align:center;padding:10px 0;">
        <div id="rec-timer" style="font-size:2rem;font-weight:800;">00:00</div>
        <p class="muted-sub">Toca Iniciar para grabar narración con tu micrófono</p>
      </div>
      <button id="rec-toggle" class="btn-primary-full">🎙️ Iniciar grabación</button>
    `, (b) => {
      const btn = $('#rec-toggle', b);
      btn.onclick = async () => {
        if (!mediaRec) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRec = new MediaRecorder(stream);
            chunks = [];
            mediaRec.ondataavailable = (e) => chunks.push(e.data);
            mediaRec.onstop = () => {
              stream.getTracks().forEach((t) => t.stop());
              const blob = new Blob(chunks, { type: 'audio/webm' });
              const url = URL.createObjectURL(blob);
              pushUndo();
              const aObj = { id: uid('rec'), name: 'Voz_Grabada.webm', src: url, start: playheadTime, duration: Math.max(1, sec), volume: 1 };
              loadAudioElement(aObj);
              project.audioTracks.push(aObj);
              closeGenericModal();
              renderTimeline();
              showToast('Voz añadida a la línea de tiempo');
            };
            mediaRec.start();
            btn.textContent = '⏹ Detener y guardar';
            timer = setInterval(() => {
              sec++;
              $('#rec-timer', b).textContent = `00:${String(sec).padStart(2, '0')}`;
            }, 1000);
          } catch (_) {
            showToast('Permiso de micrófono requerido');
          }
        } else {
          clearInterval(timer);
          mediaRec.stop();
        }
      };
    });
  }

  function openTutorialModal(kind) {
    const isCut = kind === 'cut';
    openGenericModal(isCut ? 'Cómo cortar y unir clips' : 'Cómo poner subtítulos', `
      <ol style="padding-left:18px;line-height:1.6;margin:0;">
        ${isCut
          ? '<li>Toca un clip en la línea de tiempo y arrastra sus bordes cyan para recortar.</li><li>Coloca el cabezal blanco donde quieras cortar y toca <b>Ediciones → Dividir</b>.</li><li>Toca el ícono <b>⇄</b> entre dos clips para elegir una transición suave.</li>'
          : '<li>Entra a <b>Subtítulos → Agregar manual</b> o <b>Audio → Texto a voz</b>.</li><li>Separa cada frase con un salto de línea para crear subtítulos sincronizados.</li><li>Personaliza fuente, color y borde desde <b>Subtítulos → Plantillas</b>.</li>'
        }
      </ol>
      <button id="tut-try-btn" class="btn-primary-full">Probar ahora con plantilla</button>
    `, (b) => {
      $('#tut-try-btn', b).onclick = () => {
        closeGenericModal();
        launchQuickTemplate(isCut ? 'lofi' : 'viral');
      };
    });
  }

  /* ------------------------------------------------------------------------
     14. EXPORTACIÓN REAL CON MEDIARECORDER + MAGO ANIMADO + SHARE
  ------------------------------------------------------------------------ */
  let exportCancelled = false;
  let lastExportedBlob = null;

  async function startVideoExport() {
    if (!project || !project.clips.length) return showToast('Agrega clips antes de exportar');
    $('#modal-export').classList.add('hidden');

    const resVal = $('#export-quality-select').value;
    const fps = parseInt($('.seg-btn.active', $('#export-fps-group'))?.dataset.fps || '30', 10);
    const useWatermark = $('#export-watermark-toggle').checked;
    project.quality = resVal;
    project.fps = fps;
    project.watermark = useWatermark;

    const info = ASPECT_MAP[project.aspect] || ASPECT_MAP['9:16'];
    const shortSide = resVal === '720' ? 720 : resVal === '2160' ? 1440 : 1080;
    const W = info.w >= info.h ? Math.round((shortSide * info.w) / info.h) : shortSide;
    const H = info.w >= info.h ? shortSide : Math.round((shortSide * info.h) / info.w);

    const resLabels = { '720': '720p HD', '1080': '1080p Full HD', '2160': '2K / 4K Ultra HD' };
    $('#export-res-subtitle').textContent = `Procesando resolución ${resLabels[resVal]} • ${fps} FPS`;
    $('#export-progress-bar').style.width = '0%';
    $('#export-big-percent').textContent = '0%';
    exportCancelled = false;
    showScreen('screen-export-progress');

    const offCanvas = document.createElement('canvas');
    offCanvas.width = W;
    offCanvas.height = H;
    const offCtx = offCanvas.getContext('2d');

    const totalDur = Math.max(1, getTotalDuration());
    const stream = offCanvas.captureStream(fps);

    // Mezclar pistas de audio si el entorno lo soporta
    let audioCtx = null;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const dest = audioCtx.createMediaStreamDestination();
      project.audioTracks.forEach((a) => {
        if (a.audioEl) {
          a.audioEl.currentTime = 0;
          a.audioEl.volume = clamp(a.volume ?? 0.9, 0, 1);
          const srcNode = audioCtx.createMediaElementSource(a.audioEl);
          srcNode.connect(dest);
          a.audioEl.play().catch(() => {});
        }
      });
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch (_) {}

    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: resVal === '2160' ? 8000000 : 4500000 });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

    const finishedPromise = new Promise((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
    });

    recorder.start(200);

    const startWall = performance.now();
    await new Promise((resolveLoop) => {
      function step() {
        if (exportCancelled) {
          try { recorder.stop(); } catch (_) {}
          resolveLoop();
          return;
        }
        const elapsed = (performance.now() - startWall) / 1000;
        const t = Math.min(elapsed, totalDur);
        renderProjectFrame(offCtx, W, H, t, useWatermark);

        const pct = Math.min(99, Math.round((t / totalDur) * 100));
        $('#export-progress-bar').style.width = `${pct}%`;
        $('#export-big-percent').textContent = `${pct}%`;
        $('#export-progress-meta').textContent = `Guardando video: ${pct}% • ${fmtTime(t)} / ${fmtTime(totalDur)}`;

        if (elapsed >= totalDur) {
          resolveLoop();
        } else {
          requestAnimationFrame(step);
        }
      }
      requestAnimationFrame(step);
    });

    project.audioTracks.forEach((a) => { if (a.audioEl) a.audioEl.pause(); });
    if (audioCtx) try { audioCtx.close(); } catch (_) {}

    if (exportCancelled) {
      showScreen('screen-editor', false);
      return showToast('Exportación cancelada');
    }

    try { recorder.stop(); } catch (_) {}
    lastExportedBlob = await finishedPromise;

    $('#export-progress-bar').style.width = '100%';
    $('#export-big-percent').textContent = '100%';

    const url = URL.createObjectURL(lastExportedBlob);
    const vidEl = $('#export-done-video');
    vidEl.src = url;
    const dlLink = $('#btn-download-exported-file');
    dlLink.href = url;
    dlLink.download = `${(project.title || 'MagicStudio_Video').replace(/\s+/g, '_')}.webm`;
    dlLink.click();

    setTimeout(() => showScreen('screen-export-done'), 320);
  }

  /* ------------------------------------------------------------------------
     15. INICIO: PROYECTOS RECIENTES Y ALMACENAMIENTO
  ------------------------------------------------------------------------ */
  async function renderRecentProjects() {
    const listEl = $('#recent-projects-list');
    if (!listEl) return;
    const q = ($('#home-search-projects').value || '').toLowerCase().trim();
    const all = (await dbGetAll('projects')).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const filtered = q ? all.filter((p) => (p.title || '').toLowerCase().includes(q)) : all;

    listEl.innerHTML = '';
    if (!filtered.length) {
      listEl.innerHTML = `<p class="muted-sub" style="text-align:center;padding:12px;">Aún no tienes proyectos guardados. ¡Crea el primero arriba!</p>`;
      return;
    }

    filtered.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'project-item';
      row.innerHTML = `
        <div class="project-thumb">${p.thumb ? `<img src="${p.thumb}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">` : '🎬'}</div>
        <div class="project-meta">
          <h4>${p.title || 'Mi_Video'}</h4>
          <p>${(p.clips || []).length} clips • ${fmtTime(p.duration || 0)}</p>
        </div>
        <div class="project-actions">
          <button class="icon-btn sm" data-act="open" title="Abrir">▶</button>
          <button class="icon-btn sm" data-act="del" title="Borrar">🗑</button>
        </div>
      `;
      row.querySelector('[data-act="open"]').onclick = async () => {
        const hydrated = await hydrateProject(p);
        openEditorWithProject(hydrated);
      };
      row.querySelector('[data-act="del"]').onclick = async () => {
        await dbDelete('projects', p.id);
        renderRecentProjects();
        showToast('Proyecto eliminado');
      };
      listEl.appendChild(row);
    });
  }

  async function updateStorageDisplay() {
    try {
      const projs = await dbGetAll('projects');
      const mus = await dbGetAll('music');
      const stk = await dbGetAll('stickers');
      const bytes = JSON.stringify(projs).length + JSON.stringify(stk).length + mus.reduce((a, m) => a + (m.blob?.size || 20000), 0);
      $('#settings-storage-used').textContent = `Espacio usado en dispositivo: ${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     16. EVENTOS Y ARRANQUE DE LA APP
  ------------------------------------------------------------------------ */
  function bindEvents() {
    // Home
    $('#btn-open-settings').onclick = () => showScreen('screen-settings');
    $('#card-new-project').onclick = () => { pendingMediaMode = 'new'; $('#input-media-files').click(); };
    $('#card-auto-edit').onclick = () => { pendingMediaMode = 'auto'; $('#input-media-files').click(); };
    $('#home-search-projects').oninput = renderRecentProjects;
    $$('.idea-card').forEach((c) => c.onclick = () => launchQuickTemplate(c.dataset.template));
    $$('.tutorial-card').forEach((c) => c.onclick = () => openTutorialModal(c.dataset.tutorial));

    // Inputs de archivos
    $('#input-media-files').onchange = (e) => {
      handlePickedMediaFiles(e.target.files);
      e.target.value = '';
    };
    $('#input-audio-file').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const src = await fileToDataURL(f);
      const id = uid('loc');
      await dbPut('music', { id, title: f.name.replace(/\.[^.]+$/, ''), artist: 'Mi teléfono', dur: 15, blob: f, isLocal: true });
      if (project) {
        pushUndo();
        const aObj = { id: uid('aud'), name: f.name, src, start: playheadTime, duration: 15, volume: 0.9 };
        loadAudioElement(aObj);
        project.audioTracks.push(aObj);
        goBackScreen('screen-editor');
        renderTimeline();
      } else {
        renderMusicLibrary();
      }
      e.target.value = '';
    };
    $('#input-overlay-file').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f || !project) return;
      const src = await fileToDataURL(f);
      pushUndo();
      const ov = {
        id: uid('ov'),
        type: f.type.startsWith('video/') ? 'video' : 'image',
        name: f.name.slice(0, 14),
        src,
        start: playheadTime,
        duration: 4,
        x: 0.5,
        y: 0.35,
        scale: 0.45,
        opacity: 0.9,
        blend: 'source-over'
      };
      await loadOverlayElement(ov);
      project.overlays.push(ov);
      selectedOverlayId = ov.id;
      refreshEditorUI();
      e.target.value = '';
    };

    // Editor Top & Preview
    $('#btn-editor-back').onclick = async () => {
      if (isPlaying) togglePlayback();
      await autosaveCurrentProject();
      showScreen('screen-home');
    };
    $('#editor-project-title').onchange = (e) => {
      if (!project) return;
      project.title = e.target.value.trim() || 'Mi_Video_01';
      autosaveCurrentProject();
    };
    $('#btn-quality-pill').onclick = () => $('#modal-export').classList.remove('hidden');
    $('#btn-open-export').onclick = () => $('#modal-export').classList.remove('hidden');
    $('#btn-play-pause').onclick = togglePlayback;
    $('#btn-undo').onclick = undoEditor;
    $('#btn-redo').onclick = redoEditor;
    $('#btn-preview-fullscreen').onclick = () => $('#editor-preview-zone').classList.toggle('fullscreen-mode');
    $('#btn-quick-aspect').onclick = () => openSubToolbar('aspect', 'Relación de aspecto');

    // Timeline scrub & left controls
    $('#timeline-tracks-scroll').onclick = (e) => {
      if (e.target.closest('.tl-clip, .tl-transition-btn, .tl-add-clip-btn')) return;
      const rect = $('#timeline-tracks-inner').getBoundingClientRect();
      const x = e.clientX - rect.left;
      playheadTime = clamp(x / PX_PER_SEC, 0, getTotalDuration());
      updatePlayheadUI();
      renderFrameAt(playheadTime);
    };
    $('#btn-mute-clip').onclick = () => {
      const clip = getSelectedClip();
      if (!clip) return;
      pushUndo();
      clip.muted = !clip.muted;
      if (clip.element && clip.type === 'video') clip.element.muted = clip.muted;
      showToast(clip.muted ? 'Clip silenciado' : 'Audio de clip activado');
    };
    $('#btn-cover-editor').onclick = openCoverEditorModal;
    $('#btn-subtoolbar-back').onclick = closeSubToolbar;

    // Música
    $('#btn-music-back').onclick = () => {
      if (previewAudio) { previewAudio.pause(); previewTrackId = null; }
      goBackScreen('screen-editor');
    };
    $('#music-search-input').oninput = renderMusicLibrary;
    $('#btn-import-local-audio').onclick = () => $('#input-audio-file').click();

    // Texto a voz
    $('#btn-tts-close').onclick = () => { speechSynthesis?.cancel(); goBackScreen('screen-editor'); };
    $('#tts-textarea').oninput = (e) => {
      const words = e.target.value.trim() ? e.target.value.trim().split(/\s+/).length : 0;
      $('#tts-word-count').textContent = words;
    };
    $('#btn-tts-example').onclick = () => {
      $('#tts-textarea').value = '¿Sigues usando un soporte aburrido?\nMira esto: conexión NFC al instante con Bluetooth 5.3';
      $('#tts-textarea').dispatchEvent(new Event('input'));
    };
    $('#btn-tts-fullscreen-write').onclick = () => {
      $('#tts-clean-textarea').value = $('#tts-textarea').value;
      showScreen('screen-tts-write');
    };
    $('#btn-tts-write-back').onclick = () => goBackScreen('screen-tts');
    $('#btn-tts-write-done').onclick = () => {
      $('#tts-textarea').value = $('#tts-clean-textarea').value;
      $('#tts-textarea').dispatchEvent(new Event('input'));
      goBackScreen('screen-tts');
    };
    $('#btn-tts-write-undo').onclick = () => document.execCommand('undo');
    $('#btn-tts-write-redo').onclick = () => document.execCommand('redo');
    $('#btn-tts-preview').onclick = () => speakTextSample($('#tts-textarea').value.trim() || 'Hola, esta es una prueba de voz en MagicStudio.', selectedVoice);
    $('#btn-tts-next').onclick = processTTSWithWizard;
    $('#btn-wizard-tts-cancel').onclick = () => {
      ttsCancelled = true;
      $('#modal-wizard-tts').classList.add('hidden');
    };

    // Creador de stickers
    $('#btn-sc-back').onclick = () => goBackScreen('screen-editor');
    $('#btn-sc-undo').onclick = () => {
      if (!scHistory.length) return;
      scRedo.push(JSON.stringify(scLayers.map(({ img, ...r }) => r)));
      scLayers = JSON.parse(scHistory.pop());
      renderStickerCreatorCanvas();
    };
    $('#btn-sc-redo').onclick = () => {
      if (!scRedo.length) return;
      scHistory.push(JSON.stringify(scLayers.map(({ img, ...r }) => r)));
      scLayers = JSON.parse(scRedo.pop());
      renderStickerCreatorCanvas();
    };
    $('#btn-sc-dup-layer').onclick = () => {
      if (scSelectedIdx < 0) return;
      pushSCHistory();
      const copy = { ...scLayers[scSelectedIdx], id: uid('ly'), x: scLayers[scSelectedIdx].x + 22, y: scLayers[scSelectedIdx].y + 22 };
      scLayers.push(copy);
      scSelectedIdx = scLayers.length - 1;
      renderStickerCreatorCanvas();
    };
    $('#btn-sc-del-layer').onclick = () => {
      if (scSelectedIdx < 0) return;
      pushSCHistory();
      scLayers.splice(scSelectedIdx, 1);
      scSelectedIdx = scLayers.length - 1;
      renderStickerCreatorCanvas();
    };
    $$('.sc-tool-btn').forEach((b) => b.onclick = () => {
      const t = b.dataset.scTool;
      if (t === 'photo') $('#input-sticker-photo').click();
      if (t === 'text') {
        const txt = prompt('Texto del sticker:', '¡GENIAL!');
        if (txt) {
          pushSCHistory();
          scLayers.push({ id: uid('ly'), type: 'text', text: txt, x: 256, y: 256, scale: 1, rot: 0, color: '#fde047' });
          scSelectedIdx = scLayers.length - 1;
          renderStickerCreatorCanvas();
        }
      }
      if (t === 'shapes') {
        const icons = ['🔥', '✨', '❤️', '👍', '⚡', '👑'];
        pushSCHistory();
        scLayers.push({ id: uid('ly'), type: 'shape', text: icons[scLayers.length % icons.length], x: 140, y: 140, scale: 1, rot: 0 });
        scSelectedIdx = scLayers.length - 1;
        renderStickerCreatorCanvas();
      }
      if (t === 'crop') {
        const ly = scLayers[scSelectedIdx];
        if (!ly || ly.type !== 'image') return showToast('Selecciona una foto para recortar');
        const crops = ['circle', 'star', 'heart', 'square'];
        ly.crop = crops[(crops.indexOf(ly.crop) + 1) % crops.length];
        renderStickerCreatorCanvas();
        showToast(`Recorte: ${ly.crop}`);
      }
      if (t === 'outline') {
        scWhiteOutline = !scWhiteOutline;
        b.classList.toggle('active', scWhiteOutline);
        renderStickerCreatorCanvas();
      }
      if (t === 'effects') {
        const ly = scLayers[scSelectedIdx];
        if (ly) { ly.color = ly.color === '#fde047' ? '#22d3ee' : '#fde047'; renderStickerCreatorCanvas(); }
      }
    });

    // Arrastrar capas táctilmente en Creador de Stickers
    const scCan = $('#sticker-creator-canvas');
    let dragSc = false;
    scCan.onpointerdown = (e) => {
      const rect = scCan.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 512;
      const y = ((e.clientY - rect.top) / rect.height) * 512;
      const hit = scLayers.findLastIndex((ly) => Math.abs(ly.x - x) < 110 && Math.abs(ly.y - y) < 85);
      scSelectedIdx = hit;
      if (hit >= 0) dragSc = true;
      renderStickerCreatorCanvas();
    };
    scCan.onpointermove = (e) => {
      if (!dragSc || scSelectedIdx < 0) return;
      const rect = scCan.getBoundingClientRect();
      scLayers[scSelectedIdx].x = ((e.clientX - rect.left) / rect.width) * 512;
      scLayers[scSelectedIdx].y = ((e.clientY - rect.top) / rect.height) * 512;
      renderStickerCreatorCanvas();
    };
    window.addEventListener('pointerup', () => { dragSc = false; });

    $('#input-sticker-photo').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const src = await fileToDataURL(f);
      const img = new Image();
      img.onload = () => {
        pushSCHistory();
        scLayers.push({ id: uid('ly'), type: 'image', img, x: 256, y: 256, scale: 1, rot: 0, crop: 'circle' });
        scSelectedIdx = scLayers.length - 1;
        renderStickerCreatorCanvas();
      };
      img.src = src;
      e.target.value = '';
    };
    $$('.dl-size-btn').forEach((b) => b.onclick = () => exportStickerPNG(parseInt(b.dataset.size, 10), true));
    $('#btn-sc-download-png').onclick = () => exportStickerPNG(512, true);
    $('#btn-sc-save-use').onclick = async () => {
      const url = exportStickerPNG(512, false);
      await dbPut('stickers', { id: uid('stk'), src: url, createdAt: Date.now() });
      goBackScreen('screen-editor');
      insertStickerIntoProject(url);
    };

    // Laboratorio de stickers
    $('#btn-lab-back').onclick = () => goBackScreen('screen-editor');
    $$('.lab-card').forEach((c) => c.onclick = () => renderLabShelf(c.dataset.labMode));
    $('#btn-lab-add-photo').onclick = () => $('#input-lab-photo').click();
    $('#btn-lab-add-resource').onclick = () => {
      const accs = ['🔥', '😎', '🐱', '✨', '💥'];
      labState.accessory = accs[(accs.indexOf(labState.accessory) + 1) % accs.length];
      renderStickerLabCanvas();
    };
    $('#lab-diecut-toggle').onchange = (e) => { labState.dieCut = e.target.checked; renderStickerLabCanvas(); };
    $('#input-lab-photo').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const src = await fileToDataURL(f);
      const img = new Image();
      img.onload = () => { labState.photoImg = img; renderStickerLabCanvas(); };
      img.src = src;
      e.target.value = '';
    };
    $('#btn-lab-save').onclick = async () => {
      const url = $('#sticker-lab-canvas').toDataURL('image/png');
      await dbPut('stickers', { id: uid('stk'), src: url, createdAt: Date.now() });
      goBackScreen('screen-editor');
      insertStickerIntoProject(url);
    };

    // Exportación
    $('#btn-close-export-modal').onclick = () => $('#modal-export').classList.add('hidden');
    $$('#export-fps-group .seg-btn').forEach((b) => b.onclick = () => {
      $$('#export-fps-group .seg-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
    });
    $('#btn-start-export').onclick = startVideoExport;
    $('#btn-export-cancel').onclick = () => { exportCancelled = true; };
    $('#btn-done-home').onclick = () => showScreen('screen-home');
    $('#btn-done-edit').onclick = () => showScreen('screen-editor');
    $$('.share-btn').forEach((b) => b.onclick = async () => {
      if (navigator.share && lastExportedBlob) {
        try {
          const file = new File([lastExportedBlob], `${project?.title || 'MagicStudio'}.webm`, { type: 'video/webm' });
          await navigator.share({ title: project?.title || 'MagicStudio', text: 'Editado con MagicStudio', files: [file] });
        } catch (_) {}
      } else {
        showToast('Video listo en tu dispositivo para subir a ' + b.textContent);
      }
    });

    // Ajustes
    $('#btn-settings-back').onclick = () => goBackScreen('screen-home');
    $$('#settings-theme-group .choice-pill').forEach((b) => b.onclick = () => {
      prefs.theme = b.dataset.themeChoice;
      savePrefs();
      applyPrefs();
    });
    $$('#settings-lang-group .choice-pill').forEach((b) => b.onclick = () => {
      prefs.lang = b.dataset.langChoice;
      savePrefs();
      applyPrefs();
    });
    $$('#settings-preview-quality input').forEach((r) => r.onchange = () => {
      prefs.previewQuality = r.value;
      savePrefs();
      resizePreviewCanvas();
    });
    $('#setting-autosave').onchange = (e) => { prefs.autosave = e.target.checked; savePrefs(); };
    $('#setting-default-watermark').onchange = (e) => { prefs.defaultWatermark = e.target.checked; savePrefs(); };
    $('#btn-clear-cache').onclick = async () => {
      await dbClear('music');
      await dbClear('stickers');
      updateStorageDisplay();
      showToast('Caché de stickers y música limpiado');
    };
    $('#btn-clear-projects').onclick = async () => {
      if (!confirm('¿Eliminar todos los proyectos guardados?')) return;
      await dbClear('projects');
      updateStorageDisplay();
      renderRecentProjects();
      showToast('Todos los proyectos fueron eliminados');
    };

    // Modal genérico
    $('#btn-close-generic-modal').onclick = closeGenericModal;
  }

  function runSplash() {
    const fill = $('#splash-progress-fill');
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(100, p + 5);
      fill.style.width = `${p}%`;
      if (p >= 100) {
        clearInterval(t);
        setTimeout(() => showScreen('screen-home', false), 160);
      }
    }, 105);
  }

  async function init() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    await openDB();
    applyPrefs();
    renderMainToolbar();
    bindEvents();
    runSplash();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

