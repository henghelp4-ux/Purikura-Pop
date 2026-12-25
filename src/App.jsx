import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  Download,
  QrCode,
  Check,
  AlertCircle,
  Trash2,
  Type,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  PenTool,
  Gift,
  CalendarHeart,
  Receipt,
  Film,
  Undo2,
  Shuffle,
} from 'lucide-react';

// ============================================================================
// 🔧 SUPABASE CONFIGURATION
// ============================================================================
const SUPABASE_CONFIG = {
  url: 'https://fopttycacgwetytmyovh.supabase.co',
  anonKey: 'sb_publishable_uc5X3RSYyf2BgR3pIrJA7g_jr7DW3aY',
  bucket: 'Photos',
};

// ============================================================================
// 🎵 KAWAII WEB AUDIO SOUND ENGINE (Zero external audio files needed)
// ============================================================================
class KawaiiSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.15, vol = 0.15, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPop() {
    this.playTone(580, 'sine', 0.09, 0.14, 0);
    this.playTone(840, 'sine', 0.11, 0.12, 0.04);
  }

  playSparkle() {
    const notes = [784, 987.77, 1174.66, 1567.98];
    notes.forEach((n, i) => this.playTone(n, 'triangle', 0.18, 0.1, i * 0.05));
  }

  playBeep(high = false) {
    this.playTone(high ? 987.77 : 659.25, 'sine', 0.16, 0.18, 0);
  }

  playShutter() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = this.ctx.sampleRate * 0.12;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.025));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();

    this.playTone(1200, 'sine', 0.06, 0.12, 0.02);
  }

  playFanfare() {
    const melody = [
      { f: 523.25, d: 0 },
      { f: 659.25, d: 0.09 },
      { f: 783.99, d: 0.18 },
      { f: 1046.5, d: 0.28 },
    ];
    melody.forEach((m) => this.playTone(m.f, 'triangle', 0.28, 0.14, m.d));
  }
}

const sfx = new KawaiiSoundEngine();

// ============================================================================
// 🎨 DESIGN CONSTANTS: THEME PACKS, LAYOUTS, FRAMES, FILTERS, STICKERS & POSES
// ============================================================================
const THEME_PACKS = [
  {
    id: 'arcade',
    name: 'Arcade Pastel',
    emoji: '🎀',
    bgClass: 'from-[#FFE8F3] via-[#F3E8FF] to-[#E2FCEF]',
    defaultFrame: 'bunny',
    stickers: ['💖', '✨', '🐰', '🐱', '🍓', '🎀', '🌟', '☁️', '👑', '🌸'],
  },
  {
    id: 'christmas',
    name: 'Christmas',
    emoji: '🎄',
    bgClass: 'from-[#DCFCE7] via-[#FEF2F2] to-[#E0F2FE]',
    defaultFrame: 'xmas',
    stickers: ['🎄', '🎅', '🦌', '❄️', '🎁', '🔔', '🕯️', '🍪', '⭐', '🧣'],
  },
  {
    id: 'valentines',
    name: "Valentine's",
    emoji: '💘',
    bgClass: 'from-[#FFE4E6] via-[#FCE7F3] to-[#FDF2F8]',
    defaultFrame: 'valentine',
    stickers: ['💘', '💌', '🍫', '🌹', '🧸', '💋', '💞', '🥂', '🎀', '🍓'],
  },
  {
    id: 'halloween',
    name: 'Halloween',
    emoji: '🎃',
    bgClass: 'from-[#FFEDD5] via-[#F3E8FF] to-[#1E1B4B]/15',
    defaultFrame: 'spooky',
    stickers: ['🎃', '👻', '🦇', '🕸️', '🖤', '🪄', '🍬', '🌙', '🐈‍⬛', '🔮'],
  },
  {
    id: 'birthday',
    name: 'Birthday',
    emoji: '🎂',
    bgClass: 'from-[#FEF9C3] via-[#FCE7F3] to-[#E0E7FF]',
    defaultFrame: 'birthday',
    stickers: ['🎂', '🎉', '🎈', '🥳', '🕯️', '🥂', '🎁', '👑', '✨', '💖'],
  },
];

const POSE_PROMPTS = [
  'Make a heart! 💖',
  'Silly face! 😜',
  'Peace sign! ✌️',
  'Chin rest! 🫶',
  'Blow a kiss! 😘',
  'Bestie lean! 🥰',
  'Big wink! 😉',
  'Shocked face! 😱',
];

const LAYOUTS = [
  { id: 'single', name: 'Single Cutie', shots: 1, desc: '1 big portrait snapshot', badge: 'Classic' },
  { id: 'duo', name: 'Duo Side-by-Side', shots: 2, desc: '2 twin bestie frames', badge: 'New!' },
  { id: 'triple', name: 'Triple Strip', shots: 3, desc: '3 mini arcade poses', badge: 'Sweet' },
  { id: 'strip', name: '4-Photo Strip', shots: 4, desc: '4 vertical arcade poses', badge: 'Popular!' },
  { id: 'grid', name: '2×2 Cozy Grid', shots: 4, desc: '4 square collage moments', badge: 'Kawaii' },
  { id: 'grid6', name: '3×2 Party Grid', shots: 6, desc: '6-shot squad collage', badge: 'Squad' },
];

const FRAMES = [
  {
    id: 'bunny',
    name: 'Bunny Ears',
    emoji: '🐰',
    pack: 'arcade',
    style: 'dashed',
    bgHex: '#FFE4EF',
    borderHex: '#FF9EC7',
    accentHex: '#FF66A3',
    textHex: '#9D174D',
    pillBg: 'bg-pink-100 text-pink-700 border-pink-300',
    motifs: ['🐰', '🥕', '🌸', '💖'],
  },
  {
    id: 'cat',
    name: 'Mochi Cat',
    emoji: '🐱',
    pack: 'arcade',
    style: 'solid-double',
    bgHex: '#F3E8FF',
    borderHex: '#C084FC',
    accentHex: '#9333EA',
    textHex: '#581C87',
    pillBg: 'bg-purple-100 text-purple-700 border-purple-300',
    motifs: ['🐱', '🐾', '🐟', '💜'],
  },
  {
    id: 'matcha',
    name: 'Matcha Latte',
    emoji: '🍵',
    pack: 'arcade',
    style: 'solid-double',
    bgHex: '#DCFCE7',
    borderHex: '#86EFAC',
    accentHex: '#16A34A',
    textHex: '#14532D',
    pillBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    motifs: ['🍵', '🌿', '🍃', '💚'],
  },
  {
    id: 'lavender',
    name: 'Lavender Milk',
    emoji: '🧋',
    pack: 'arcade',
    style: 'soft-wave',
    bgHex: '#EDE9FE',
    borderHex: '#A78BFA',
    accentHex: '#7C3AED',
    textHex: '#4C1D95',
    pillBg: 'bg-violet-100 text-violet-800 border-violet-300',
    motifs: ['🧋', '🪻', '🫧', '🔮'],
  },
  {
    id: 'arcade',
    name: 'Retro Arcade',
    emoji: '🕹️',
    pack: 'arcade',
    style: 'arcade-corners',
    bgHex: '#FFF7ED',
    borderHex: '#FB923C',
    accentHex: '#EA580C',
    textHex: '#7C2D12',
    pillBg: 'bg-orange-100 text-orange-800 border-orange-300',
    motifs: ['🕹️', '👾', '🪙', '⚡'],
  },
  {
    id: 'xmas',
    name: 'Cozy Noel',
    emoji: '🎄',
    pack: 'christmas',
    style: 'solid-double',
    bgHex: '#ECFDF5',
    borderHex: '#34D399',
    accentHex: '#DC2626',
    textHex: '#065F46',
    pillBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    motifs: ['🎄', '❄️', '🎁', '🔔'],
  },
  {
    id: 'valentine',
    name: 'Love Letter',
    emoji: '💘',
    pack: 'valentines',
    style: 'dotted',
    bgHex: '#FFE4E6',
    borderHex: '#FB7185',
    accentHex: '#E11D48',
    textHex: '#881337',
    pillBg: 'bg-rose-100 text-rose-800 border-rose-300',
    motifs: ['💘', '💌', '🌹', '💖'],
  },
  {
    id: 'spooky',
    name: 'Spooky Cute',
    emoji: '🎃',
    pack: 'halloween',
    style: 'arcade-corners',
    bgHex: '#2E1065',
    borderHex: '#F97316',
    accentHex: '#FB923C',
    textHex: '#FFEDD5',
    pillBg: 'bg-orange-950 text-orange-200 border-orange-400',
    motifs: ['🎃', '👻', '🦇', '🕸️'],
  },
  {
    id: 'birthday',
    name: 'Confetti Cake',
    emoji: '🎂',
    pack: 'birthday',
    style: 'sparkle-frame',
    bgHex: '#FEF9C3',
    borderHex: '#F472B6',
    accentHex: '#EC4899',
    textHex: '#831843',
    pillBg: 'bg-amber-100 text-amber-800 border-amber-300',
    motifs: ['🎂', '🎉', '🎈', '✨'],
  },
];

