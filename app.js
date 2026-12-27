import { TEMPLATES, CATEGORIES, getTemplateById } from './templates.js';

/* ===========================
   State
   =========================== */
const state = {
  filter: 'all',
  template: null,
  // per slot id: { file, url, type:'image'|'video', imgEl, videoEl, zoom, offsetX, offsetY, naturalW, naturalH }
  slotData: {},
  activeSlotId: null,
  dragging: false,
  dragPointerId: null,
  dragStart: null,
  renderingVideo: false,
  rafId: null,
  exportBusy: false,
};

/* ===========================
   DOM refs
   =========================== */
const $ = (id) => document.getElementById(id);
const galleryView = $('galleryView');
const editorView = $('editorView');
const templateGrid = $('templateGrid');
const filterBar = $('filterBar');
const galleryCount = $('galleryCount');
const brandHome = $('brandHome');
const backBtn = $('backBtn');
const editorEyebrow = $('editorEyebrow');
const editorTitle = $('editorTitle');
const editorMeta = $('editorMeta');
const canvasStage = $('canvasStage');
const canvasFrame = $('canvasFrame');
const mainCanvas = $('mainCanvas');
const canvasEmptyHint = $('canvasEmptyHint');
const previewSizeHint = $('previewSizeHint');
const outputBadge = $('outputBadge');
const previewNote = $('previewNote');
const slotsList = $('slotsList');
const slotProgress = $('slotProgress');
const adjustTarget = $('adjustTarget');
const zoomRange = $('zoomRange');
const offsetXRange = $('offsetXRange');
const offsetYRange = $('offsetYRange');
const zoomVal = $('zoomVal');
const offsetXVal = $('offsetXVal');
const offsetYVal = $('offsetYVal');
const btnReset = $('btnReset');
const btnExport = $('btnExport');
const btnExportText = $('btnExportText');
const exportNote = $('exportNote');
const shareCard = $('shareCard');
const shareDesc = $('shareDesc');
const btnDownloadAgain = $('btnDownloadAgain');
const btnCopyCaption = $('btnCopyCaption');
const fileInput = $('fileInput');
const toastWrap = $('toastWrap');

const ctx = mainCanvas.getContext('2d');

/* ===========================
   Utilities
   =========================== */
function showToast(msg, type = '') {
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' toast--error' : type === 'success' ? ' toast--success' : '');
  el.textContent = msg;
  toastWrap.appendChild(el);
  setTimeout(() => { el.remove(); }, 2900);
}

function aspectRatioPadding(aspectRatio) {
  const [w, h] = aspectRatio.split(':').map(Number);
  return (h / w) * 100;
}

function slotTypeLabel(slot) {
  if (slot.type === 'video') return '影片';
  if (slot.type === 'image') return '圖片';
  return '圖片/影片';
}

function slotTypeBadgeClass(slot) {
  if (slot.type === 'video') return 'slot-card__badge slot-card__badge--video';
  return 'slot-card__badge slot-card__badge--image';
}

function countFilled() {
  if (!state.template) return 0;
  return state.template.slots.filter(s => {
    const d = state.slotData[s.id];
    return d && (d.imgEl || d.videoEl);
  }).length;
}

function allSlotsFilled() {
  if (!state.template) return false;
  return countFilled() === state.template.slots.length;
}

function fileNameShort(name, max = 22) {
  if (!name) return '';
  if (name.length <= max) return name;
  const dot = name.lastIndexOf('.');
  const ext = dot > -1 ? name.slice(dot) : '';
  const base = name.slice(0, max - ext.length - 2);
  return base + '…' + ext;
}

function getSlotData(id) {
  if (!state.slotData[id]) {
    state.slotData[id] = { file: null, url: null, type: null, imgEl: null, videoEl: null, zoom: 1, offsetX: 0, offsetY: 0, naturalW: 0, naturalH: 0, cutout: false };
  }
  return state.slotData[id];
}

