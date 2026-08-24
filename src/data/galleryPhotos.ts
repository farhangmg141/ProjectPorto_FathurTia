// =====================================================
//  Gallery Photos — Centralized Catalog
//  Foto baru (1 - 29)
// =====================================================

// --- Accordion 5 Foto Utama (Featured) ---
import acc1 from '../assets/1.jpeg';
import acc2 from '../assets/2.jpeg';
import acc3 from '../assets/3.jpeg';
import acc4 from '../assets/4.jpeg';
import acc5 from '../assets/5.jpeg';

// --- Masonry: Semua Momen (23 Foto Unik) ---
import m6  from '../assets/6.jpeg';
import m7  from '../assets/7.jpeg';
import m8  from '../assets/8.jpeg';
import m9  from '../assets/9.jpeg';
import m10 from '../assets/10.jpeg';
import m11 from '../assets/11.jpeg';
import m12 from '../assets/12.jpeg';
import m13 from '../assets/13.jpeg';
import m14 from '../assets/14.jpeg';
import m16 from '../assets/16.jpeg';
import m17 from '../assets/17.jpeg';
import m18 from '../assets/18.jpeg';
import m19 from '../assets/19.jpeg';
import m20 from '../assets/20.jpeg';
import m21 from '../assets/21.jpeg';
import m22 from '../assets/22.jpeg';
import m23 from '../assets/23.jpeg';
import m24 from '../assets/24.jpeg';
import m25 from '../assets/25.jpg';
import m26 from '../assets/26.JPG';
import m27 from '../assets/27.jpg';
import m28 from '../assets/28.jpg';
import m29 from '../assets/29.JPEG';

// ── Types ──────────────────────────────────────────
export interface AccordionPhoto {
  image: string;
  label: string;
}

export interface MasonryPhoto {
  id: string;
  img: string;
  height: number;
}

// ── Accordion (5 Foto Pilihan) ─────────────────────
export const accordionPhotos: AccordionPhoto[] = [
  { image: acc1, label: 'Petualangan' },
  { image: acc2, label: 'Bersama'     },
  { image: acc3, label: 'Kenangan'    },
  { image: acc4, label: 'Momen'       },
  { image: acc5, label: 'Cinta'       },
];

// ── Masonry: Semua Foto ────────────────────────────
const HEIGHTS = [
  520, 380, 620, 440, 560, 350, 480, 640, 400, 500, 460, 580,
  500, 420, 600, 460, 390, 530, 470, 550, 410, 590, 450
];

const rawPhotos = [
  m6, m7, m8, m9, m10, m11, m12, m13, m14, m16,
  m17, m18, m19, m20, m21, m22, m23, m24, m25, m26,
  m27, m28, m29,
];

export const masonryPhotos: MasonryPhoto[] = rawPhotos.map((img, i) => ({
  id: String(i + 1),
  img,
  height: HEIGHTS[i % HEIGHTS.length],
}));
