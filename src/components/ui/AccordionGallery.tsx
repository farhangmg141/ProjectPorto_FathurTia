import { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';

interface AccordionItem {
  image: string;
  label?: string;
  link?: string;
  alt?: string;
}

interface AccordionGalleryProps {
  items: AccordionItem[];
  defaultIndex?: number;
  accentColor?: string;
  overlayColor?: string;
  textColor?: string;
  height?: number;
  gap?: number;
  radius?: number;
  expandRatio?: number;
  orientation?: 'horizontal' | 'vertical';
  duration?: number;
  ease?: string;
  parallax?: number;
  tilt?: number;
  stagger?: number;
  trigger?: 'hover' | 'click';
  showLabels?: boolean;
  grayscale?: boolean;
  className?: string;
}

export default function AccordionGallery({
  items,
  defaultIndex = 2,
  accentColor = '#ffffff',
  overlayColor = '#000000',
  textColor = '#ffffff',
  height = 460,
  gap = 12,
  radius = 24,
  expandRatio = 0.5,
  orientation = 'horizontal',
  duration = 0.6,
  ease = 'power3.out',
  parallax = 0.5,
  tilt = 0,
  stagger = 0.06,
  trigger = 'hover',
  showLabels = true,
  grayscale = false,
  className = '',
}: AccordionGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const textRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 640px)');
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isVertical = orientation === 'vertical' || isMobile;
  const count = items.length;
  const [active, setActive] = useState(Math.min(Math.max(defaultIndex, 0), count - 1));

  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  // Softer dark gradient overlay so photos are brighter and clearly visible
  const overlayBg = `linear-gradient(180deg, rgba(0,0,0,0) 40%, ${overlayColor}90 100%)`;

  const applyLayout = useCallback(
    (animate: boolean) => {
      const panels = panelRefs.current;
      if (!panels.length) return;

      const r = Math.min(Math.max(expandRatio, 0.2), 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;

      tlRef.current?.kill();
      const dur = animate && !prefersReduced ? duration : 0;
      const tl = gsap.timeline();

      panels.forEach((panel, i) => {
        if (!panel) return;
        const isActive = i === active;
        const media = mediaRefs.current[i];
        const bar = barRefs.current[i];
        const text = textRefs.current[i];

        const rot = isActive ? 0 : i < active ? tilt : -tilt;
        const rotProp = isVertical ? { rotateX: -rot } : { rotateY: rot };

        tl.to(panel, { flexGrow: isActive ? grow : 1, ...rotProp, duration: dur, ease }, 0);

        if (media) {
          const drift = Math.max(-1.5, Math.min(1.5, active - i));
          const shift = drift * parallax * 25; // Simple robust relative shift
          const gray = grayscale ? (isActive ? 0 : 1) : 0;
          tl.to(
            media,
            {
              x: isVertical ? 0 : shift,
              y: isVertical ? shift : 0,
              '--ag-gray': gray,
              duration: dur,
              ease,
            },
            0
          );
        }

        if (showLabels && bar && text) {
          if (isActive) {
            tl.to([bar, text], { opacity: 1, x: 0, duration: dur, ease, stagger: prefersReduced ? 0 : stagger }, 0);
          } else {
            tl.to([bar, text], { opacity: 0, x: -14, duration: dur * 0.6, ease }, 0);
          }
        }
      });

      tlRef.current = tl;
    },
    [active, count, expandRatio, duration, ease, isVertical, tilt, parallax, grayscale, showLabels, stagger, prefersReduced]
  );

  useEffect(() => {
    applyLayout(true);
  }, [applyLayout, active]);

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  const handleEnter = (i: number) => { if (trigger === 'hover') setActive(i); };
  const handleClick = (i: number, e: React.MouseEvent) => { if (i !== active) { e.preventDefault(); setActive(i); } };
  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setActive((i + 1) % count); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setActive((i - 1 + count) % count); }
  };

  return (
    <div
      ref={rootRef}
      className={`flex ${isVertical ? 'flex-col' : 'flex-row'} w-full max-w-full [perspective:1400px] ${className}`}
      style={{ gap: `${gap}px`, height: isVertical ? `${Math.round(height * 1.5)}px` : `${height}px` }}
      role="list"
      aria-label="Galeri foto kenangan"
    >
      {items.map((item, i) => (
        <div
          key={i}
          ref={el => { panelRefs.current[i] = el; }}
          className="group relative min-w-0 min-h-0 flex-[1_1_0] cursor-pointer overflow-hidden outline-none [transform-style:preserve-3d] [transform-origin:center] transition-all duration-200"
          style={{
            borderRadius: `${radius}px`,
            border: '3px solid #000',
            boxShadow: '4px 4px 0px #000',
            background: '#111',
            willChange: 'flex-grow, transform',
          }}
          onClick={e => handleClick(i, e)}
          onMouseEnter={() => handleEnter(i)}
          onFocus={() => setActive(i)}
          onKeyDown={e => handleKeyDown(i, e)}
          role="listitem"
          tabIndex={0}
          aria-current={i === active ? 'true' : undefined}
          aria-label={item.label}
        >
          {/* Image layer */}
          <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: 'inherit' }}>
            <div
              ref={el => { mediaRefs.current[i] = el; }}
              className="absolute"
              style={{
                width: '116%',
                height: '116%',
                left: '-8%',
                top: '-8%',
                willChange: 'transform',
              }}
            >
              <img
                src={item.image}
                alt={item.label ?? ''}
                draggable={false}
                loading="lazy"
                decoding="async"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  display: 'block',
                  userSelect: 'none',
                }}
              />
            </div>
            {/* Gradient overlay */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: overlayBg }}
              aria-hidden="true"
            />
          </div>

          {/* Caption */}
          {showLabels && (
            <div
              className="pointer-events-none absolute bottom-6 left-6 right-6 z-[2] flex items-center gap-3"
              aria-hidden="true"
            >
              <span
                ref={el => { barRefs.current[i] = el; }}
                className="h-[24px] w-[4px] flex-none rounded-[2px] opacity-0"
                style={{ background: accentColor, border: '1px solid #000' }}
              />
              <span
                ref={el => { textRefs.current[i] = el; }}
                className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-black uppercase tracking-wider opacity-0"
                style={{
                  color: textColor,
                  background: '#000',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  border: '1.5px solid #fff',
                }}
              >
                {item.label}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