function revokeSlotMedia(id) {
  const d = state.slotData[id];
  if (!d) return;
  if (d.url) { try { URL.revokeObjectURL(d.url); } catch (e) {} }
  if (d.videoEl) {
    try { d.videoEl.pause(); d.videoEl.removeAttribute('src'); d.videoEl.load(); } catch (e) {}
  }
  state.slotData[id] = { file: null, url: null, type: null, imgEl: null, videoEl: null, zoom: 1, offsetX: 0, offsetY: 0, naturalW: 0, naturalH: 0, cutout: false };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ===========================
   Routing / Views
   =========================== */
function showGallery(push = false) {
  stopRenderLoop();
  editorView.classList.remove('view--active');
  editorView.setAttribute('aria-hidden', 'true');
  galleryView.classList.add('view--active');
  galleryView.removeAttribute('aria-hidden');
  if (push) {
    const url = new URL(location.href);
    url.searchParams.delete('tpl');
    history.pushState({ view: 'gallery' }, '', url);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openTemplate(id, push = false) {
  const tpl = getTemplateById(id);
  if (!tpl) {
    showToast('找不到這個模板', 'error');
    return;
  }
  state.template = tpl;
  state.slotData = {};
  state.activeSlotId = tpl.slots[0] ? tpl.slots[0].id : null;
  state.dragging = false;
  state.exportBusy = false;
  shareCard.classList.remove('is-visible');
  shareCard.setAttribute('aria-hidden', 'true');

  galleryView.classList.remove('view--active');
  galleryView.setAttribute('aria-hidden', 'true');
  editorView.classList.add('view--active');
  editorView.removeAttribute('aria-hidden');

  renderEditor();
  if (push) {
    const url = new URL(location.href);
    url.searchParams.set('tpl', id);
    history.pushState({ view: 'editor', tpl: id }, '', url);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleRouteFromLocation() {
  const params = new URLSearchParams(location.search);
  const tplId = params.get('tpl');
  if (tplId && getTemplateById(tplId)) {
    openTemplate(tplId, false);
  } else {
    showGallery(false);
  }
}

window.addEventListener('popstate', () => {
  handleRouteFromLocation();
});

/* ===========================
   Gallery rendering
   =========================== */
function renderFilters() {
  const chips = filterBar.querySelectorAll('.filter-chip');
  chips.forEach(chip => {
    const f = chip.getAttribute('data-filter');
    chip.classList.toggle('is-active', f === state.filter);
  });
}

function getFilteredTemplates() {
  if (state.filter === 'all') return TEMPLATES;
  return TEMPLATES.filter(t => t.category === state.filter);
}

function buildThumbCanvas(tpl) {
  // Create a small canvas for the card thumbnail
  const c = document.createElement('canvas');
  const [aw, ah] = tpl.aspectRatio.split(':').map(Number);
  const baseW = 360;
  const w = baseW;
  const h = Math.round(baseW * ah / aw);
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  drawTemplate(g, tpl, w, h, 1, true);
  return c;
}

function renderGallery() {
  renderFilters();
  const list = getFilteredTemplates();
  galleryCount.textContent = `${list.length} 個模板`;

  templateGrid.innerHTML = '';
  list.forEach(tpl => {
    const card = document.createElement('button');
    card.className = 'tpl-card';
    card.setAttribute('data-id', tpl.id);
    card.setAttribute('data-cat', tpl.category);
    card.setAttribute('aria-label', `開啟 ${tpl.name} 模板`);

    const slotCount = tpl.slots.length;
    const slotText = `需 ${slotCount} ${slotCount > 1 ? '份素材' : '份素材'}`;
    const typeBadge = tpl.outputType === 'video'
      ? `<span class="tpl-card__type-badge tpl-card__type-badge--video">▶ 影片</span>`
      : `<span class="tpl-card__type-badge">✦ 圖片</span>`;

    card.innerHTML = `
      <div class="tpl-card__thumb" style="aspect-ratio:${tpl.aspectRatio.replace(':',' / ')};">
        <span class="tpl-card__ratio-badge">${tpl.aspectRatio}</span>
        ${typeBadge}
      </div>
      <div class="tpl-card__body">
        <h3 class="tpl-card__name">${escapeHtml(tpl.name)}</h3>
        <p class="tpl-card__desc">${escapeHtml(tpl.description)}</p>
        <div class="tpl-card__footer">
          <span class="tpl-card__slots"><span class="tpl-card__slots-icon">⬒</span>${slotText}</span>
          <span class="tpl-card__cta">開始製作 <span class="tpl-card__cta-arrow">→</span></span>
        </div>
      </div>
    `;

    // insert thumb canvas
    const thumbWrap = card.querySelector('.tpl-card__thumb');
    const thumbCanvas = buildThumbCanvas(tpl);
    thumbCanvas.style.width = '100%';
    thumbCanvas.style.height = '100%';
    thumbCanvas.style.display = 'block';
    thumbCanvas.setAttribute('aria-hidden', 'true');
    thumbWrap.insertBefore(thumbCanvas, thumbWrap.firstChild);

    card.addEventListener('click', () => openTemplate(tpl.id, true));
    templateGrid.appendChild(card);
  });
}

filterBar.addEventListener('click', (e) => {
  const chip = e.target.closest('.filter-chip');
  if (!chip) return;
  const f = chip.getAttribute('data-filter');
  if (!f || f === state.filter) return;
  state.filter = f;
  renderGallery();
});

/* ===========================
   Editor rendering
   =========================== */
function renderEditor() {
  const tpl = state.template;
  if (!tpl) return;

  editorEyebrow.textContent = `${categoryLabel(tpl.category)} · ${tpl.aspectRatio}`;
  editorTitle.textContent = tpl.name;

  // Meta pills
  editorMeta.innerHTML = `
    <span class="meta-pill meta-pill--accent">${tpl.aspectRatio}</span>
    <span class="meta-pill">${tpl.outputType === 'video' ? 'MP4 影片' : 'PNG 圖片'}</span>
    <span class="meta-pill">需 ${tpl.slots.length} 份素材</span>
  `;

  // Canvas size
  mainCanvas.width = tpl.width;
  mainCanvas.height = tpl.height;
  previewSizeHint.textContent = `${tpl.width} × ${tpl.height}`;
  outputBadge.textContent = tpl.outputType === 'video' ? `輸出 WebM/MP4（約 ${tpl.duration || 3}s）` : '輸出 PNG';

  // Frame aspect
  applyFrameAspect();
  renderSlotsList();
  syncAdjustUI();
  updateProgress();
  updateExportNote();
  drawMain();
  startRenderLoopIfNeeded();
}

function categoryLabel(cat) {
  const map = { reel: '直式短片', post: '貼文梗圖', movie: '橫式電影' };
  return map[cat] || '模板';
}

function applyFrameAspect() {
  const tpl = state.template;
  if (!tpl) return;
  const [aw, ah] = tpl.aspectRatio.split(':').map(Number);
  const ratio = aw / ah;

  // Determine max height based on viewport so preview is fully visible
  const isMobile = window.innerWidth < 980;
  const maxH = isMobile ? Math.min(window.innerHeight * 0.58, 620) : Math.min(window.innerHeight * 0.72, 760);
  const stageW = canvasStage.clientWidth - 20; // padding
  let frameW = stageW;
  let frameH = frameW / ratio;
  if (frameH > maxH) {
    frameH = maxH;
    frameW = frameH * ratio;
  }
  canvasFrame.style.width = Math.floor(frameW) + 'px';
  canvasFrame.style.height = Math.floor(frameH) + 'px';
}

window.addEventListener('resize', () => {
  if (state.template && editorView.classList.contains('view--active')) {
    applyFrameAspect();
  }
});

function renderSlotsList() {
  const tpl = state.template;
  if (!tpl) return;
  slotsList.innerHTML = '';

  tpl.slots.forEach((slot, index) => {
    const d = getSlotData(slot.id);
    const filled = !!(d.imgEl || d.videoEl);
    const isActive = state.activeSlotId === slot.id;

    const card = document.createElement('div');
    card.className = 'slot-card' + (isActive ? ' is-active' : '');
    card.setAttribute('data-slot-id', slot.id);
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `選取${slot.label}卡槽`);

    const typeLabel = slotTypeLabel(slot);
    const badgeClass = slotTypeBadgeClass(slot);
    const accept = slot.accept || (slot.type === 'video' ? 'video/*' : 'image/*');

    let thumbInner = `<div class="slot-thumb__empty" aria-hidden="true">${slot.type === 'video' ? '🎬' : '🖼️'}</div>`;
    if (d.imgEl) {
      thumbInner = `<img src="${escapeHtml(d.url)}" alt="${escapeHtml(slot.label)}預覽" />`;
    } else if (d.videoEl) {
      thumbInner = `<video src="${escapeHtml(d.url)}" muted playsinline preload="metadata"></video><span class="slot-thumb__play">▶</span>`;
    }

    const fileMeta = d.file ? fileNameShort(d.file.name, 26) : '尚未上傳';
    const dimsMeta = (d.naturalW && d.naturalH) ? `${d.naturalW}×${d.naturalH}` : (slot.suggestedRatio || '');
    const limitText = slot.type === 'video' ? '限制：影片（建議 3-5 秒內）' : (slot.type === 'image' ? '限制：圖片' : '限制：圖片或影片');
    const cutoutChecked = d.cutout ? 'checked' : '';

    card.innerHTML = `
      <div class="slot-card__top">
        <div class="slot-card__info">
          <p class="slot-card__label">${index + 1}. ${escapeHtml(slot.label)}</p>
          <p class="slot-card__hint">${escapeHtml(slot.hint || '')}</p>
        </div>
        <span class="${badgeClass}">${typeLabel}</span>
      </div>
      <div class="slot-card__body">
        <div class="slot-thumb" data-thumb-for="${escapeHtml(slot.id)}">
          ${thumbInner}
        </div>
        <div class="slot-card__actions">
          <button class="btn btn--secondary btn--sm" data-action="pick" data-slot-id="${escapeHtml(slot.id)}" type="button">
            ${filled ? '更換素材' : '上傳素材'}
          </button>
          ${filled ? `<button class="btn btn--ghost btn--sm" data-action="clear" data-slot-id="${escapeHtml(slot.id)}" type="button">移除</button>` : `<span class="slot-card__suggest">建議：${escapeHtml(slot.suggestedRatio || (slot.type === 'video' ? '短影片' : '照片'))}</span>`}
        </div>
      </div>
      <div class="slot-card__meta">
        <span class="slot-card__filename" title="${escapeHtml(d.file ? d.file.name : '')}">${escapeHtml(fileMeta)}</span>
        <span class="slot-card__dims">${escapeHtml(dimsMeta)}</span>
      </div>
      <div class="slot-card__meta" style="margin-top:4px;">
        <span class="slot-card__filename" style="color:#94929f;">${escapeHtml(limitText)}</span>
        <span class="slot-card__dims">建議比例 ${escapeHtml(slot.suggestedRatio || '-')}</span>
      </div>
      <div class="cutout-row">
        <div class="cutout-row__label">
          <span class="cutout-row__title">一鍵人像去背 <span class="cutout-row__badge">即將推出</span></span>
          <span class="cutout-row__desc">預留功能：上傳人像後可自動去背（需後端/模型支援）</span>
        </div>
        <label class="switch" aria-label="一鍵人像去背（預留功能）">
          <input type="checkbox" data-action="cutout" data-slot-id="${escapeHtml(slot.id)}" ${cutoutChecked} />
          <span class="switch__track"></span>
        </label>
      </div>
    `;

    // click to select active
    card.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) return; // handled below
      setActiveSlot(slot.id);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const actionBtn = e.target.closest('[data-action]');
        if (actionBtn) return;
        e.preventDefault();
        setActiveSlot(slot.id);
      }
    });

    slotsList.appendChild(card);
  });

  // wire actions
  slotsList.querySelectorAll('[data-action="pick"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerPick(btn.getAttribute('data-slot-id'));
    });
  });
  slotsList.querySelectorAll('[data-action="clear"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      clearSlot(btn.getAttribute('data-slot-id'));
    });
  });
  slotsList.querySelectorAll('[data-action="cutout"]').forEach(input => {
    input.addEventListener('change', (e) => {
      e.stopPropagation();
      const slotId = input.getAttribute('data-slot-id');
      const d = getSlotData(slotId);
      d.cutout = input.checked;
      // placeholder behaviour: keep state, show message
      if (input.checked) {
        showToast('去背功能為預留開關，正式版將接入去背模型', 'success');
      }
    });
  });
}

