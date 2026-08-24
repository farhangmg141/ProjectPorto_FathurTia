import { useState, useRef, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './utils/supabase';
import { useAlbums } from './hooks/useAlbums';
import { TopNavbar } from './components/navigation/TopNavbar';
import { HomePage } from './pages/HomePage';
import { AlbumPage } from './pages/AlbumPage';
import { FallingPetals } from './components/romantic-effects/FallingPetals';
import { SplashScreen } from './components/splash/SplashScreen';
import { AdminLogin } from './components/admin/AdminLogin';
import { PhotoUploader } from './components/admin/PhotoUploader';

const YT_VIDEO_ID = 'nmjdaBaZe8Y';

export default function App() {
  const {
    state,
    deleteAlbum,
    deletePhoto,
    toggleFavorite,
    deleteTimelineEvent,
    getAlbumPhotos,
    getCoverPhoto,
  } = useAlbums();

  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('home');
  const [showPetals, setShowPetals] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Admin / Auth state
  const [session, setSession] = useState<Session | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [uploadKey, setUploadKey] = useState(0); // force HomePage re-fetch after upload

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Supabase auth session listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    setMusicPlaying(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  const toggleMusic = () => {
    if (!musicPlaying) {
      setMusicPlaying(true);
    } else {
      iframeRef.current?.contentWindow?.postMessage(
        '{"event":"command","func":"pauseVideo","args":""}', '*'
      );
      setMusicPlaying(false);
    }
  };

  const activeAlbum =
    activeAlbumId === 'favorites'
      ? 'favorites'
      : state.albums.find((a) => a.id === activeAlbumId) || null;

  const activePhotos =
    activeAlbumId === 'favorites'
      ? state.photos.filter((p) => p.favorite)
      : activeAlbumId
      ? getAlbumPhotos(activeAlbumId)
      : [];

  const handleNavbarNavigate = (section: string) => {
    setActiveSection(section);
    setActiveAlbumId(null);
    setTimeout(() => {
      const el = document.getElementById(section);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}

      {/* Admin modals */}
      {showLoginModal && (
        <AdminLogin
          onClose={() => setShowLoginModal(false)}
          onLogin={async () => {
            const { data: { session: currentSession } } = await supabase.auth.getSession();
            setSession(currentSession);
          }}
        />
      )}
      {showUploader && session && (
        <PhotoUploader
          onClose={() => setShowUploader(false)}
          onUploaded={() => setUploadKey(k => k + 1)}
        />
      )}

      {/* YouTube audio */}
      {musicPlaying && (
        <iframe
          ref={iframeRef}
          title="bg-music"
          src={`https://www.youtube.com/embed/${YT_VIDEO_ID}?autoplay=1&loop=1&playlist=${YT_VIDEO_ID}&enablejsapi=1&controls=0&mute=0`}
          allow="autoplay; encrypted-media"
          style={{
            position: 'fixed', top: 0, left: 0,
            width: '1px', height: '1px', opacity: 0,
            pointerEvents: 'none', border: 'none', zIndex: -1,
          }}
        />
      )}

      {showPetals && <FallingPetals />}

      <TopNavbar
        coupleNames={state.coupleNames}
        activeSection={activeSection}
        setActiveSection={handleNavbarNavigate}
      />

      <main style={{ flex: '1 0 auto' }}>
        {activeAlbum ? (
          <AlbumPage
            album={activeAlbum}
            photos={activePhotos}
            onBack={() => setActiveAlbumId(null)}
            onToggleFavorite={toggleFavorite}
            onDeletePhoto={deletePhoto}
          />
        ) : (
          <HomePage
            albums={state.albums}
            photos={state.photos}
            coupleNames={state.coupleNames}
            anniversaryDate={state.anniversaryDate}
            timelineEvents={state.timelineEvents || []}
            getCoverPhoto={getCoverPhoto}
            onSelectAlbum={setActiveAlbumId}
            onDeleteAlbum={deleteAlbum}
            onDeleteTimelineEvent={deleteTimelineEvent}
            supabaseRefreshKey={uploadKey}
            isAdmin={!!session}
          />
        )}
      </main>

      {/* Floating Controls */}
      <div style={{
        position: 'fixed', bottom: '24px', right: '24px',
        display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 100,
      }}>
        {/* Music toggle */}
        <button
          className="float-btn"
          onClick={toggleMusic}
          title={musicPlaying ? 'Matikan Musik' : 'Putar Musik'}
          style={{ background: musicPlaying ? '#FF5C8A' : '#FFE600', color: musicPlaying ? '#fff' : '#000' }}
        >
          {musicPlaying ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
          )}
        </button>

        {/* Petals toggle */}
        <button
          className="float-btn"
          onClick={() => setShowPetals(!showPetals)}
          title={showPetals ? 'Matikan Efek' : 'Nyalakan Efek'}
          style={{ background: showPetals ? '#C4B5FD' : '#fff', color: '#000' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C9.5 2 7 4 7 7c0 2.4 1.5 4.5 3 5.5C8.5 13.5 7 15.6 7 18c0 3 2.5 5 5 5s5-2 5-5c0-2.4-1.5-4.5-3-5.5 1.5-1 3-3.1 3-5.5 0-3-2.5-5-5-5z"/>
          </svg>
        </button>

        {/* Admin: Upload button (only when logged in) */}
        {session && (
          <button
            className="float-btn"
            onClick={() => setShowUploader(true)}
            title="Upload Foto Baru"
            style={{ background: '#86EFAC', color: '#000' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12l7-7 7 7"/>
            </svg>
          </button>
        )}

        {/* Admin: Lock / logout button */}
        <button
          className="float-btn"
          onClick={() => session ? handleLogout() : setShowLoginModal(true)}
          title={session ? 'Logout Admin' : 'Login Admin'}
          style={{ background: session ? '#F87171' : '#fff', color: '#000' }}
        >
          {session ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
          )}
        </button>
      </div>

      {/* Footer */}
      <footer className="bg-[#FFE600] border-t-4 border-black py-8 px-4 text-center">
        <div className="font-black text-black text-sm md:text-base uppercase tracking-widest">
          Dibuat dengan Cinta untuk {state.coupleNames}
        </div>
        <div className="mt-2 text-xs font-bold text-black/60">
          Momen-momen indah tersimpan di galeri pribadi kamu
        </div>
      </footer>
    </div>
  );
}
