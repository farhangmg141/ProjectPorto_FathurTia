import { useRef } from 'react';
import type { ReactNode } from 'react';
import heroVideo from '../../assets/vidio.mp4';

interface SimpleHeroProps {
  title: string;
  subtitle?: string;
  badge?: string;
  children?: ReactNode;
}

export default function SimpleHero({ title, subtitle, badge, children }: SimpleHeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const words = title.split(' ');
  const firstWord = words[0];
  const rest = words.slice(1).join(' ');

  return (
    <section
      className="relative w-full overflow-hidden flex items-center justify-center"
      style={{ minHeight: '100svh', paddingTop: '96px', paddingBottom: '60px' }}
    >
      {/* Background Video */}
      <video
        ref={videoRef}
        src={heroVideo}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover object-center"
        style={{ zIndex: 0 }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.50)', zIndex: 1 }} />

      {/* Content — fully centered */}
      <div
        className="relative w-full flex flex-col items-center text-center px-4"
        style={{ zIndex: 2, maxWidth: '860px', margin: '0 auto' }}
      >
        {/* Badge */}
        {badge && (
          <div
            className="inline-block bg-[#FFE600] text-black font-extrabold uppercase tracking-widest border-[3px] border-black shadow-[4px_4px_0px_#000] rounded-xl"
            style={{ fontSize: '11px', padding: '8px 20px', marginBottom: '24px' }}
          >
            {badge}
          </div>
        )}

        {/* Headline */}
        <h1
          className="font-black text-white text-center w-full"
          style={{
            fontSize: 'clamp(2.4rem, 8vw, 5rem)',
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            textShadow: '4px 4px 0px #000, -2px -2px 0px #000',
            marginBottom: '20px',
          }}
        >
          <span style={{ color: '#FFE600' }}>{firstWord}</span>
          {rest && <span style={{ color: '#ffffff' }}> {rest}</span>}
        </h1>

        {/* Subtitle pill */}
        {subtitle && (
          <div
            className="inline-block bg-white text-black font-bold border-[3px] border-black shadow-[4px_4px_0px_#000] rounded-xl text-center"
            style={{ fontSize: 'clamp(11px, 2.5vw, 14px)', padding: '10px 24px', marginBottom: '24px', maxWidth: '420px' }}
          >
            {subtitle}
          </div>
        )}

        {/* Anniversary counter or other children */}
        {children && (
          <div className="flex justify-center" style={{ marginBottom: '28px' }}>
            {children}
          </div>
        )}

        {/* Scroll CTA */}
        <a
          href="#albums"
          className="inline-flex items-center gap-2 bg-[#67E8F9] text-black font-extrabold uppercase tracking-widest border-[3px] border-black shadow-[4px_4px_0px_#000] rounded-xl hover:translate-y-0.5 hover:shadow-[2px_2px_0px_#000] transition-all"
          style={{ fontSize: '12px', padding: '12px 28px' }}
        >
          LIHAT GALERI FOTO
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 16l-6-6h12z"/>
          </svg>
        </a>
      </div>
    </section>
  );
}