const FILTERS = [
  { id: 'original', name: 'Original', emoji: '✨', css: 'none', canvas: 'none' },
  {
    id: 'softpink',
    name: 'Soft Pink',
    emoji: '🌸',
    css: 'brightness(1.06) contrast(0.96) saturate(1.15) sepia(0.14) hue-rotate(-14deg)',
    canvas: 'brightness(1.06) contrast(0.96) saturate(1.15) sepia(0.14) hue-rotate(-14deg)',
  },
  {
    id: 'peach',
    name: 'Peach Glow',
    emoji: '🍑',
    css: 'brightness(1.08) contrast(0.98) saturate(1.2) sepia(0.22) hue-rotate(-8deg)',
    canvas: 'brightness(1.08) contrast(0.98) saturate(1.2) sepia(0.22) hue-rotate(-8deg)',
  },
  {
    id: 'dreamy',
    name: 'Dreamy Haze',
    emoji: '☁️',
    css: 'brightness(1.12) contrast(0.86) saturate(0.92) blur(0.35px)',
    canvas: 'brightness(1.12) contrast(0.86) saturate(0.92)',
  },
  {
    id: 'matcha',
    name: 'Matcha Film',
    emoji: '🍵',
    css: 'brightness(1.02) contrast(1.04) saturate(0.9) hue-rotate(38deg)',
    canvas: 'brightness(1.02) contrast(1.04) saturate(0.9) hue-rotate(38deg)',
  },
  {
    id: 'cyber',
    name: 'Cyber Pastel',
    emoji: '💎',
    css: 'brightness(1.05) contrast(1.1) saturate(1.32) hue-rotate(195deg)',
    canvas: 'brightness(1.05) contrast(1.1) saturate(1.32) hue-rotate(195deg)',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    emoji: '🧸',
    css: 'sepia(0.32) contrast(1.04) brightness(1.02) saturate(0.88)',
    canvas: 'sepia(0.32) contrast(1.04) brightness(1.02) saturate(0.88)',
  },
  {
    id: 'receipt',
    name: 'Thermal B&W',
    emoji: '🧾',
    css: 'grayscale(1) contrast(1.55) brightness(1.08)',
    canvas: 'grayscale(1) contrast(1.55) brightness(1.08)',
  },
];

const PEN_COLORS = [
  { id: 'neon-pink', label: 'Neon Pink', color: '#FF2A85', mode: 'neon' },
  { id: 'neon-cyan', label: 'Neon Cyan', color: '#00F5D4', mode: 'neon' },
  { id: 'neon-lime', label: 'Neon Lime', color: '#B8FF2C', mode: 'neon' },
  { id: 'glitter-gold', label: 'Gold Glitter', color: '#FACC15', mode: 'glitter' },
  { id: 'glitter-rose', label: 'Rose Glitter', color: '#FB7185', mode: 'glitter' },
  { id: 'ink-black', label: 'Receipt Ink', color: '#111827', mode: 'solid' },
];

// ============================================================================
// 🖼️ CANVAS COMPOSITOR (Normal + Thermal Receipt + Doodle Strokes + Event Stamp)
// ============================================================================
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawStrokesOnCanvas(ctx, strokes, width, height) {
  strokes.forEach((stroke) => {
    if (!stroke.points || stroke.points.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, (stroke.size || 6) * (width / 600));

    if (stroke.mode === 'neon') {
      ctx.strokeStyle = stroke.color;
      ctx.shadowColor = stroke.color;
      ctx.shadowBlur = 18;
    } else if (stroke.mode === 'glitter') {
      ctx.strokeStyle = stroke.color;
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 10;
    } else {
      ctx.strokeStyle = stroke.color;
    }

    ctx.beginPath();
    stroke.points.forEach((pt, idx) => {
      const px = (pt.x / 100) * width;
      const py = (pt.y / 100) * height;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    if (stroke.mode === 'glitter') {
      ctx.fillStyle = '#FFFFFF';
      stroke.points.forEach((pt, idx) => {
        if (idx % 3 !== 0) return;
        const px = (pt.x / 100) * width + ((idx % 2 === 0 ? 1 : -1) * 5);
        const py = (pt.y / 100) * height + ((idx % 3 === 0 ? 1 : -1) * 4);
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  });
}

function drawFrameDecorations(ctx, frame, width, height) {
  ctx.save();
  ctx.font = '34px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const motifs = frame.motifs || ['🐰', '🥕', '🌸', '💖'];
  const positions = [
    [34, 34, 0],
    [width - 34, 34, 1],
    [34, height - 34, 2],
    [width - 34, height - 34, 3],
    [width * 0.5, 28, 2],
    [width * 0.25, height - 28, 1],
    [width * 0.75, height - 28, 0],
  ];

  positions.forEach(([x, y, idx]) => {
    ctx.fillText(motifs[idx % motifs.length], x, y);
  });

  ctx.strokeStyle = frame.accentHex;
  if (frame.style === 'solid-double') {
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 14, 14, width - 28, height - 28, 26);
    ctx.stroke();
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 22, 22, width - 44, height - 44, 20);
    ctx.stroke();
  } else if (frame.style === 'dotted') {
    ctx.lineWidth = 4;
    ctx.setLineDash([4, 10]);
    drawRoundedRect(ctx, 16, 16, width - 32, height - 32, 26);
    ctx.stroke();
  } else if (frame.style === 'soft-wave') {
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 6]);
    drawRoundedRect(ctx, 14, 14, width - 28, height - 28, 34);
    ctx.stroke();
  } else if (frame.style === 'sparkle-frame') {
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6, 16, 6]);
    drawRoundedRect(ctx, 14, 14, width - 28, height - 28, 24);
    ctx.stroke();
  } else if (frame.style === 'arcade-corners') {
    ctx.lineWidth = 5;
    const arm = 48;
    const inset = 16;
    ctx.beginPath();
    ctx.moveTo(inset, inset + arm);
    ctx.lineTo(inset, inset);
    ctx.lineTo(inset + arm, inset);
    ctx.moveTo(width - inset - arm, inset);
    ctx.lineTo(width - inset, inset);
    ctx.lineTo(width - inset, inset + arm);
    ctx.moveTo(inset, height - inset - arm);
    ctx.lineTo(inset, height - inset);
    ctx.lineTo(inset + arm, height - inset);
    ctx.moveTo(width - inset - arm, height - inset);
    ctx.lineTo(width - inset, height - inset);
    ctx.lineTo(width - inset, height - inset - arm);
    ctx.stroke();
  } else {
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    drawRoundedRect(ctx, 14, 14, width - 28, height - 28, 26);
    ctx.stroke();
  }
  ctx.restore();
}

