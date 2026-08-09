/* ============================================
   Birthday Website for Aakriti
   Vanilla JS, no dependencies, ES module
   ============================================ */

'use strict';

/* ---------- Configuration ---------- */

const BIRTHDAY = new Date('2026-08-29T00:00:00');
const CONFETTI_DURATION = 6000;
const REASON_FLIP_DELAY = 60;

/* ---------- Helpers ---------- */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function pad2(n) {
  return String(n).padStart(2, '0');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Hero background ---------- */

async function setHeroImage() {
  try {
    const data = await fetch('gallery-data.json').then((r) => r.json());
    const firstPhoto = data.find((item) => item.type === 'photo');
    if (firstPhoto) {
      const img = $('#hero-image');
      img.src = firstPhoto.hero || firstPhoto.src;
      img.alt = '';
    }
  } catch (err) {
    console.warn('Could not load hero image:', err);
  }
}

/* ---------- Countdown ---------- */

function updateCountdown() {
  const now = new Date();
  const diff = BIRTHDAY - now;

  const daysEl = $('#cd-days');
  const hoursEl = $('#cd-hours');
  const minutesEl = $('#cd-minutes');
  const secondsEl = $('#cd-seconds');

  if (diff <= 0) {
    const cd = $('#countdown');
    cd.innerHTML =
      '<div class="countdown-ended">It\'s your birthday, Aakriti! 🎉🎂</div>';
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysEl.textContent = pad2(days);
  hoursEl.textContent = pad2(hours);
  minutesEl.textContent = pad2(minutes);
  secondsEl.textContent = pad2(seconds);
}

/* ---------- Simple markdown renderer ---------- */

function renderMarkdown(md) {
  const lines = md.split(/\r?\n/);
  let html = '';
  let inParagraph = false;

  const closePara = () => {
    if (inParagraph) {
      html += '</p>';
      inParagraph = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      closePara();
      continue;
    }

    const h1 = line.match(/^# (.+)$/);
    const h2 = line.match(/^## (.+)$/);
    const h3 = line.match(/^### (.+)$/);

    const inline = (text) =>
      text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/`(.+?)`/g, '<code>$1</code>');

    if (h1) {
      closePara();
      html += `<h1>${inline(escapeHtml(h1[1]))}</h1>`;
    } else if (h2) {
      closePara();
      html += `<h2>${inline(escapeHtml(h2[1]))}</h2>`;
    } else if (h3) {
      closePara();
      html += `<h3>${inline(escapeHtml(h3[1]))}</h3>`;
    } else {
      if (!inParagraph) {
        html += '<p>';
        inParagraph = true;
      } else {
        html += '<br>';
      }
      html += inline(escapeHtml(line));
    }
  }

  closePara();
  return html;
}

/* ---------- Letter ---------- */

async function loadLetter() {
  try {
    const res = await fetch('letter.md');
    if (!res.ok) throw new Error('Letter not found');
    const text = await res.text();
    $('#letter-content').innerHTML = renderMarkdown(text);
  } catch (err) {
    $('#letter-content').innerHTML =
      '<p><em>Letter coming soon...</em></p>';
  }
}

/* ---------- Gallery ---------- */

let galleryData = [];
let lightboxIndex = 0;

function buildGallery(data) {
  const grid = $('#gallery-grid');
  grid.innerHTML = '';

  data.forEach((item, index) => {
    const el = document.createElement('div');
    el.className = 'gallery-item';
    el.role = 'listitem';
    el.tabIndex = 0;
    el.style.animationDelay = `${Math.min(index * 50, 1000)}ms`;
    el.setAttribute('data-index', index);
    el.setAttribute('aria-label', item.caption || `Memory ${index + 1}`);
    el.setAttribute('role', 'button');

    const img = document.createElement('img');
    img.src = item.thumb;
    img.loading = 'lazy';
    img.alt = item.caption || '';
    img.width = item.width || 300;
    img.height = item.height || 400;

    el.appendChild(img);

    if (item.type === 'video') {
      const badge = document.createElement('span');
      badge.className = 'play-badge';
      badge.innerHTML =
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
      el.appendChild(badge);
    }

    el.addEventListener('click', () => openLightbox(index));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });

    img.addEventListener('load', () => {
      const ratio = img.naturalHeight / img.naturalWidth || 1.25;
      el.style.gridRowEnd = `span ${Math.max(16, Math.round(ratio * 10) + 6)}`;
    });

    grid.appendChild(el);
  });
}

/* ---------- Lightbox ---------- */

const lightbox = $('#lightbox');
const lightboxContent = $('#lightbox-content');
const lightboxCaption = $('#lightbox-caption');
const lightboxCounter = $('#lightbox-counter');

function openLightbox(index) {
  lightboxIndex = index;
  renderLightboxItem();
  lightbox.showModal();
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const video = lightboxContent.querySelector('video');
  if (video) video.pause();
  lightbox.close();
  document.body.style.overflow = '';
}

function renderLightboxItem() {
  const item = galleryData[lightboxIndex];
  if (!item) return;

  lightboxContent.innerHTML = '';
  lightboxCaption.textContent = item.caption || '';
  lightboxCounter.textContent = `${lightboxIndex + 1} / ${galleryData.length}`;

  if (item.type === 'video') {
    const video = document.createElement('video');
    video.src = item.src;
    video.poster = item.poster;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.autoplay = true;
    lightboxContent.appendChild(video);
  } else {
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.caption || '';
    lightboxContent.appendChild(img);
  }
}

function nextItem() {
  lightboxIndex = (lightboxIndex + 1) % galleryData.length;
  renderLightboxItem();
}

function prevItem() {
  lightboxIndex = (lightboxIndex - 1 + galleryData.length) % galleryData.length;
  renderLightboxItem();
}

/* ---------- Reasons ---------- */

function buildReasons(reasons) {
  const grid = $('#reasons-grid');
  grid.innerHTML = '';

  reasons.forEach((reason, index) => {
    const card = document.createElement('div');
    card.className = 'reason-card';
    card.tabIndex = 0;
    card.style.animationDelay = `${index * REASON_FLIP_DELAY}ms`;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Reason ${index + 1}: tap to reveal`);

    card.innerHTML = `
      <div class="reason-face reason-front">
        <span class="reason-number">${index + 1}</span>
        <span class="reason-hint">Tap to reveal</span>
      </div>
      <div class="reason-face reason-back">${escapeHtml(reason)}</div>
    `;

    const toggle = () => card.classList.toggle('flipped');
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });

    grid.appendChild(card);
  });
}

async function loadReasons() {
  try {
    const res = await fetch('reasons.txt');
    if (!res.ok) throw new Error('Reasons not found');
    const text = await res.text();
    const reasons = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (reasons.length === 0) {
      buildReasons(Array(23).fill('This reason is still being written...'));
    } else {
      buildReasons(reasons);
    }
  } catch (err) {
    buildReasons(Array(23).fill('This reason is still being written...'));
  }
}

/* ---------- Confetti ---------- */

function launchConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = $('#confetti-canvas');
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  let pieces = [];
  let rafId = null;

  const COLORS = ['#e94560', '#f4d03f', '#ffffff', '#ff7b93', '#48cae4', '#a78bfa'];

  function spawn() {
    pieces = [];
    const count = Math.min(220, Math.floor(width / 8));
    for (let i = 0; i < count; i++) {
      pieces.push({
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.4,
        w: 6 + Math.random() * 8,
        h: 10 + Math.random() * 10,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        vy: 2 + Math.random() * 3.5,
        vx: -1.5 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vr: -0.1 + Math.random() * 0.2,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    let alive = false;
    for (const p of pieces) {
      p.y += p.vy;
      p.x += p.vx;
      p.rot += p.vr;
      if (p.y < height + 20) alive = true;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (alive) {
      rafId = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, width, height);
    }
  }

  function start() {
    spawn();
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(rafId);
    ctx.clearRect(0, 0, width, height);
    pieces = [];
  }

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  start();
  setTimeout(stop, CONFETTI_DURATION);
}

/* ---------- Copy link ---------- */

function setupCopyLink() {
  const btn = $('#copy-link');
  const span = btn.querySelector('span');

  btn.addEventListener('click', async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      const original = span.textContent;
      span.textContent = 'Copied!';
      setTimeout(() => {
        span.textContent = original;
      }, 2000);
    } catch (err) {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      span.textContent = 'Copied!';
      setTimeout(() => {
        span.textContent = 'Copy Link';
      }, 2000);
    }
  });
}

/* ---------- Lightbox controls ---------- */

$('#lightbox-close').addEventListener('click', closeLightbox);
$('#lightbox-next').addEventListener('click', nextItem);
$('#lightbox-prev').addEventListener('click', prevItem);

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (!lightbox.open) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') nextItem();
  if (e.key === 'ArrowLeft') prevItem();
});

document.addEventListener('touchstart', (e) => {
  if (!lightbox.open) return;
  const startX = e.touches[0].clientX;
  const handler = (ev) => {
    const deltaX = ev.changedTouches[0].clientX - startX;
    if (Math.abs(deltaX) > 50) {
      if (deltaX < 0) nextItem();
      else prevItem();
    }
    document.removeEventListener('touchend', handler);
  };
  document.addEventListener('touchend', handler);
});

/* ---------- Init ---------- */

async function init() {
  setHeroImage();
  updateCountdown();
  setInterval(updateCountdown, 1000);

  try {
    const data = await fetch('gallery-data.json').then((r) => r.json());
    galleryData = data;
    buildGallery(data);
  } catch (err) {
    console.error('Failed to load gallery data:', err);
    $('#gallery-grid').innerHTML =
      '<p style="text-align:center;color:var(--text-muted)">Gallery failed to load.</p>';
  }

  loadLetter();
  loadReasons();
  setupCopyLink();

  window.addEventListener('load', () => {
    setTimeout(launchConfetti, 600);
  });
}

document.addEventListener('DOMContentLoaded', init);