function setActiveSlot(slotId) {
  state.activeSlotId = slotId;
  // update active class without full rebuild to preserve inputs focus feel
  slotsList.querySelectorAll('.slot-card').forEach(card => {
    card.classList.toggle('is-active', card.getAttribute('data-slot-id') === slotId);
  });
  syncAdjustUI();
  drawMain();
}

function updateProgress() {
  if (!state.template) return;
  const filled = countFilled();
  const total = state.template.slots.length;
  slotProgress.textContent = `${filled} / ${total} 已上傳`;
}

function updateExportNote() {
  if (!state.template) return;
  if (state.template.outputType === 'video') {
    exportNote.textContent = '影片模板將匯出為 WebM 短片（瀏覽器本機合成）。若瀏覽器不支援影片錄製，請改用圖片模板。';
  } else {
    exportNote.textContent = '將在瀏覽器本機合成 PNG，素材不會上傳到伺服器。';
  }
}

/* ===========================
   File picking & slot data
   =========================== */
let pendingSlotId = null;

function triggerPick(slotId) {
  const tpl = state.template;
  if (!tpl) return;
  const slot = tpl.slots.find(s => s.id === slotId);
  if (!slot) return;
  pendingSlotId = slotId;
  fileInput.value = '';
  fileInput.accept = slot.accept || (slot.type === 'video' ? 'video/*' : 'image/*');
  fileInput.click();
}

