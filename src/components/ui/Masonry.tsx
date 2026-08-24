import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';

// ── helpers ─────────────────────────────────────────────────────────
const useMedia = (queries: string[], values: number[], defaultValue: number) => {
  const get = () => {
    if (typeof window === 'undefined') return defaultValue;
    const idx = queries.findIndex(q => matchMedia(q).matches);
    return values[idx] ?? defaultValue;
  };
  const [value, setValue] = useState(get);
  useEffect(() => {
    const handler = () => setValue(get);
    queries.forEach(q => matchMedia(q).addEventListener('change', handler));
    return () => queries.forEach(q => matchMedia(q).removeEventListener('change', handler));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return value;
};

const useMeasure = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
};

// ── types ────────────────────────────────────────────────────────────
export interface MasonryItem {
  id: string;
  img: string;
  url?: string;
  height: number;
  caption?: string;
}

interface GridItem extends MasonryItem {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface MasonryProps {
  items: MasonryItem[];
  ease?: string;
  duration?: number;
  stagger?: number;
  animateFrom?: 'top' | 'bottom' | 'left' | 'right' | 'center' | 'random';
  scaleOnHover?: boolean;
  hoverScale?: number;
  blurToFocus?: boolean;
  colorShiftOnHover?: boolean;
  isAdmin?: boolean;
  onDelete?: (id: string) => void;
}

// ── component ────────────────────────────────────────────────────────
const Masonry = ({
  items,
  ease = 'power3.out',
  duration = 0.5,
  stagger = 0.025,
  animateFrom = 'bottom',
  scaleOnHover = true,
  hoverScale = 0.97,
  blurToFocus = false,
  isAdmin = false,
  onDelete,
}: MasonryProps) => {
  // Responsive columns
  const columns = useMedia(
    ['(min-width:1280px)', '(min-width:900px)', '(min-width:600px)', '(min-width:400px)'],
    [4, 3, 2, 2],
    1
  );
  const [containerRef, { width }] = useMeasure();
  const hasMounted = useRef(false);
  const GAP = 20; // Slightly larger gap for polaroid cards

  // Grid layout
  const { grid, totalHeight } = useMemo(() => {
    if (!width) return { grid: [] as GridItem[], totalHeight: 0 };
    const colHeights = new Array<number>(columns).fill(0);
    const colW = (width - GAP * (columns - 1)) / columns;

    // Base height for polaroid card
    const baseH = colW * 1.35;

    const gridItems: GridItem[] = items.map(child => {
      const col = colHeights.indexOf(Math.min(...colHeights));
      const x = col * (colW + GAP);
      // Small variation per item, ensuring enough height for polaroid padding & text
      const variationFactor = (child.height % 150) / 150;
      const h = baseH * (0.9 + variationFactor * 0.35) + 60; // extra space for text area
      const y = colHeights[col];
      colHeights[col] += h + GAP;
      return { ...child, x, y, w: colW, h };
    });

    return { grid: gridItems, totalHeight: Math.max(...colHeights, 0) };
  }, [columns, items, width]);

  // Entry-point animate positions
  const getStart = (item: GridItem): { x: number; y: number } => {
    const rect = containerRef.current?.getBoundingClientRect();
    let dir: string = animateFrom;
    if (dir === 'random') {
      const dirs = ['top', 'bottom', 'left', 'right'];
      dir = dirs[Math.floor(Math.random() * dirs.length)];
    }
    switch (dir) {
      case 'top':    return { x: item.x, y: -200 };
      case 'left':   return { x: -200, y: item.y };
      case 'right':  return { x: window.innerWidth + 200, y: item.y };
      case 'center': return {
        x: (rect ? rect.width  / 2 : 0) - item.w / 2,
        y: (rect ? rect.height / 2 : 0) - item.h / 2,
      };
      default: return { x: item.x, y: item.y + 80 };
    }
  };

  useLayoutEffect(() => {
    if (!grid.length) return;
    grid.forEach((item, idx) => {
      const sel  = `[data-key="${item.id}"]`;
      const dest = { x: item.x, y: item.y, width: item.w, height: item.h };
      if (!hasMounted.current) {
        const start = getStart(item);
        gsap.fromTo(
          sel,
          {
            opacity: 0, x: start.x, y: start.y, width: item.w, height: item.h,
            ...(blurToFocus ? { filter: 'blur(8px)' } : {}),
          },
          {
            opacity: 1, ...dest,
            ...(blurToFocus ? { filter: 'blur(0px)' } : {}),
            duration: 0.7, ease: 'power3.out',
            delay: Math.min(idx * stagger, 1.8),
          }
        );
      } else {
        gsap.to(sel, { ...dest, duration, ease, overwrite: 'auto' });
      }
    });
    hasMounted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grid]);

  const handleEnter = (id: string) => {
    if (scaleOnHover) gsap.to(`[data-key="${id}"]`, { scale: hoverScale, duration: 0.2, ease: 'power2.out' });
  };
  const handleLeave = (id: string) => {
    if (scaleOnHover) gsap.to(`[data-key="${id}"]`, { scale: 1, duration: 0.2, ease: 'power2.out' });
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: totalHeight }}>
      {grid.map(item => (
        <div
          key={item.id}
          data-key={item.id}
          style={{
            position: 'absolute',
            willChange: 'transform,width,height,opacity',
            opacity: 0,
            borderRadius: '20px',
            border: '3px solid #000',
            boxShadow: '6px 6px 0px #000',
            padding: '12px 12px 56px', // Polaroid framing
            background: '#ffffff',     // Polaroid white background
            cursor: 'pointer',
            overflow: 'hidden',
          }}
          onMouseEnter={() => handleEnter(item.id)}
          onMouseLeave={() => handleLeave(item.id)}
        >
          {/* Delete Button (Only for Admin) */}
          {isAdmin && onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm('Hapus foto ini dari galeri?')) {
                  onDelete(item.id);
                }
              }}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: '#EF4444',
                color: '#ffffff',
                border: '2.5px solid #000',
                boxShadow: '2px 2px 0px #000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '13px',
                cursor: 'pointer',
                zIndex: 10,
                transition: 'all 0.1s',
              }}
              title="Hapus Foto"
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              ✕
            </button>
          )}

          {/* Image Container with neobrutalist border */}
          <div style={{
            width: '100%',
            height: '100%',
            borderRadius: '12px',
            border: '2.5px solid #000',
            overflow: 'hidden',
            background: '#f5f5f5',
          }}>
            <img
              src={item.img}
              alt={item.caption ?? ''}
              loading="lazy"
              decoding="async"
              draggable={false}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top',
                display: 'block',
                userSelect: 'none',
              }}
            />
          </div>

          {/* Caption Area (Polaroid text style) */}
          <div style={{
            position: 'absolute',
            bottom: '0',
            left: '0',
            right: '0',
            height: '56px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 16px',
          }}>
            <span style={{
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 800,
              fontSize: 'clamp(11px, 2.5vw, 13.5px)',
              color: '#000',
              textAlign: 'center',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              width: '100%',
              letterSpacing: '-0.01em',
            }}>
              {item.caption || 'Momen Indah'}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Masonry;