function getLayoutSlots(layoutId, width, height, pad, gap, footerHeight) {
  const slots = [];
  const innerW = width - pad * 2;
  const innerH = height - pad - footerHeight;

  if (layoutId === 'single') {
    slots.push({ x: pad, y: pad, w: innerW, h: innerH });
  } else if (layoutId === 'duo') {
    const slotW = (innerW - gap) / 2;
    for (let i = 0; i < 2; i++) {
      slots.push({ x: pad + i * (slotW + gap), y: pad, w: slotW, h: innerH });
    }
  } else if (layoutId === 'triple') {
    const slotH = (innerH - gap * 2) / 3;
    for (let i = 0; i < 3; i++) {
      slots.push({ x: pad, y: pad + i * (slotH + gap), w: innerW, h: slotH });
    }
  } else if (layoutId === 'strip') {
    const slotH = (innerH - gap * 3) / 4;
    for (let i = 0; i < 4; i++) {
      slots.push({ x: pad, y: pad + i * (slotH + gap), w: innerW, h: slotH });
    }
  } else if (layoutId === 'grid') {
    const slotW = (innerW - gap) / 2;
    const slotH = (innerH - gap) / 2;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        slots.push({
          x: pad + col * (slotW + gap),
          y: pad + row * (slotH + gap),
          w: slotW,
          h: slotH,
        });
      }
    }
  } else if (layoutId === 'grid6') {
    const slotW = (innerW - gap * 2) / 3;
    const slotH = (innerH - gap) / 2;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        slots.push({
          x: pad + col * (slotW + gap),
          y: pad + row * (slotH + gap),
          w: slotW,
          h: slotH,
        });
      }
    }
  }
  return slots;
}

async function renderCompositePhoto({
  photos,
  layoutId,
  frameId,
  filterId,
  stickers,
  strokes = [],
  caption,
  eventMode,
  eventName,
  eventDate,
  receiptMode,
}) {
  const frame = FRAMES.find((f) => f.id === frameId) || FRAMES[0];
  const filter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const loadedImages = await Promise.all(photos.map((src) => loadImage(src)));

  const eventLine =
    eventMode && (eventName.trim() || eventDate.trim())
      ? `${eventName.trim() || 'SPECIAL EVENT'}${eventDate.trim() ? ` • ${eventDate.trim()}` : ''}`
      : '';

  if (receiptMode) {
    const width = 620;
    const photoH = 380;
    const height = 660 + photoH;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FAF8F5';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PURIKURA POP RECEIPT', width / 2, 54);

    ctx.font = '18px monospace';
    ctx.fillText('----------------------------------------', width / 2, 86);
    ctx.fillText(
      `DATE: ${eventDate.trim() || new Date().toLocaleDateString()}`,
      width / 2,
      116
    );
    if (eventLine) {
      ctx.fillText(`EVENT: ${eventLine.slice(0, 34)}`, width / 2, 144);
    }

    const img = loadedImages[0];
    if (img) {
      ctx.save();
      ctx.filter = 'grayscale(1) contrast(1.6) brightness(1.06)';
      const ratio = Math.min((width - 80) / img.width, photoH / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, (width - dw) / 2, 170 + (photoH - dh) / 2, dw, dh);
      ctx.restore();
    }

    const yBase = 190 + photoH;
    ctx.fillStyle = '#111827';
    ctx.font = '20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('1x BESTIE SNAP', 48, yBase + 36);
    ctx.textAlign = 'right';
    ctx.fillText('FREE', width - 48, yBase + 36);

    ctx.textAlign = 'left';
    ctx.fillText('1x EXTRA SPARKLES', 48, yBase + 70);
    ctx.textAlign = 'right';
    ctx.fillText('0.00', width - 48, yBase + 70);

    ctx.textAlign = 'center';
    ctx.fillText('----------------------------------------', width / 2, yBase + 106);
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`TOTAL: ${(caption || 'PRICELESS 💖').toUpperCase().slice(0, 26)}`, width / 2, yBase + 144);
    ctx.font = '18px monospace';
    ctx.fillText('THANK YOU FOR SMILING!', width / 2, yBase + 188);

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          resolve({ blob, dataUrl: canvas.toDataURL('image/png', 0.95), width, height });
        },
        'image/png',
        0.95
      );
    });
  }

  let width = 800;
  let height = 960;
  const pad = 48;
  const gap = 24;
  const footerHeight = eventLine ? 165 : 135;

  if (layoutId === 'duo') {
    width = 1120;
    height = 760;
  } else if (layoutId === 'triple') {
    width = 560;
    height = 1320;
  } else if (layoutId === 'strip') {
    width = 560;
    height = 1580;
  } else if (layoutId === 'grid') {
    width = 920;
    height = 1040;
  } else if (layoutId === 'grid6') {
    width = 1280;
    height = 1040;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = frame.bgHex;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  for (let y = 30; y < height; y += 56) {
    for (let x = 30; x < width; x += 56) {
      ctx.beginPath();
      ctx.arc(x + ((y / 56) % 2) * 28, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const slots = getLayoutSlots(layoutId, width, height, pad, gap, footerHeight);

  slots.forEach((slot, idx) => {
    const img = loadedImages[idx] || loadedImages[0];
    if (!img) return;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.08)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, slot.x - 6, slot.y - 6, slot.w + 12, slot.h + 12, 22);
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, slot.x, slot.y, slot.w, slot.h, 18);
    ctx.clip();

    if (filter.canvas && filter.canvas !== 'none') {
      ctx.filter = filter.canvas;
    }

    const imgAspect = img.width / img.height;
    const slotAspect = slot.w / slot.h;
    let drawW, drawH, offsetX, offsetY;

    if (imgAspect > slotAspect) {
      drawH = slot.h;
      drawW = slot.h * imgAspect;
      offsetX = slot.x - (drawW - slot.w) / 2;
      offsetY = slot.y;
    } else {
      drawW = slot.w;
      drawH = slot.w / imgAspect;
      offsetX = slot.x;
      offsetY = slot.y - (drawH - slot.h) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    ctx.restore();
  });

  drawFrameDecorations(ctx, frame, width, height);

  const footerCenterY = height - footerHeight / 2 - 4;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const trimmedCaption = (caption || '').trim();
  const dateStr =
    eventDate.trim() ||
    new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  if (eventLine) {
    ctx.fillStyle = frame.accentHex;
    ctx.font = 'bold 20px "Quicksand", sans-serif';
    ctx.fillText(`★ ${eventLine} ★`, width / 2, footerCenterY - 38, width - 110);
  }

  if (trimmedCaption) {
    ctx.fillStyle = frame.textHex;
    ctx.font = 'bold 34px "Fredoka", "Quicksand", sans-serif';
    ctx.fillText(trimmedCaption, width / 2, footerCenterY + (eventLine ? -2 : -14), width - 110);

    ctx.fillStyle = frame.accentHex;
    ctx.font = '600 18px "Quicksand", sans-serif';
    ctx.fillText(`✿ PURIKURA POP • ${dateStr} ✿`, width / 2, footerCenterY + (eventLine ? 34 : 24));
  } else {
    ctx.fillStyle = frame.textHex;
    ctx.font = 'bold 28px "Fredoka", "Quicksand", sans-serif';
    ctx.fillText(`✨ Purikura Pop • ${dateStr} ✨`, width / 2, footerCenterY + (eventLine ? 12 : 0));
  }
  ctx.restore();

  drawStrokesOnCanvas(ctx, strokes, width, height);

  stickers.forEach((st) => {
    const sx = (st.x / 100) * width;
    const sy = (st.y / 100) * height;
    const fontSize = Math.round(width * 0.085 * (st.scale || 1));

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(((st.rotation || 0) * Math.PI) / 180);
    ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.16)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillText(st.emoji, 0, 0);
    ctx.restore();
  });

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve({ blob, dataUrl: canvas.toDataURL('image/png', 0.95), width, height });
      },
      'image/png',
      0.95
    );
  });
}