fileInput.addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  const slotId = pendingSlotId;
  pendingSlotId = null;
  if (!file || !slotId || !state.template) return;
  const slot = state.template.slots.find(s => s.id === slotId);
  if (!slot) return;

  // Validate type
  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');
  if (slot.type === 'image' && !isImage) {
    showToast('這個卡槽只接受圖片檔', 'error');
    return;
  }
  if (slot.type === 'video' && !isVideo) {
    showToast('這個卡槽只接受影片檔', 'error');
    return;
  }
  if (!isImage && !isVideo) {
    showToast('不支援的檔案格式', 'error');
    return;
  }

  // Size guard (30MB)
  if (file.size > 30 * 1024 * 1024) {
    showToast('檔案太大了，請選擇 30MB 以內的素材', 'error');
    return;
  }

  revokeSlotMedia(slotId);
  const d = getSlotData(slotId);
  d.file = file;
  d.url = URL.createObjectURL(file);
  d.zoom = 1;
  d.offsetX = 0;
  d.offsetY = 0;

  try {
    if (isImage) {
      const img = await loadImage(d.url);
      d.type = 'image';
      d.imgEl = img;
      d.naturalW = img.naturalWidth;
      d.naturalH = img.naturalHeight;
    } else {
      const video = await loadVideo(d.url);
      d.type = 'video';
      d.videoEl = video;
      d.naturalW = video.videoWidth;
      d.naturalH = video.videoHeight;
      // keep it looping for preview
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      // play preview (muted autoplay is ok)
      try { await video.play(); } catch (err) { /* autoplay blocked; will show first frame */ }
    }
  } catch (err) {
    console.error(err);
    revokeSlotMedia(slotId);
    showToast('讀取素材失敗，請換一個檔案試試', 'error');
    renderSlotsList();
    drawMain();
    return;
  }

  state.activeSlotId = slotId;
  renderSlotsList();
  syncAdjustUI();
  updateProgress();
  drawMain();
  startRenderLoopIfNeeded();
  showToast('素材已放入卡槽', 'success');
});

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image load error'));
    img.src = url;
  });
}

function loadVideo(url) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.preload = 'auto';
    v.muted = true;
    v.playsInline = true;
    v.onloadedmetadata = () => resolve(v);
    v.onerror = () => reject(new Error('video load error'));
    v.src = url;
    // trigger load
    v.load();
  });
}

function clearSlot(slotId) {
  revokeSlotMedia(slotId);
  // Keep selection but reset data
  if (state.activeSlotId === slotId) {
    // keep active
  }
  renderSlotsList();
  syncAdjustUI();
  updateProgress();
  drawMain();
  startRenderLoopIfNeeded();
}

btnReset.addEventListener('click', () => {
  const slotId = state.activeSlotId;
  if (!slotId || !state.template) return;
  const d = state.slotData[slotId];
  if (!d || (!d.imgEl && !d.videoEl)) {
    showToast('請先選取一個已上傳的卡槽');
    return;
  }
  d.zoom = 1;
  d.offsetX = 0;
  d.offsetY = 0;
  syncAdjustUI();
  drawMain();
});
/* ===========================
   Adjust controls
   =========================== */
function syncAdjustUI() {
  const tpl = state.template;
  const slotId = state.activeSlotId;
  const slot = tpl ? tpl.slots.find(s => s.id === slotId) : null;
  const d = slotId ? state.slotData[slotId] : null;
  const hasMedia = !!(d && (d.imgEl || d.videoEl));

  adjustTarget.textContent = slot ? `正在調整：${slot.label}` : '請先選取一個卡槽';

  zoomRange.disabled = !hasMedia;
  offsetXRange.disabled = !hasMedia;
  offsetYRange.disabled = !hasMedia;

  const zoom = hasMedia ? Math.round((d.zoom || 1) * 100) : 100;
  const ox = hasMedia ? Math.round(d.offsetX || 0) : 0;
  const oy = hasMedia ? Math.round(d.offsetY || 0) : 0;

  zoomRange.value = String(zoom);
  offsetXRange.value = String(ox);
  offsetYRange.value = String(oy);
  zoomVal.textContent = `${zoom}%`;
  offsetXVal.textContent = `${ox}`;
  offsetYVal.textContent = `${oy}`;

  syncRangeFill(zoomRange);
  syncRangeFill(offsetXRange);
  syncRangeFill(offsetYRange);
}

