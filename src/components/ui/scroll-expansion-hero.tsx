import {
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ScrollExpandMediaProps {
  mediaType?: "video" | "image";
  mediaSrc: string;
  posterSrc?: string;
  bgImageSrc?: string;
  bgVideoSrc?: string;
  title?: string;
  date?: string;
  scrollToExpand?: string;
  textBlend?: boolean;
  children?: ReactNode;
}

const ScrollExpandMedia = ({
  mediaType = "image",
  mediaSrc,
  posterSrc,
  bgVideoSrc,
  title,
  date,
  scrollToExpand,
  children,
}: ScrollExpandMediaProps) => {
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [showContent, setShowContent] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!containerRef.current) {
            ticking = false;
            return;
          }
          const rect = containerRef.current.getBoundingClientRect();
          const scrolled = -rect.top;
          const expansionDistance = window.innerHeight * (isMobile ? 0.30 : 0.40);
          const progress = Math.min(Math.max(scrolled / expansionDistance, 0), 1);
          setScrollProgress(progress);
          setShowContent(progress >= 0.90);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobile]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Card dimensions — smoothly expand to cover full viewport width and height
  const cardW = isMobile
    ? 280 + scrollProgress * (window.innerWidth - 280)
    : 280 + scrollProgress * (window.innerWidth - 280);
  const cardH = isMobile
    ? 360 + scrollProgress * (window.innerHeight - 360)
    : 360 + scrollProgress * (window.innerHeight - 360);

  // Text slides further apart as card expands
  const textX = isMobile
    ? (scrollProgress * 200)           // on mobile text slides fully off screen
    : (20 + scrollProgress * 135);     // on desktop starts 20vw from center

  const firstWord = title ? title.split(" ")[0] : "";
  const restOfTitle = title ? title.split(" ").slice(1).join(" ") : "";

  // Warm cream palette matched to app design system
  const CREAM   = "#FFFAF3";
  const ACCENT  = "#F62440";
  const MUTED   = "rgba(255,250,243,0.80)";

  return (
    <div ref={containerRef} style={{ position: "relative", minHeight: isMobile ? "130vh" : "140vh" }}>

      {/* ── Sticky viewport ── */}
      <div style={{ position: "sticky", top: 0, height: "100vh", width: "100%", overflow: "hidden" }}>

        {/* Background video / gradient */}
        <motion.div style={{ position: "absolute", inset: 0, zIndex: 0, opacity: Math.max(0, 1 - scrollProgress * 1.3) }}>
          {bgVideoSrc ? (
            <video
              src={bgVideoSrc}
              autoPlay muted loop playsInline
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
            />
          ) : (
            <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#2d1b13,#1a0a08)" }} />
          )}
          {/* Top-to-bottom warm dark veil */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(180deg, rgba(20,8,4,.52) 0%, rgba(10,4,2,.18) 45%, rgba(20,8,4,.60) 100%)",
          }} />
          {/* Vignette edges */}
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at center, transparent 35%, rgba(15,5,2,.55) 100%)",
          }} />
          {/* Warm blush tint at bottom */}
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0, height: "40%",
            background: "linear-gradient(0deg, rgba(246,36,64,.06) 0%, transparent 100%)",
          }} />
        </motion.div>

        {/* Subtle floating particles — text dots, no emoji */}
        <motion.div style={{ position: "absolute", inset: 0, zIndex: 1, opacity: Math.max(0, 1 - scrollProgress * 2.5), pointerEvents: "none" }}>
          {[...Array(8)].map((_, i) => (
            <motion.div key={i}
              style={{
                position: "absolute",
                left: `${10 + (i * 11) % 82}%`,
                top: `${8 + (i * 14) % 78}%`,
                width: i % 2 === 0 ? "4px" : "3px",
                height: i % 2 === 0 ? "4px" : "3px",
                borderRadius: "50%",
                background: i % 3 === 0 ? ACCENT : CREAM,
                opacity: 0.35,
              }}
              animate={{ y: [0, -14, 0], opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
            />
          ))}
        </motion.div>

        {/* ── Main hero layout ── */}
        <div style={{ position: "absolute", inset: 0, zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>

          {/* On mobile: stack vertically. On desktop: horizontal flanking */}
          {isMobile ? (
            // MOBILE — name on top, card below
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "18px", width: "100%", padding: "0 16px" }}>
              {/* Name block */}
              <motion.div style={{ opacity: Math.max(0, 1 - scrollProgress * 2.5), textAlign: "center", pointerEvents: "none", userSelect: "none" }}>
                <span style={{
                  fontFamily: "'Playfair Display','Georgia',serif",
                  fontSize: "clamp(1.8rem, 8vw, 2.6rem)",
                  fontWeight: 700,
                  color: CREAM,
                  letterSpacing: ".02em",
                  lineHeight: 1.15,
                  display: "block",
                  textShadow: `0 2px 20px rgba(246,36,64,.4), 0 1px 3px rgba(0,0,0,.7)`,
                }}>
                  {firstWord}
                  {restOfTitle ? <><br />{restOfTitle}</> : null}
                </span>
                {date && (
                  <span style={{ display: "block", marginTop: "6px", color: MUTED, fontSize: ".75rem", fontWeight: 500, letterSpacing: ".1em", textTransform: "uppercase" }}>
                    {date}
                  </span>
                )}
              </motion.div>

              {/* Card */}
              <div style={{
                width: `${cardW}px`, height: `${cardH}px`,
                maxWidth: "100vw", maxHeight: "100vh",
                borderRadius: `${Math.max(0, 16 - scrollProgress * 20)}px`,
                overflow: "hidden",
                boxShadow: `0 24px 60px rgba(0,0,0,.65), 0 0 0 1px rgba(255,250,243,.06)`,
                flexShrink: 0, position: "relative",
              }}>
                {mediaType === "video"
                  ? <video src={mediaSrc} poster={posterSrc} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
                  : <img src={mediaSrc} alt={title || "photo"} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
                }
              </div>
            </div>
          ) : (
            // DESKTOP — horizontal flanking
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", position: "relative", zIndex: 3, gap: "0" }}>
              {/* Left name */}
              <div style={{ transform: `translateX(-${textX}vw)`, textAlign: "right", pointerEvents: "none", userSelect: "none", flexShrink: 0, minWidth: 0 }}>
                <span style={{
                  fontFamily: "'Playfair Display','Georgia',serif",
                  fontSize: "clamp(2rem, 3.5vw, 4rem)",
                  fontWeight: 700,
                  color: CREAM,
                  textShadow: `0 2px 28px rgba(246,36,64,.35), 0 1px 4px rgba(0,0,0,.75)`,
                  letterSpacing: ".02em",
                  lineHeight: 1,
                  display: "block",
                  whiteSpace: "nowrap",
                }}>
                  {firstWord}
                </span>
              </div>

              {/* Center card */}
              <div style={{
                width: `${cardW}px`, height: `${cardH}px`,
                maxWidth: "100vw", maxHeight: "100vh",
                flexShrink: 0, position: "relative",
                borderRadius: `${Math.max(0, 18 - scrollProgress * 22)}px`,
                overflow: "hidden",
                boxShadow: `0 ${22 + scrollProgress * 28}px ${60 + scrollProgress * 60}px rgba(0,0,0,.65), 0 0 0 1px rgba(255,250,243,.06)`,
              }}>
                {mediaType === "video"
                  ? <video src={mediaSrc} poster={posterSrc} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
                  : <img src={mediaSrc} alt={title || "photo"} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
                }
                {/* Bottom gradient with date */}
                <div style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(180deg,transparent 55%,rgba(15,5,2,.80) 100%)",
                  display: "flex", flexDirection: "column", justifyContent: "flex-end",
                  padding: "20px 22px",
                  opacity: Math.max(0, 1 - scrollProgress * 1.8),
                }}>
                  {date && (
                    <p style={{ color: CREAM, fontSize: ".78rem", fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", textShadow: "0 1px 6px rgba(0,0,0,.9)", margin: 0 }}>
                      {date}
                    </p>
                  )}
                </div>
              </div>

              {/* Right name */}
              <div style={{ transform: `translateX(${textX}vw)`, textAlign: "left", pointerEvents: "none", userSelect: "none", flexShrink: 0, minWidth: 0 }}>
                <span style={{
                  fontFamily: "'Playfair Display','Georgia',serif",
                  fontSize: "clamp(2rem, 3.5vw, 4rem)",
                  fontWeight: 700,
                  color: CREAM,
                  textShadow: `0 2px 28px rgba(246,36,64,.35), 0 1px 4px rgba(0,0,0,.75)`,
                  letterSpacing: ".02em",
                  lineHeight: 1,
                  display: "block",
                  whiteSpace: "nowrap",
                }}>
                  {restOfTitle}
                </span>
              </div>
            </div>
          )}

          {/* Scroll hint */}
          <AnimatePresence>
            {scrollProgress < 0.12 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                style={{
                  position: "absolute",
                  bottom: isMobile ? "24px" : "32px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: "5px",
                  zIndex: 4, pointerEvents: "none",
                }}
              >
                {scrollToExpand && (
                  <p style={{
                    color: MUTED,
                    fontSize: ".72rem",
                    fontWeight: 500,
                    letterSpacing: ".1em",
                    textTransform: "uppercase",
                    textShadow: "0 1px 8px rgba(0,0,0,.6)",
                    margin: 0,
                    textAlign: "center",
                    whiteSpace: "nowrap",
                  }}>
                    {scrollToExpand}
                  </p>
                )}
                <motion.div
                  animate={{ y: [0, 7, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    width: "20px", height: "20px",
                    border: `1.5px solid ${MUTED}`,
                    borderTop: "none",
                    borderRight: "none",
                    transform: "rotate(-45deg) translateY(-3px)",
                    borderRadius: "1px",
                    opacity: 0.7,
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Content revealed after scroll ── */}
      <motion.section
        style={{
          position: "relative", zIndex: 20,
          background: "var(--bg-primary)",
          padding: isMobile ? "28px 16px" : "40px 32px",
          opacity: showContent ? 1 : 0,
          pointerEvents: showContent ? "auto" : "none",
          transform: `translateY(${(1 - scrollProgress) * 40}px)`,
          transition: "opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {children}
      </motion.section>
    </div>
  );
};

export default ScrollExpandMedia;