import { useState, useEffect } from 'react';
import StrokeText from '../ui/StrokeText';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [animDone, setAnimDone] = useState(false);

  useEffect(() => {
    // Show "enter" button after a short delay
    const timer = setTimeout(() => {
      setAnimDone(true);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleEnter = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onComplete();
    }, 450);
  };

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#FFFDF0] px-6 transition-all duration-450 ${
        isFadingOut ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      {/* Decorative background shapes (visible and floating on all screen sizes) */}
      <div className="absolute top-4 left-4 w-12 h-12 sm:top-10 sm:left-10 sm:w-20 sm:h-20 bg-[#FFE600] border-[3px] sm:border-4 border-black rounded-2xl sm:rounded-3xl shadow-[3px_3px_0px_#000] sm:shadow-[6px_6px_0px_#000] float-shape-1" />
      <div className="absolute bottom-6 right-6 w-14 h-14 sm:bottom-12 sm:right-12 sm:w-24 sm:h-24 bg-[#FF5C8A] border-[3px] sm:border-4 border-black rounded-full shadow-[3px_3px_0px_#000] sm:shadow-[6px_6px_0px_#000] float-shape-2" />
      <div className="absolute top-1/4 right-6 w-10 h-10 sm:right-16 sm:w-14 sm:h-14 bg-[#67E8F9] border-[3px] sm:border-4 border-black rounded-xl sm:rounded-2xl shadow-[3px_3px_0px_#000] sm:shadow-[5px_5px_0px_#000] float-shape-3" />
      <div className="absolute bottom-1/3 left-6 w-9 h-9 sm:left-16 sm:w-12 sm:h-12 bg-[#86EFAC] border-[3px] sm:border-4 border-black rounded-xl sm:rounded-2xl shadow-[2px_2px_0px_#000] sm:shadow-[4px_4px_0px_#000] float-shape-4" />

      {/* Main card */}
      <div className="relative z-10 w-full max-w-xl mx-auto rounded-3xl bg-white border-4 border-black shadow-[10px_10px_0px_#000] text-center"
        style={{ padding: '48px 40px 40px' }}>

        {/* Top badge */}
        <div className="inline-block bg-[#FFE600] text-black font-black text-xs uppercase tracking-widest px-4 py-2 rounded-xl border-2 border-black shadow-[3px_3px_0px_#000] -rotate-1" style={{ marginBottom: '28px' }}>
          GALERI FOTO KAMI
        </div>

        {/* Animated stroke text */}
        <div className="w-full" style={{ marginBottom: '8px' }}>
          <StrokeText
            text="Selamat Datang"
            strokeColor="#000000"
            fillColor="#FF2E63"
            strokeWidth={2.5}
            drawDuration={1.2}
            fillDelay={0.2}
            stagger={0.04}
            ease="power2.out"
            trigger="mount"
            fillMode="wipe"
            fontSize={52}
            fontWeight={900}
            letterSpacing={-1}
            className="mb-1"
          />
          <StrokeText
            text="di Galeri Kami"
            strokeColor="#000000"
            fillColor="#000000"
            strokeWidth={2.5}
            drawDuration={1.2}
            fillDelay={0.3}
            stagger={0.04}
            ease="power2.out"
            trigger="mount"
            fillMode="wipe"
            fontSize={46}
            fontWeight={900}
            letterSpacing={-1}
          />
        </div>

        {/* Subtitle */}
        <p className="text-[#525252] font-semibold text-sm" style={{ marginTop: '16px', marginBottom: '32px' }}>
          Fathur Rahman & Tia Rahma
        </p>

        {/* Enter button — user MUST click this, which enables audio autoplay */}
        <button
          onClick={handleEnter}
          style={{
            display: 'block',
            width: '100%',
            padding: '14px 24px',
            backgroundColor: '#FF5C8A',
            borderRadius: '16px',
            border: '3px solid #000000',
            boxShadow: '5px 5px 0px #000000',
            color: '#ffffff',
            fontWeight: 900,
            fontSize: '16px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            fontFamily: "'Poppins', sans-serif",
            cursor: 'pointer',
            opacity: animDone ? 1 : 0,
            transform: animDone ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 0.4s ease, transform 0.4s ease, box-shadow 0.1s, background-color 0.2s',
          }}
        >
          Masuk ke Galeri
        </button>

        <p className="text-[#999] text-xs font-medium" style={{ marginTop: '14px' }}>
          Musik akan diputar setelah masuk
        </p>
      </div>
    </div>
  );
}