function syncRangeFill(range) {
  const min = Number(range.min || 0);
  const max = Number(range.max || 100);
  const val = Number(range.value || 0);
  const pct = ((val - min) / (max - min)) * 100;
  range.style.setProperty('--pct', pct + '%');
}

function bindRange(range, onChange) {
  range.addEventListener('input', () => {
    syncRangeFill(range);
    onChange();
  });
}

bindRange(zoomRange, () => {
  const d = getActiveMediaData();
  if (!d) return;
  d.zoom = Number(zoomRange.value) / 100;
  zoomVal.textContent = `${zoomRange.value}%`;
  drawMain();
});
bindRange(offsetXRange, () => {
  const d = getActiveMediaData();
  if (!d) return;
  d.offsetX = Number(offsetXRange.value);
  offsetXVal.textContent = `${offsetXRange.value}`;
  drawMain();
});
bindRange(offsetYRange, () => {
  const d = getActiveMediaData();
  if (!d) return;
  d.offsetY = Number(offsetYRange.value);
  offsetYVal.textContent = `${offsetYRange.value}`;
  drawMain();
});

function getActiveMediaData() {
  const slotId = state.activeSlotId;
  if (!slotId) return null;
  const d = state.slotData[slotId];
  if (!d || (!d.imgEl && !d.videoEl)) return null;
  return d;
}

/* ===========================
   Canvas rendering
   =========================== */
function drawMain() {
  const tpl = state.template;
  if (!tpl) return;
  drawTemplate(ctx, tpl, tpl.width, tpl.height, 1, false);
  updateCanvasEmptyHint();
}

function updateCanvasEmptyHint() {
  const filled = countFilled();
  canvasEmptyHint.classList.toggle('is-hidden', filled > 0);
}

function drawTemplate(g, tpl, W, H, scale = 1, isThumb = false) {
  g.save();
  g.clearRect(0, 0, W, H);

  // Background
  drawBackground(g, tpl, W, H);

  // Draw slots (user media)
  tpl.slots.forEach(slot => {
    if (isThumb) {
      drawSlotPlaceholder(g, slot, W, H);
    } else {
      const d = state.slotData[slot.id];
      if (d && (d.imgEl || d.videoEl)) {
        drawSlotMedia(g, slot, d, W, H);
      } else {
        drawSlotPlaceholder(g, slot, W, H);
      }
    }
  });

  // Overlay effects
  drawOverlay(g, tpl, W, H);

  // Labels
  drawLabels(g, tpl, W, H);

  // Watermark
  drawWatermark(g, tpl, W, H);

  g.restore();
}

function drawBackground(g, tpl, W, H) {
  const bg = tpl.background || { type: 'color', value: '#222' };
  if (bg.type === 'gradient') {
    const colors = Array.isArray(bg.value) ? bg.value : [bg.value, '#000'];
    const grad = g.createLinearGradient(0, 0, W, H);
    const step = 1 / Math.max(colors.length - 1, 1);
    colors.forEach((c, i) => grad.addColorStop(i * step, c));
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
  } else if (bg.type === 'color') {
    g.fillStyle = bg.value || '#222';
    g.fillRect(0, 0, W, H);
  } else {
    g.fillStyle = '#222';
    g.fillRect(0, 0, W, H);
  }

  // Decorative subtle pattern for some personality
  if (tpl.id === 'drake-reel') {
    // draw the split panels behind
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.06)';
    g.fillRect(0, H * 0.5 - 2, W, 4);
    g.restore();
  }
}

function slotRect(slot, W, H) {
  return {
    x: (slot.x / 100) * W,
    y: (slot.y / 100) * H,
    w: (slot.w / 100) * W,
    h: (slot.h / 100) * H,
  };
}

function roundRectPath(g, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + radius, y);
  g.arcTo(x + w, y, x + w, y + h, radius);
  g.arcTo(x + w, y + h, x, y + h, radius);
  g.arcTo(x, y + h, x, y, radius);
  g.arcTo(x, y, x + w, y, radius);
  g.closePath();
}

function drawSlotMedia(g, slot, d, W, H) {
  const { x, y, w, h } = slotRect(slot, W, H);
  const media = d.type === 'video' ? d.videoEl : d.imgEl;
  if (!media) return;
  const naturalW = d.naturalW || (media.videoWidth || media.naturalWidth || 1);
  const naturalH = d.naturalH || (media.videoHeight || media.naturalHeight || 1);

  g.save();

  // Clip path
  const cx = x + w / 2;
  const cy = y + h / 2;
  g.translate(cx, cy);
  g.rotate(((slot.rotation || 0) * Math.PI) / 180);
  g.translate(-cx, -cy);

  if (slot.shape === 'circle') {
    g.beginPath();
    g.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    g.closePath();
    g.clip();
  } else {
    const r = (slot.borderRadius || 0) * (W / 1080);
    roundRectPath(g, x, y, w, h, r);
    g.clip();
  }

  // Draw media with cover/contain fit + user adjustments
  const fit = slot.fit || 'cover';
  const baseScale = fit === 'contain'
    ? Math.min(w / naturalW, h / naturalH)
    : Math.max(w / naturalW, h / naturalH);
  const scale = baseScale * (d.zoom || 1);

  const drawW = naturalW * scale;
  const drawH = naturalH * scale;

  // offset: -100..100 maps to -50%..50% of slot dimension
  const ox = ((d.offsetX || 0) / 100) * w * 0.6;
  const oy = ((d.offsetY || 0) / 100) * h * 0.6;

  const dx = cx - drawW / 2 + ox;
  const dy = cy - drawH / 2 + oy;

  try {
    g.drawImage(media, dx, dy, drawW, drawH);
  } catch (e) {
    // video not ready yet
    g.fillStyle = '#2a2a33';
    g.fillRect(x, y, w, h);
  }

  g.restore();

  // Subtle border around slot
  g.save();
  g.translate(cx, cy);
  g.rotate(((slot.rotation || 0) * Math.PI) / 180);
  g.translate(-cx, -cy);
  if (slot.shape === 'circle') {
    g.beginPath();
    g.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,255,255,0.25)';
    g.lineWidth = Math.max(2, W * 0.003);
    g.stroke();
  } else {
    const r = (slot.borderRadius || 0) * (W / 1080);
    roundRectPath(g, x, y, w, h, r);
    g.strokeStyle = 'rgba(255,255,255,0.2)';
    g.lineWidth = Math.max(2, W * 0.003);
    g.stroke();
  }
  g.restore();
}