// ============================================================================
// 🎞️ BOOMERANG / GIF-STYLE WEBM RECORDING HELPER
// ============================================================================
async function buildBoomerangVideo(photos, filterCss) {
  if (!photos.length || typeof MediaRecorder === 'undefined') return null;
  const sequence = photos.length > 1 ? [...photos, ...photos.slice(1, -1).reverse()] : photos;
  const imgs = await Promise.all(sequence.map((src) => loadImage(src)));

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');

  const stream = canvas.captureStream(12);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : MediaRecorder.isTypeSupported('video/webm')
    ? 'video/webm'
    : '';

  if (!mimeType) return null;

  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const done = new Promise((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  recorder.start();
  for (let loop = 0; loop < 3; loop++) {
    for (const img of imgs) {
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (filterCss && filterCss !== 'none') ctx.filter = filterCss;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      await new Promise((r) => setTimeout(r, 140));
    }
  }
  recorder.stop();
  return done;
}

// ============================================================================
// ☁️ SUPABASE UPLOAD + LOCALHOST QR FIX
// ============================================================================
function generateSecureToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function uploadToSupabase(blob) {
  const { url, anonKey, bucket } = SUPABASE_CONFIG;
  if (!url || !anonKey) return { configured: false };

  const token = generateSecureToken();
  const filePath = `${token}.png`;
  const cleanUrl = url.replace(/\/$/, '');
  const uploadEndpoint = `${cleanUrl}/storage/v1/object/${bucket}/${filePath}`;

  const res = await fetch(uploadEndpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${anonKey}`,
      apikey: anonKey,
      'Content-Type': 'image/png',
      'x-upsert': 'false',
    },
    body: blob,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`Upload failed (${res.status}): ${errText}`);
  }

  const publicImageUrl = `${cleanUrl}/storage/v1/object/public/${bucket}/${filePath}`;
  const isLocalhost =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  const sharePageUrl = isLocalhost
    ? publicImageUrl
    : `${window.location.origin}${window.location.pathname}?dl=${encodeURIComponent(
        token
      )}&img=${encodeURIComponent(publicImageUrl)}`;

  return { configured: true, token, publicImageUrl, sharePageUrl };
}

// ============================================================================
// 🌸 FLOATING DECORATIONS & MOBILE DOWNLOAD PAGE
// ============================================================================
const FloatingDecor = ({ packId = 'arcade' }) => {
  const iconsByPack = {
    arcade: ['💖', '✨', '🌸', '⭐', '☁️', '🍓', '💜', '🎀'],
    christmas: ['🎄', '❄️', '🎁', '🔔', '⭐', '🍪', '🦌', '🕯️'],
    valentines: ['💘', '💌', '🌹', '💖', '🧸', '🍓', '🎀', '💞'],
    halloween: ['🎃', '👻', '🦇', '🕸️', '🌙', '🍬', '🔮', '✨'],
    birthday: ['🎂', '🎉', '🎈', '🥳', '✨', '🎁', '💖', '👑'],
  };
  const icons = iconsByPack[packId] || iconsByPack.arcade;
  const spots = [
    ['6%', '12%', '7s', '0s', 'text-2xl'],
    ['16%', '76%', '6s', '1s', 'text-xl'],
    ['84%', '15%', '8s', '0.5s', 'text-3xl'],
    ['90%', '72%', '6.5s', '1.5s', 'text-2xl'],
    ['48%', '8%', '9s', '2s', 'text-3xl'],
    ['74%', '86%', '7.5s', '0.8s', 'text-2xl'],
    ['10%', '44%', '8.5s', '1.2s', 'text-xl'],
    ['92%', '42%', '7.2s', '0.3s', 'text-2xl'],
  ];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {spots.map(([left, top, dur, delay, size], idx) => (
        <div
          key={idx}
          style={{ left, top, animation: `floatSlow ${dur} ease-in-out ${delay} infinite` }}
          className={`absolute ${size} opacity-55 select-none`}
        >
          {icons[idx]}
        </div>
      ))}
    </div>
  );
};

function CuteDownloadPage({ imageUrl, onOpenBooth }) {
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async () => {
    sfx.playFanfare();
    setSavedNotice(true);
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `purikura-pop-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(imageUrl, '_blank');
    }
    setTimeout(() => setSavedNotice(false), 3500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-emerald-100 flex flex-col items-center justify-center p-5 relative overflow-hidden font-['Quicksand']">
      <FloatingDecor />
      <div className="relative z-10 w-full max-w-md bg-white/90 backdrop-blur-md rounded-[2.5rem] border-4 border-pink-300 shadow-[0_14px_0_#f9a8d4] p-6 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-100 border-2 border-pink-300 text-pink-600 font-bold text-sm mb-3">
          <Sparkles className="w-4 h-4" /> Your Kawaii Photo is Ready!
        </div>
        <h1 className="font-['Fredoka'] text-3xl font-bold text-pink-600 mb-2">Purikura Pop! ✨</h1>
        <div className="bg-gradient-to-b from-pink-50 to-purple-50 p-3 rounded-3xl border-2 border-pink-200 mb-5 shadow-inner">
          <img
            src={imageUrl}
            alt="Your Kawaii Photobooth Strip"
            className="w-full max-h-[54vh] object-contain rounded-2xl mx-auto shadow-md"
          />
        </div>
        <button
          onClick={handleSave}
          className="w-full py-4 px-6 rounded-full bg-gradient-to-r from-pink-400 via-rose-400 to-purple-400 text-white font-['Fredoka'] text-xl font-bold shadow-[0_6px_0_#be185d] active:translate-y-1 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Download className="w-6 h-6" />
          {savedNotice ? 'Saved to Device! 💖' : 'Save Photo'}
        </button>
        <button
          onClick={onOpenBooth}
          className="mt-4 text-xs font-bold text-purple-600 hover:text-pink-600 underline cursor-pointer"
        >
          Take your own photos in Purikura Pop! →
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 🎀 MAIN PHOTOBOOTH APPLICATION
// ============================================================================
export default function App() {
  const [sharedImageUrl, setSharedImageUrl] = useState(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('img');
  });

  const [step, setStep] = useState('start');
  const [muted, setMuted] = useState(false);

  const [selectedPack, setSelectedPack] = useState('arcade');
  const [selectedLayout, setSelectedLayout] = useState('strip');
  const [selectedFrame, setSelectedFrame] = useState('bunny');
  const [selectedFilter, setSelectedFilter] = useState('softpink');
  const [boomerangMode, setBoomerangMode] = useState(false);
  const [receiptMode, setReceiptMode] = useState(false);

  const [eventMode, setEventMode] = useState(false);
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');

  const [cameraStatus, setCameraStatus] = useState('idle');
  const [cameraError, setCameraError] = useState('');
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [isShooting, setIsShooting] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [posePrompt, setPosePrompt] = useState('');
  const [shotIndex, setShotIndex] = useState(0);
  const [flashActive, setFlashActive] = useState(false);

  const [editTool, setEditTool] = useState('sticker'); // 'sticker' | 'pen'
  const [stickers, setStickers] = useState([]);
  const [activeStickerId, setActiveStickerId] = useState(null);
  const [strokes, setStrokes] = useState([]);
  const [activePen, setActivePen] = useState(PEN_COLORS[0]);
  const [penSize, setPenSize] = useState(7);
  const [caption, setCaption] = useState('');
  const previewContainerRef = useRef(null);
  const draggingRef = useRef(null);
  const drawingStrokeRef = useRef(null);

  const [isRendering, setIsRendering] = useState(false);
  const [finalDataUrl, setFinalDataUrl] = useState('');
  const [boomerangUrl, setBoomerangUrl] = useState('');
  const [boomerangFrameIdx, setBoomerangFrameIdx] = useState(0);
  const [uploadState, setUploadState] = useState('idle');
  const [uploadError, setUploadError] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [showQrPreviewModal, setShowQrPreviewModal] = useState(false);

  const [secondsIdle, setSecondsIdle] = useState(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const activePackObj = THEME_PACKS.find((p) => p.id === selectedPack) || THEME_PACKS[0];
  const activeFrameObj = FRAMES.find((f) => f.id === selectedFrame) || FRAMES[0];
  const activeFilterObj = FILTERS.find((f) => f.id === selectedFilter) || FILTERS[0];
  const activeLayoutObj = LAYOUTS.find((l) => l.id === selectedLayout) || LAYOUTS[0];

  const applyThemePack = (packId) => {
    sfx.playPop();
    setSelectedPack(packId);
    const pack = THEME_PACKS.find((p) => p.id === packId);
    if (pack?.defaultFrame) setSelectedFrame(pack.defaultFrame);
  };

  const handleMysteryFrame = () => {
    sfx.playSparkle();
    const randFrame = FRAMES[Math.floor(Math.random() * FRAMES.length)];
    const nonReceiptFilters = FILTERS.filter((f) => f.id !== 'receipt');
    const randFilter = nonReceiptFilters[Math.floor(Math.random() * nonReceiptFilters.length)];
    const pool = activePackObj.stickers;
    const picked = Array.from({ length: 3 }, (_, i) => ({
      id: `mystery-${Date.now()}-${i}`,
      emoji: pool[Math.floor(Math.random() * pool.length)],
      x: 20 + i * 28,
      y: 22 + (i % 2) * 52,
      scale: 1.05,
      rotation: (Math.random() - 0.5) * 24,
    }));

    setSelectedFrame(randFrame.id);
    setSelectedFilter(randFilter.id);
    setStickers(picked);
    setReceiptMode(false);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sfx.muted = next;
    if (!next) sfx.playPop();
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraStatus('idle');
  }, []);

  const resetToStart = useCallback(() => {
    stopCamera();
    setStep('start');
    setCapturedPhotos([]);
    setStickers([]);
    setStrokes([]);
    setActiveStickerId(null);
    setCaption('');
    setFinalDataUrl('');
    setBoomerangUrl('');
    setReceiptMode(false);
    setUploadState('idle');
    setUploadError('');
    setShareUrl('');
    setIsShooting(false);
    setCountdown(null);
    setPosePrompt('');
    setSecondsIdle(0);
  }, [stopCamera]);

  useEffect(() => {
    if (step === 'start' || sharedImageUrl) {
      setSecondsIdle(0);
      return;
    }
    const resetIdle = () => setSecondsIdle(0);
    const events = ['pointerdown', 'keydown', 'touchstart', 'mousemove'];
    events.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));

    const interval = setInterval(() => {
      if (isShooting) return;
      setSecondsIdle((prev) => {
        if (prev + 1 >= 60) {
          resetToStart();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetIdle));
      clearInterval(interval);
    };
  }, [step, isShooting, sharedImageUrl, resetToStart]);

  useEffect(() => {
    if (!boomerangMode || capturedPhotos.length < 2) return;
    const seqLen = capturedPhotos.length * 2 - 2;
    const timer = setInterval(() => {
      setBoomerangFrameIdx((prev) => (prev + 1) % Math.max(1, seqLen));
    }, 170);
    return () => clearInterval(timer);
  }, [boomerangMode, capturedPhotos]);

  const startCamera = useCallback(async () => {
    setCameraStatus('requesting');
    setCameraError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is not supported in this browser.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraStatus('ready');
    } catch (err) {
      setCameraStatus('error');
      setCameraError(err.message || 'Could not start camera.');
    }
  }, []);

  useEffect(() => {
    if (step === 'camera') startCamera();
    else stopCamera();
  }, [step, startCamera, stopCamera]);

  const captureSingleFrame = () => {
    const video = videoRef.current;
    if (!video) return null;
    const vw = video.videoWidth || 1280;
    const vh = video.videoHeight || 960;
    const canvas = document.createElement('canvas');
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext('2d');
    ctx.translate(vw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, vw, vh);
    return canvas.toDataURL('image/png');
  };

  const startPhotoSequence = async () => {
    if (isShooting || cameraStatus !== 'ready') return;
    const totalShots = boomerangMode ? Math.max(4, activeLayoutObj.shots) : activeLayoutObj.shots;

    setIsShooting(true);
    setCapturedPhotos([]);
    setBoomerangUrl('');
    const shotsTaken = [];

    for (let s = 0; s < totalShots; s++) {
      setShotIndex(s + 1);
      setPosePrompt(POSE_PROMPTS[(s + Math.floor(Math.random() * 2)) % POSE_PROMPTS.length]);

      for (let c = 3; c >= 1; c--) {
        setCountdown(c);
        sfx.playBeep(c === 1);
        await new Promise((r) => setTimeout(r, boomerangMode ? 550 : 850));
      }

      setCountdown('SMILE! ✨');
      sfx.playShutter();
      setFlashActive(true);
      setTimeout(() => setFlashActive(false), 200);

      const frameDataUrl = captureSingleFrame();
      if (frameDataUrl) {
        shotsTaken.push(frameDataUrl);
        setCapturedPhotos([...shotsTaken]);
      }

      await new Promise((r) => setTimeout(r, boomerangMode ? 220 : 450));
      setCountdown(null);
    }

    setPosePrompt('');
    setIsShooting(false);
    sfx.playFanfare();
    setStep('preview');

    if (boomerangMode && shotsTaken.length > 0) {
      const vidBlob = await buildBoomerangVideo(shotsTaken, activeFilterObj.css);
      if (vidBlob) setBoomerangUrl(URL.createObjectURL(vidBlob));
    }
  };

  const addSticker = (emoji) => {
    sfx.playPop();
    const id = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const offset = (stickers.length % 5) * 4;
    const newSticker = {
      id,
      emoji,
      x: 46 + offset,
      y: 44 + offset,
      scale: 1,
      rotation: (Math.random() - 0.5) * 18,
    };
    setStickers((prev) => [...prev, newSticker]);
    setActiveStickerId(id);
  };

  const handleCanvasPointerDown = (e) => {
    if (editTool !== 'pen' || receiptMode) return;
    const rect = previewContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const strokeId = `stroke-${Date.now()}`;
    drawingStrokeRef.current = { id: strokeId, rect };
    e.currentTarget.setPointerCapture(e.pointerId);
    setStrokes((prev) => [
      ...prev,
      { id: strokeId, color: activePen.color, mode: activePen.mode, size: penSize, points: [{ x, y }] },
    ]);
  };

  const handleStickerPointerDown = (e, sticker) => {
    if (editTool === 'pen') return;
    e.stopPropagation();
    setActiveStickerId(sticker.id);
    const rect = previewContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    draggingRef.current = { id: sticker.id, rect };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (drawingStrokeRef.current) {
      const { id, rect } = drawingStrokeRef.current;
      const x = Math.min(98, Math.max(2, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.min(98, Math.max(2, ((e.clientY - rect.top) / rect.height) * 100));
      setStrokes((prev) =>
        prev.map((st) => (st.id === id ? { ...st, points: [...st.points, { x, y }] } : st))
      );
      return;
    }
    if (!draggingRef.current) return;
    const { id, rect } = draggingRef.current;
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setStickers((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, x: Math.min(94, Math.max(6, xPct)), y: Math.min(94, Math.max(6, yPct)) } : s
      )
    );
  };

  const handlePointerUp = (e) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    drawingStrokeRef.current = null;
    draggingRef.current = null;
  };

  const handleFinishAndGenerate = async () => {
    sfx.playSparkle();
    setIsRendering(true);
    setUploadState('uploading');
    setUploadError('');
    setStep('finish');

    try {
      const { dataUrl, blob } = await renderCompositePhoto({
        photos: capturedPhotos,
        layoutId: selectedLayout,
        frameId: selectedFrame,
        filterId: selectedFilter,
        stickers,
        strokes,
        caption,
        eventMode,
        eventName,
        eventDate,
        receiptMode,
      });

      setFinalDataUrl(dataUrl);
      setIsRendering(false);

      const result = await uploadToSupabase(blob);
      if (result.configured) {
        setShareUrl(result.sharePageUrl);
        setUploadState('done');
        sfx.playFanfare();
      } else {
        setShareUrl(`${window.location.origin}${window.location.pathname}?demo=1`);
        setUploadState('local-only');
      }
    } catch (err) {
      setIsRendering(false);
      setUploadState('error');
      setUploadError(err.message || 'Cloud upload failed.');
    }
  };

  if (sharedImageUrl) {
    return (
      <CuteDownloadPage
        imageUrl={sharedImageUrl}
        onOpenBooth={() => {
          window.history.replaceState({}, '', window.location.pathname);
          setSharedImageUrl(null);
        }}
      />
    );
  }

  const boomerangSeq =
    capturedPhotos.length > 1
      ? [...capturedPhotos, ...capturedPhotos.slice(1, -1).reverse()]
      : capturedPhotos;
  const activeBoomerangPhoto = boomerangSeq[boomerangFrameIdx % Math.max(1, boomerangSeq.length)];

  const previewGridClass =
    selectedLayout === 'grid6'
      ? 'grid-cols-3'
      : selectedLayout === 'grid' || selectedLayout === 'duo'
      ? 'grid-cols-2'
      : 'grid-cols-1';

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${activePackObj.bgClass} text-slate-800 font-['Quicksand'] flex flex-col justify-between relative overflow-x-hidden select-none`}
    >
      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-16px) rotate(8deg); }
        }
        @keyframes popIn {
          0% { transform: scale(0.85); opacity: 0; }
          70% { transform: scale(1.04); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-pop { animation: popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
      `}</style>

      <FloatingDecor packId={selectedPack} />

      <header className="relative z-20 w-full max-w-5xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-2">
        <button
          onClick={() => {
            sfx.playPop();
            resetToStart();
          }}
          className="flex items-center gap-2 bg-white/85 backdrop-blur-md px-4 py-2 rounded-full border-2 border-pink-300 shadow-[0_4px_0_#f9a8d4] cursor-pointer"
        >
          <span className="text-xl">{activePackObj.emoji}</span>
          <span className="font-['Fredoka'] font-bold text-lg sm:text-xl bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
            Purikura Pop!
          </span>
        </button>

        <div className="flex items-center gap-2">
          {eventMode && (
            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 text-xs font-bold">
              <CalendarHeart className="w-3.5 h-3.5" /> {eventName || 'Event Mode'}
            </span>
          )}
          <button
            onClick={toggleMute}
            className="p-2.5 rounded-full bg-white/85 border-2 border-purple-300 text-purple-600 shadow-[0_4px_0_#d8b4fe] cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 py-3 flex flex-col items-center justify-center">
        {step === 'start' && (
          <div className="animate-pop w-full max-w-xl bg-white/85 backdrop-blur-md rounded-[2.75rem] border-4 border-pink-300 shadow-[0_14px_0_#f9a8d4] p-8 text-center">
            <div className="flex justify-center gap-2 flex-wrap mb-5">
              {THEME_PACKS.map((pack) => (
                <button
                  key={pack.id}
                  onClick={() => applyThemePack(pack.id)}
                  className={`px-3 py-1.5 rounded-full border-2 text-xs font-bold cursor-pointer ${
                    selectedPack === pack.id
                      ? 'bg-pink-500 text-white border-pink-600 shadow'
                      : 'bg-white text-purple-800 border-purple-200'
                  }`}
                >
                  {pack.emoji} {pack.name}
                </button>
              ))}
            </div>

            <h1 className="font-['Fredoka'] text-4xl sm:text-5xl font-bold text-pink-600 mb-2">
              Purikura Pop!
            </h1>
            <p className="text-sm sm:text-base text-purple-800/80 font-semibold mb-6">
              Theme packs, pose prompts, mystery frames, glitter doodles, boomerang GIFs &amp; thermal receipts.
            </p>

            <button
              onClick={() => {
                sfx.playFanfare();
                setStep('layout');
              }}
              className="inline-flex items-center gap-3 px-12 py-5 rounded-full bg-gradient-to-r from-pink-400 via-rose-400 to-purple-400 text-white font-['Fredoka'] text-2xl font-bold shadow-[0_8px_0_#be185d] cursor-pointer"
            >
              <Camera className="w-7 h-7" /> START!
            </button>
          </div>
        )}

        {step === 'layout' && (
          <div className="animate-pop w-full max-w-4xl bg-white/85 backdrop-blur-md rounded-[2.5rem] border-4 border-purple-300 shadow-[0_12px_0_#d8b4fe] p-6 sm:p-8 text-center">
            <h2 className="font-['Fredoka'] text-3xl font-bold text-purple-700 mb-4">
              Choose Layout &amp; Mode ✨
            </h2>

            <div className="flex flex-wrap justify-center gap-3 mb-6">
              <button
                onClick={() => {
                  sfx.playPop();
                  setBoomerangMode((v) => !v);
                }}
                className={`px-4 py-2 rounded-full border-2 font-bold text-sm flex items-center gap-2 cursor-pointer ${
                  boomerangMode
                    ? 'bg-purple-600 text-white border-purple-700'
                    : 'bg-white text-purple-700 border-purple-300'
                }`}
              >
                <Film className="w-4 h-4" /> Boomerang / GIF Mode: {boomerangMode ? 'ON' : 'OFF'}
              </button>

              <button
                onClick={() => {
                  sfx.playPop();
                  setEventMode((v) => !v);
                }}
                className={`px-4 py-2 rounded-full border-2 font-bold text-sm flex items-center gap-2 cursor-pointer ${
                  eventMode
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-white text-amber-800 border-amber-300'
                }`}
              >
                <CalendarHeart className="w-4 h-4" /> Event Mode: {eventMode ? 'ON' : 'OFF'}
              </button>
            </div>

            {eventMode && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto mb-6">
                <input
                  type="text"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="Event name (e.g. Emma's 21st)"
                  className="px-4 py-2.5 rounded-2xl bg-white border-2 border-amber-300 font-bold text-sm"
                />
                <input
                  type="text"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="Date (e.g. Dec 25, 2026)"
                  className="px-4 py-2.5 rounded-2xl bg-white border-2 border-amber-300 font-bold text-sm"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {LAYOUTS.map((layout) => (
                <button
                  key={layout.id}
                  onClick={() => {
                    sfx.playPop();
                    setSelectedLayout(layout.id);
                  }}
                  className={`p-4 rounded-3xl border-4 cursor-pointer ${
                    selectedLayout === layout.id
                      ? 'bg-pink-100 border-pink-400 shadow-[0_6px_0_#f472b6]'
                      : 'bg-white border-purple-200'
                  }`}
                >
                  <h3 className="font-['Fredoka'] text-xl font-bold">{layout.name}</h3>
                  <p className="text-xs font-semibold text-slate-500">{layout.desc}</p>
                </button>
              ))}
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setStep('start')}
                className="px-5 py-3 rounded-full bg-slate-100 border-2 border-slate-300 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={() => setStep('style')}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white font-['Fredoka'] text-xl font-bold shadow-[0_6px_0_#9333ea] flex items-center gap-2 cursor-pointer"
              >
                Next: Frame &amp; Filter <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {step === 'style' && (
          <div className="animate-pop w-full max-w-4xl bg-white/85 backdrop-blur-md rounded-[2.5rem] border-4 border-pink-300 shadow-[0_12px_0_#f9a8d4] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="font-['Fredoka'] text-3xl font-bold text-pink-600">Pick Your Vibe! 🌸</h2>
                <p className="text-xs font-bold text-purple-700">
                  Pack: {activePackObj.emoji} {activePackObj.name}
                </p>
              </div>
              <button
                onClick={handleMysteryFrame}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 text-white font-['Fredoka'] font-bold shadow-[0_4px_0_#be185d] flex items-center gap-2 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" /> Mystery Frame!
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-6">
              {FRAMES.map((frame) => (
                <button
                  key={frame.id}
                  onClick={() => {
                    sfx.playPop();
                    setSelectedFrame(frame.id);
                  }}
                  style={{
                    backgroundColor: frame.bgHex,
                    borderColor: selectedFrame === frame.id ? frame.accentHex : frame.borderHex,
                  }}
                  className={`p-3 rounded-2xl border-4 flex flex-col items-center gap-1 cursor-pointer ${
                    selectedFrame === frame.id ? 'scale-105 ring-2 ring-pink-400' : 'opacity-85'
                  }`}
                >
                  <span className="text-3xl">{frame.emoji}</span>
                  <span style={{ color: frame.textHex }} className="font-['Fredoka'] text-sm font-bold">
                    {frame.name}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
              {FILTERS.map((flt) => (
                <button
                  key={flt.id}
                  onClick={() => {
                    sfx.playPop();
                    setSelectedFilter(flt.id);
                  }}
                  className={`p-3 rounded-2xl border-2 font-bold flex items-center justify-center gap-2 cursor-pointer ${
                    selectedFilter === flt.id
                      ? 'bg-gradient-to-r from-pink-400 to-purple-400 text-white border-pink-500'
                      : 'bg-white border-purple-200 text-purple-800'
                  }`}
                >
                  <span>{flt.emoji}</span>
                  <span>{flt.name}</span>
                </button>
              ))}
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setStep('layout')}
                className="px-5 py-3 rounded-full bg-slate-100 border-2 border-slate-300 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={() => setStep('camera')}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white font-['Fredoka'] text-xl font-bold shadow-[0_6px_0_#be185d] flex items-center gap-2 cursor-pointer"
              >
                <Camera className="w-5 h-5" /> Open Camera!
              </button>
            </div>
          </div>
        )}

        {step === 'camera' && (
          <div className="animate-pop w-full max-w-2xl bg-white/90 rounded-[2.5rem] border-4 border-pink-300 shadow-[0_12px_0_#f9a8d4] p-5 sm:p-6 text-center">
            <div
              style={{ backgroundColor: activeFrameObj.bgHex, borderColor: activeFrameObj.accentHex }}
              className="relative w-full aspect-[4/3] rounded-[2rem] border-4 overflow-hidden flex items-center justify-center mb-4"
            >
              <video
                ref={videoRef}
                playsInline
                muted
                style={{ transform: 'scaleX(-1)', filter: activeFilterObj.css }}
                className={`w-full h-full object-cover ${cameraStatus === 'ready' ? 'block' : 'hidden'}`}
              />

              {cameraStatus === 'error' && (
                <div className="p-6 bg-white/95 rounded-3xl m-4 border-2 border-rose-300">
                  <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700 mb-3">{cameraError}</p>
                  <button
                    onClick={startCamera}
                    className="px-5 py-2 rounded-full bg-pink-400 text-white font-bold cursor-pointer"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {countdown !== null && (
                <div className="absolute inset-0 bg-pink-900/25 flex flex-col items-center justify-center z-20 px-4">
                  <div className="px-8 py-3 rounded-full bg-white/95 border-4 border-pink-400 shadow-xl animate-bounce">
                    <span className="font-['Fredoka'] text-5xl font-bold text-pink-500">{countdown}</span>
                  </div>
                  {posePrompt && (
                    <span className="mt-3 px-5 py-1.5 rounded-full bg-purple-600 text-white text-base font-bold shadow">
                      {posePrompt}
                    </span>
                  )}
                </div>
              )}

              {flashActive && <div className="absolute inset-0 bg-white z-30" />}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                disabled={isShooting}
                onClick={() => setStep('style')}
                className="px-5 py-3 rounded-full bg-slate-100 border-2 border-slate-300 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Style
              </button>
              <button
                disabled={cameraStatus !== 'ready' || isShooting}
                onClick={startPhotoSequence}
                className="flex-1 max-w-xs py-4 px-6 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white font-['Fredoka'] text-xl font-bold shadow-[0_7px_0_#be185d] disabled:opacity-50 cursor-pointer"
              >
                {isShooting
                  ? `Shot ${shotIndex}...`
                  : boomerangMode
                  ? 'Snap Boomerang! 🎞️'
                  : `Take ${activeLayoutObj.shots} Photo${activeLayoutObj.shots > 1 ? 's' : ''}!`}
              </button>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="animate-pop w-full max-w-4xl bg-white/90 rounded-[2.5rem] border-4 border-purple-300 shadow-[0_12px_0_#d8b4fe] p-5 sm:p-7">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-6 flex flex-col items-center gap-3">
                <div
                  ref={previewContainerRef}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  style={
                    receiptMode
                      ? { backgroundColor: '#FAF8F5', borderColor: '#111827' }
                      : { backgroundColor: activeFrameObj.bgHex, borderColor: activeFrameObj.accentHex }
                  }
                  className={`relative w-full max-w-[360px] rounded-[2rem] border-4 p-4 shadow-lg overflow-hidden touch-none ${
                    editTool === 'pen' && !receiptMode ? 'cursor-crosshair' : ''
                  }`}
                >
                  {receiptMode ? (
                    <div className="font-mono text-gray-900 text-center space-y-2 py-2">
                      <p className="font-bold text-base">PURIKURA POP RECEIPT</p>
                      <p className="text-xs border-y border-dashed border-gray-800 py-1">
                        {eventDate || new Date().toLocaleDateString()}
                      </p>
                      {capturedPhotos[0] && (
                        <img
                          src={capturedPhotos[0]}
                          alt="Receipt"
                          className="w-full h-48 object-cover grayscale contrast-150 rounded"
                        />
                      )}
                      <p className="text-xs font-bold">TOTAL: {(caption || 'PRICELESS 💖').toUpperCase()}</p>
                    </div>
                  ) : (
                    <>
                      <div className={`grid gap-2 ${previewGridClass}`}>
                        {capturedPhotos.map((src, idx) => (
                          <div key={idx} className="bg-white p-1 rounded-2xl overflow-hidden aspect-[4/3]">
                            <img
                              src={src}
                              alt={`Shot ${idx + 1}`}
                              style={{ filter: activeFilterObj.css }}
                              className="w-full h-full object-cover rounded-xl pointer-events-none"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 text-center">
                        {eventMode && (eventName || eventDate) && (
                          <p style={{ color: activeFrameObj.accentHex }} className="text-xs font-bold">
                            ★ {eventName} {eventDate && `• ${eventDate}`} ★
                          </p>
                        )}
                        {caption && (
                          <p style={{ color: activeFrameObj.textHex }} className="font-['Fredoka'] font-bold">
                            {caption}
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  {!receiptMode && strokes.length > 0 && (
                    <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 w-full h-full">
                      {strokes.map((st) => (
                        <polyline
                          key={st.id}
                          fill="none"
                          stroke={st.color}
                          strokeWidth={st.size * 0.45}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={st.points.map((p) => `${p.x},${p.y}`).join(' ')}
                        />
                      ))}
                    </svg>
                  )}

                  {!receiptMode &&
                    stickers.map((st) => (
                      <div
                        key={st.id}
                        onPointerDown={(e) => handleStickerPointerDown(e, st)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveStickerId(st.id);
                        }}
                        style={{
                          left: `${st.x}%`,
                          top: `${st.y}%`,
                          transform: `translate(-50%, -50%) scale(${st.scale}) rotate(${st.rotation}deg)`,
                        }}
                        className={`absolute cursor-grab text-4xl ${
                          activeStickerId === st.id ? 'ring-2 ring-pink-500 rounded-full' : ''
                        }`}
                      >
                        {st.emoji}
                      </div>
                    ))}
                </div>

                {boomerangMode && activeBoomerangPhoto && (
                  <div className="flex items-center gap-2 bg-purple-100 border-2 border-purple-300 px-3 py-1.5 rounded-2xl">
                    <img
                      src={activeBoomerangPhoto}
                      alt="Boomerang preview"
                      style={{ filter: activeFilterObj.css }}
                      className="w-12 h-10 object-cover rounded-lg"
                    />
                    <span className="text-xs font-bold text-purple-800">Live Boomerang Loop</span>
                  </div>
                )}
              </div>

              <div className="md:col-span-6 flex flex-col gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditTool('sticker')}
                    className={`flex-1 py-2 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                      editTool === 'sticker' ? 'bg-pink-500 text-white border-pink-600' : 'bg-white border-pink-200'
                    }`}
                  >
                    <Gift className="w-4 h-4" /> Stickers
                  </button>
                  <button
                    onClick={() => setEditTool('pen')}
                    className={`flex-1 py-2 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                      editTool === 'pen' ? 'bg-purple-600 text-white border-purple-700' : 'bg-white border-purple-200'
                    }`}
                  >
                    <PenTool className="w-4 h-4" /> Doodle Pen
                  </button>
                  <button
                    onClick={() => setReceiptMode((v) => !v)}
                    className={`px-3 py-2 rounded-2xl border-2 font-bold text-sm flex items-center gap-1 cursor-pointer ${
                      receiptMode ? 'bg-gray-900 text-white border-gray-900' : 'bg-white border-gray-300'
                    }`}
                  >
                    <Receipt className="w-4 h-4" /> Receipt
                  </button>
                </div>

                {editTool === 'sticker' ? (
                  <div className="bg-pink-50 rounded-3xl border-2 border-pink-200 p-4">
                    <div className="grid grid-cols-5 gap-2">
                      {activePackObj.stickers.map((emoji, idx) => (
                        <button
                          key={idx}
                          onClick={() => addSticker(emoji)}
                          className="py-2 rounded-2xl bg-white border-2 border-pink-200 hover:scale-110 text-2xl cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                    {activeStickerId && (
                      <div className="mt-3 flex justify-end gap-2 text-xs font-bold">
                        <button
                          onClick={() =>
                            setStickers((prev) =>
                              prev.map((s) =>
                                s.id === activeStickerId ? { ...s, scale: Math.max(0.5, s.scale - 0.15) } : s
                              )
                            )
                          }
                          className="px-2.5 py-1 rounded-full bg-white border cursor-pointer"
                        >
                          -
                        </button>
                        <button
                          onClick={() =>
                            setStickers((prev) =>
                              prev.map((s) =>
                                s.id === activeStickerId ? { ...s, scale: Math.min(2.2, s.scale + 0.15) } : s
                              )
                            )
                          }
                          className="px-2.5 py-1 rounded-full bg-white border cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          onClick={() => {
                            setStickers((prev) => prev.filter((s) => s.id !== activeStickerId));
                            setActiveStickerId(null);
                          }}
                          className="p-1.5 rounded-full bg-rose-100 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-purple-50 rounded-3xl border-2 border-purple-200 p-4 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {PEN_COLORS.map((pen) => (
                        <button
                          key={pen.id}
                          onClick={() => setActivePen(pen)}
                          className={`px-3 py-1.5 rounded-full border-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                            activePen.id === pen.id ? 'bg-white border-purple-600 ring-2 ring-purple-300' : 'bg-white/70 border-purple-200'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: pen.color }} />
                          {pen.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="range"
                        min={3}
                        max={16}
                        value={penSize}
                        onChange={(e) => setPenSize(Number(e.target.value))}
                        className="flex-1"
                      />
                      <button
                        onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                        className="px-3 py-1 rounded-full bg-white border text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Undo2 className="w-3.5 h-3.5" /> Undo
                      </button>
                      <button
                        onClick={() => setStrokes([])}
                        className="px-3 py-1 rounded-full bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}

                <div className="bg-purple-50 rounded-3xl border-2 border-purple-200 p-4">
                  <label className="flex items-center gap-1.5 font-['Fredoka'] font-bold text-purple-700 text-sm mb-1.5">
                    <Type className="w-4 h-4" /> Caption / Receipt Note
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Besties forever! 💖"
                    className="w-full px-4 py-2 rounded-2xl bg-white border-2 border-purple-300 font-bold"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setCapturedPhotos([]);
                      setStep('camera');
                    }}
                    className="py-3.5 px-5 rounded-full bg-white border-2 border-pink-300 text-pink-600 font-['Fredoka'] font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" /> Retake
                  </button>
                  <button
                    onClick={handleFinishAndGenerate}
                    className="flex-1 py-4 px-6 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 text-white font-['Fredoka'] text-xl font-bold shadow-[0_6px_0_#be185d] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-5 h-5" /> Finish &amp; Get QR!
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'finish' && (
          <div className="animate-pop w-full max-w-4xl bg-white/90 rounded-[2.5rem] border-4 border-pink-300 shadow-[0_14px_0_#f9a8d4] p-6 sm:p-8">
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-emerald-100 border-2 border-emerald-300 text-emerald-700 text-xs font-bold mb-2">
                <Check className="w-4 h-4" /> Super Cute!
              </div>
              <h2 className="font-['Fredoka'] text-3xl font-bold text-pink-600">Your Photo is Ready! 🎉</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 flex flex-col items-center gap-3">
                {isRendering ? (
                  <div className="w-64 h-80 rounded-3xl bg-pink-50 border-4 border-pink-200 flex items-center justify-center">
                    <Sparkles className="w-10 h-10 text-pink-400 animate-spin" />
                  </div>
                ) : (
                  <img
                    src={finalDataUrl}
                    alt="Final print"
                    className="max-h-[48vh] w-auto rounded-2xl shadow-lg"
                  />
                )}

                {boomerangUrl && (
                  <a
                    href={boomerangUrl}
                    download={`purikura-boomerang-${Date.now()}.webm`}
                    className="px-4 py-2 rounded-full bg-purple-100 border-2 border-purple-300 text-purple-800 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Film className="w-4 h-4" /> Download Boomerang Video (.webm)
                  </a>
                )}
              </div>

              <div className="md:col-span-6 flex flex-col items-center text-center gap-4">
                <div className="w-full bg-purple-50 rounded-3xl border-2 border-purple-300 p-5">
                  <div className="flex items-center justify-center gap-2 font-['Fredoka'] text-xl font-bold text-purple-700 mb-2">
                    <QrCode className="w-6 h-6 text-pink-500" /> Scan to Save on Phone
                  </div>

                  {uploadState === 'uploading' && <RefreshCw className="w-8 h-8 text-purple-500 animate-spin mx-auto my-8" />}

                  {(uploadState === 'done' || uploadState === 'local-only') && shareUrl && (
                    <div className="bg-white p-3.5 rounded-3xl border-4 border-pink-300 inline-block">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&color=831843&bgcolor=ffffff&data=${encodeURIComponent(
                          shareUrl
                        )}`}
                        alt="QR Code"
                        className="w-44 h-44 rounded-xl"
                      />
                    </div>
                  )}

                  {uploadState === 'error' && (
                    <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-700 text-xs font-bold">
                      <AlertCircle className="w-6 h-6 mx-auto mb-1 text-rose-500" />
                      {uploadError}
                    </div>
                  )}
                </div>

                {finalDataUrl && (
                  <a
                    href={finalDataUrl}
                    download={`purikura-pop-${Date.now()}.png`}
                    className="w-full py-4 px-6 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white font-['Fredoka'] text-xl font-bold shadow-[0_6px_0_#0f766e] flex items-center justify-center gap-2"
                  >
                    <Download className="w-6 h-6" /> Download Directly
                  </a>
                )}

                <button
                  onClick={resetToStart}
                  className="w-full py-3 px-5 rounded-full bg-white border-2 border-purple-300 text-purple-700 font-['Fredoka'] font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Take Another Photo
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-10 text-center py-3 text-xs font-bold text-purple-700/60">
        Made with 💖 &amp; ✨ • Auto-resets after 60s of inactivity
      </footer>

      {showQrPreviewModal && finalDataUrl && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-md rounded-[2.5rem] overflow-hidden">
            <button
              onClick={() => setShowQrPreviewModal(false)}
              className="absolute top-4 right-4 z-30 px-3.5 py-1.5 rounded-full bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              Close Preview ✕
            </button>
            <CuteDownloadPage imageUrl={finalDataUrl} onOpenBooth={() => setShowQrPreviewModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}