function drawSlotPlaceholder(g, slot, W, H) {
  const { x, y, w, h } = slotRect(slot, W, H);
  const cx = x + w / 2;
  const cy = y + h / 2;

  g.save();
  g.translate(cx, cy);
  g.rotate(((slot.rotation || 0) * Math.PI) / 180);
  g.translate(-cx, -cy);

  // Clip
  if (slot.shape === 'circle') {
    g.beginPath();
    g.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    g.closePath();
    g.clip();
  } else {
    const r = (slot.borderRadius || 0) * (W / 1080);
    roundRectPath(g, x, y, w, h, r);
    g.clip();
  }

  // Placeholder fill
  g.fillStyle = 'rgba(255,255,255,0.08)';
  g.fillRect(x, y, w, h);

  // Diagonal stripes
  g.strokeStyle = 'rgba(255,255,255,0.06)';
  g.lineWidth = Math.max(1, W * 0.002);
  const step = Math.max(18, W * 0.03);
  for (let i = -h; i < w + h; i += step) {
    g.beginPath();
    g.moveTo(x + i, y);
    g.lineTo(x + i + h, y + h);
    g.stroke();
  }
  g.restore();

  // Border
  g.save();
  g.translate(cx, cy);
  g.rotate(((slot.rotation || 0) * Math.PI) / 180);
  g.translate(-cx, -cy);
  if (slot.shape === 'circle') {
    g.beginPath();
    g.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    g.setLineDash([8, 6]);
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = Math.max(2, W * 0.003);
    g.stroke();
  } else {
    const r = (slot.borderRadius || 0) * (W / 1080);
    roundRectPath(g, x, y, w, h, r);
    g.setLineDash([10, 7]);
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = Math.max(2, W * 0.003);
    g.stroke();
  }
  g.restore();

  // Label text
  g.save();
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const fontSize = Math.max(14, Math.min(w, h) * 0.12);
  g.font = `700 ${fontSize}px "Noto Sans TC", sans-serif`;
  g.fillText(slot.type === 'video' ? '放入影片' : '放入照片', cx, cy - fontSize * 0.3);
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.font = `500 ${fontSize * 0.55}px "Noto Sans TC", sans-serif`;
  const hint = (slot.suggestedRatio || '').toString();
  if (hint) g.fillText(hint, cx, cy + fontSize * 0.7);
  g.restore();
}

function drawOverlay(g, tpl, W, H) {
  const ov = tpl.overlay;
  if (!ov) return;
  if (ov.type === 'vignette') {
    const grad = g.createRadialGradient(W * 0.5, H * 0.45, Math.min(W, H) * 0.2, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.65)');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
  } else if (ov.type === 'letterbox') {
    const barH = H * 0.1;
    g.fillStyle = '#000';
    g.fillRect(0, 0, W, barH);
    g.fillRect(0, H - barH, W, barH);
    // subtle gradient into picture
    const top = g.createLinearGradient(0, barH, 0, barH + H * 0.15);
    top.addColorStop(0, 'rgba(0,0,0,0.65)');
    top.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = top;
    g.fillRect(0, barH, W, H * 0.15);
    const bot = g.createLinearGradient(0, H - barH, 0, H - barH - H * 0.25);
    bot.addColorStop(0, 'rgba(0,0,0,0.7)');
    bot.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = bot;
    g.fillRect(0, H - barH - H * 0.25, W, H * 0.25);
  } else if (ov.type === 'bottom-fade') {
    const grad = g.createLinearGradient(0, H * 0.45, 0, H);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.6, 'rgba(0,0,0,0.25)');
    grad.addColorStop(1, 'rgba(0,0,0,0.78)');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
  }
}

function drawLabels(g, tpl, W, H) {
  const labels = tpl.labels || [];
  labels.forEach(l => {
    const text = l.text || '';
    if (!text) return;
    const x = (l.x / 100) * W;
    const y = (l.y / 100) * H;
    const fontSize = (l.size / 100) * W; // size relative to width
    const weight = l.weight || 700;
    const fontFamily = l.font || '"Noto Sans TC", "Space Grotesk", sans-serif';

    g.save();
    g.font = `${weight} ${fontSize}px ${fontFamily}`;
    g.textAlign = l.align || 'center';
    g.textBaseline = 'middle';
    if (l.letterSpacing) {
      // canvas letterSpacing (modern browsers)
      try { g.letterSpacing = `${l.letterSpacing * (W / 1080)}px`; } catch (e) {}
    }

    // Optional background pill
    if (l.bg) {
      const metrics = g.measureText(text);
      const pad = (l.bgPad || 1) / 100 * W;
      const tw = metrics.width + pad * 2;
      const th = fontSize * 1.4;
      let bx = x - tw / 2;
      if (l.align === 'left') bx = x - pad;
      if (l.align === 'right') bx = x - tw + pad;
      g.fillStyle = l.bg;
      roundRectPath(g, bx, y - th / 2, tw, th, pad * 0.3);
      g.fill();
    }

    // Stroke
    if (l.stroke) {
      g.strokeStyle = l.stroke;
      g.lineWidth = (l.strokeWidth || 1) * (W / 1080) * 4;
      g.lineJoin = 'round';
      g.strokeText(text, x, y);
    }

    g.fillStyle = l.color || '#fff';
    g.fillText(text, x, y);
    g.restore();
  });
}

function drawWatermark(g, tpl, W, H) {
  const wm = tpl.watermark;
  if (!wm) return;
  const text = wm.text || 'MemeSlot';
  const x = (wm.x / 100) * W;
  const y = (wm.y / 100) * H;
  const fontSize = (wm.size / 100) * W;

  g.save();
  g.font = `700 ${fontSize}px "Space Grotesk", "Noto Sans TC", sans-serif`;
  g.textAlign = wm.align || 'center';
  g.textBaseline = 'middle';
  g.fillStyle = wm.color || 'rgba(255,255,255,0.35)';
  g.fillText(text, x, y);
  g.restore();
}

/* ===========================
   Render loop (for video slots)
   =========================== */
function hasVideoSlot() {
  if (!state.template) return false;
  return state.template.slots.some(s => {
    const d = state.slotData[s.id];
    return d && d.videoEl;
  });
}

function startRenderLoopIfNeeded() {
  if (state.rafId) {
    // keep running; it will self-throttle by checking
    return;
  }
  const loop = () => {
    if (!editorView.classList.contains('view--active') || !state.template) {
      state.rafId = null;
      return;
    }
    // Redraw every frame when a video is present, otherwise stop.
    if (hasVideoSlot()) {
      drawMain();
      state.rafId = requestAnimationFrame(loop);
    } else {
      // draw once and stop
      drawMain();
      state.rafId = null;
    }
  };
  state.rafId = requestAnimationFrame(loop);
}

function stopRenderLoop() {
  if (state.rafId) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
}

/* ===========================
   Drag to reposition
   =========================== */
function getActiveSlotDef() {
  const tpl = state.template;
  if (!tpl || !state.activeSlotId) return null;
  return tpl.slots.find(s => s.id === state.activeSlotId) || null;
}

function canvasPointFromEvent(e) {
  const rect = mainCanvas.getBoundingClientRect();
  const scaleX = mainCanvas.width / rect.width;
  const scaleY = mainCanvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function hitTestSlot(px, py) {
  const tpl = state.template;
  if (!tpl) return null;
  // topmost = last in list
  for (let i = tpl.slots.length - 1; i >= 0; i--) {
    const slot = tpl.slots[i];
    const { x, y, w, h } = slotRect(slot, tpl.width, tpl.height);
    // simple bounding box (ignore rotation for hit test for simplicity)
    if (px >= x && px <= x + w && py >= y && py <= y + h) {
      return slot;
    }
  }
  return null;
}

mainCanvas.addEventListener('pointerdown', (e) => {
  if (!state.template) return;
  const pt = canvasPointFromEvent(e);
  const hit = hitTestSlot(pt.x, pt.y);
  if (!hit) return;
  const d = state.slotData[hit.id];
  if (!d || (!d.imgEl && !d.videoEl)) {
    // If tapped empty slot, just select it
    setActiveSlot(hit.id);
    return;
  }
  setActiveSlot(hit.id);
  state.dragging = true;
  state.dragPointerId = e.pointerId;
  state.dragStart = { x: pt.x, y: pt.y, offsetX: d.offsetX || 0, offsetY: d.offsetY || 0, slotW: (hit.w / 100) * state.template.width, slotH: (hit.h / 100) * state.template.height };
  mainCanvas.classList.add('dragging');
  mainCanvas.setPointerCapture(e.pointerId);
});

mainCanvas.addEventListener('pointermove', (e) => {
  if (!state.dragging || e.pointerId !== state.dragPointerId) return;
  const d = getActiveMediaData();
  const tpl = state.template;
  if (!d || !tpl) return;
  const pt = canvasPointFromEvent(e);
  const dx = pt.x - state.dragStart.x;
  const dy = pt.y - state.dragStart.y;
  // convert pixel delta to offset units (-100..100 maps to 60% of slot dim)
  const slotW = state.dragStart.slotW || 1;
  const slotH = state.dragStart.slotH || 1;
  const deltaOffsetX = (dx / (slotW * 0.6)) * 100;
  const deltaOffsetY = (dy / (slotH * 0.6)) * 100;
  d.offsetX = clamp(state.dragStart.offsetX + deltaOffsetX, -100, 100);
  d.offsetY = clamp(state.dragStart.offsetY + deltaOffsetY, -100, 100);
  syncAdjustUI();
  drawMain();
});

function endDrag(e) {
  if (!state.dragging) return;
  if (e && state.dragPointerId !== null && e.pointerId !== state.dragPointerId) return;
  state.dragging = false;
  state.dragPointerId = null;
  state.dragStart = null;
  mainCanvas.classList.remove('dragging');
}
mainCanvas.addEventListener('pointerup', endDrag);
mainCanvas.addEventListener('pointercancel', endDrag);
mainCanvas.addEventListener('pointerleave', (e) => { if (state.dragging) endDrag(e); });

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

/* ===========================
   Export
   =========================== */
function buildFileName(tpl, ext) {
  const stamp = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const name = `memeslot-${tpl.id}-${stamp.getFullYear()}${pad(stamp.getMonth()+1)}${pad(stamp.getDate())}-${pad(stamp.getHours())}${pad(stamp.getMinutes())}${pad(stamp.getSeconds())}.${ext}`;
  return name;
}

function downloadBlob(blob, filename) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportImage() {
  const tpl = state.template;
  if (!tpl) return;
  // Render at full resolution
  drawMain();
  await new Promise(r => requestAnimationFrame(r)); // ensure paint
  return new Promise((resolve) => {
    mainCanvas.toBlob((blob) => {
      if (!blob) { resolve(null); return; }
      const name = buildFileName(tpl, 'png');
      downloadBlob(blob, name);
      resolve({ blob, name });
    }, 'image/png', 0.96);
  });
}

async function exportVideo() {
  const tpl = state.template;
  if (!tpl) return null;

  // Check support
  if (typeof MediaRecorder === 'undefined' || !mainCanvas.captureStream) {
    throw new Error('瀏覽器不支援影片錄製');
  }

  // Pick mime
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  let mime = '';
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) { mime = c; break; }
  }
  if (!mime) {
    throw new Error('瀏覽器不支援影片匯出格式');
  }

  const duration = (tpl.duration || 5) * 1000;
  const fps = tpl.fps || 30;
  const stream = mainCanvas.captureStream(fps);
  const chunks = [];

  // Prepare videos: seek to start and play
  const videoDatas = tpl.slots
    .map(s => ({ slot: s, d: state.slotData[s.id] }))
    .filter(x => x.d && x.d.videoEl);

  for (const { d } of videoDatas) {
    try {
      d.videoEl.currentTime = 0;
      d.videoEl.muted = true;
      d.videoEl.loop = false;
      await d.videoEl.play();
    } catch (e) { /* ignore */ }
  }

  // Render loop
  let running = true;
  const renderLoop = () => {
    if (!running) return;
    drawMain();
    requestAnimationFrame(renderLoop);
  };
  requestAnimationFrame(renderLoop);

  return new Promise((resolve, reject) => {
    let recorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
    } catch (e) {
      running = false;
      reject(e);
      return;
    }

    recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
    recorder.onerror = (ev) => { running = false; reject(ev.error || new Error('錄製失敗')); };
    recorder.onstop = () => {
      running = false;
      // restore video looping
      for (const { d } of videoDatas) {
        try { d.videoEl.loop = true; d.videoEl.play().catch(()=>{}); } catch (e) {}
      }
      const blob = new Blob(chunks, { type: mime });
      const ext = mime.includes('mp4') ? 'mp4' : 'webm';
      const name = buildFileName(tpl, ext);
      downloadBlob(blob, name);
      resolve({ blob, name, ext });
    };

    recorder.start(100); // collect chunks every 100ms

    setTimeout(() => {
      try { recorder.stop(); } catch (e) { running = false; reject(e); }
    }, duration);
  });
}

async function handleExport() {
  if (!state.template || state.exportBusy) return;
  if (!allSlotsFilled()) {
    showToast('請先把所有卡槽的素材都上傳完成', 'error');
    // highlight first empty
    const firstEmpty = state.template.slots.find(s => {
      const d = state.slotData[s.id];
      return !(d && (d.imgEl || d.videoEl));
    });
    if (firstEmpty) setActiveSlot(firstEmpty.id);
    return;
  }

  state.exportBusy = true;
  btnExport.disabled = true;
  const originalText = btnExportText.textContent;
  btnExportText.textContent = '生成中...';
  shareCard.classList.remove('is-visible');
  shareCard.setAttribute('aria-hidden', 'true');

  try {
    let result;
    if (state.template.outputType === 'video') {
      btnExportText.textContent = '錄製影片中...';
      result = await exportVideo();
    } else {
      result = await exportImage();
    }
    if (result) {
      showToast('成品已下載！', 'success');
      shareDesc.textContent = `已下載 ${result.name}`;
      shareCard.classList.add('is-visible');
      shareCard.setAttribute('aria-hidden', 'false');
      // scroll share card into view on mobile
      if (window.innerWidth < 980) {
        setTimeout(() => { shareCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 150);
      }
    } else {
      showToast('匯出失敗，請再試一次', 'error');
    }
  } catch (err) {
    console.error(err);
    showToast(err && err.message ? err.message : '匯出失敗，請再試一次', 'error');
  } finally {
    state.exportBusy = false;
    btnExport.disabled = false;
    btnExportText.textContent = originalText;
  }
}

btnExport.addEventListener('click', handleExport);

btnDownloadAgain.addEventListener('click', () => {
  handleExport();
});

btnCopyCaption.addEventListener('click', async () => {
  const tpl = state.template;
  const caption = `用 MemeSlot 做了「${tpl ? tpl.name : '迷因模板'}」🤣\n#MemeSlot #迷因 #meme #梗圖`;
  try {
    await navigator.clipboard.writeText(caption);
    showToast('已複製文案！', 'success');
  } catch (e) {
    // fallback
    const ta = document.createElement('textarea');
    ta.value = caption;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('已複製文案！', 'success'); }
    catch (err) { showToast('複製失敗，請手動複製', 'error'); }
    document.body.removeChild(ta);
  }
});

/* ===========================
   Init & global wiring
   =========================== */
brandHome.addEventListener('click', () => showGallery(true));
backBtn.addEventListener('click', () => showGallery(true));

/* Initialize */
renderGallery();
handleRouteFromLocation();

// Re-render gallery thumbs are static canvases (no need to re-render on filter except DOM rebuild)
console.log('MemeSlot ready. Templates:', TEMPLATES.length);
