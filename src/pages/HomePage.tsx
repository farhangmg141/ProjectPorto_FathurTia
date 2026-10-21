import { lazy, Suspense, useMemo, useState, useEffect } from 'react';
import { formatDate } from '../utils/helpers';
import { supabase } from '../utils/supabase';
import type { Album, Photo, TimelineEvent } from '../types';
import type { MasonryItem } from '../components/ui/Masonry';
import SimpleHero from '../components/ui/SimpleHero';
import { LoveLetter } from '../components/romantic-effects/LoveLetter';
import { CoupleBucketList } from '../components/romantic-effects/CoupleBucketList';
import { accordionPhotos, masonryPhotos } from '../data/galleryPhotos';

const LoveTimeline = lazy(() =>
  import('../components/timeline/LoveTimeline').then(m => ({ default: m.LoveTimeline }))
);
const AccordionGallery = lazy(() => import('../components/ui/AccordionGallery'));
const Masonry = lazy(() => import('../components/ui/Masonry'));

// ── pagination config
const ITEMS_PER_PAGE = 9;

interface HomePageProps {
  albums: Album[];
  photos: Photo[];
  coupleNames: string;
  anniversaryDate: string;
  timelineEvents: TimelineEvent[];
  getCoverPhoto: (album: Album) => Photo | undefined;
  onSelectAlbum: (id: string) => void;
  onDeleteAlbum: (id: string) => void;
  onCreateAlbum?: () => void;
  onCreateTimelineEvent?: (data: Omit<TimelineEvent, 'id'>) => void;
  onDeleteTimelineEvent?: (id: string) => void;
  supabaseRefreshKey?: number;
  isAdmin?: boolean;
}

export function HomePage({
  coupleNames,
  anniversaryDate,
  timelineEvents,
  onDeleteTimelineEvent,
  supabaseRefreshKey = 0,
  isAdmin = false,
}: HomePageProps) {

  // ── anniversary counter
  const annStats = useMemo(() => {
    if (!anniversaryDate) return { label: 'Petualangan dimulai', days: 0, dateText: '' };
    const ann = new Date(anniversaryDate);
    const today = new Date();
    ann.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today.getTime() - ann.getTime()) / 86400000);
    if (diffDays > 0) return { label: 'Hari Bersama', days: diffDays, dateText: `Dimulai sejak ${formatDate(anniversaryDate)}` };
    if (diffDays === 0) return { label: 'Hari Jadi Hari Ini!', days: 0, dateText: 'Selamat menempuh lembaran baru!' };
    return { label: 'Menuju Hari Istimewa', days: Math.abs(diffDays), dateText: `Direncanakan ${formatDate(anniversaryDate)}` };
  }, [anniversaryDate]);

  // ── Supabase photos
  const [supabaseItems, setSupabaseItems] = useState<MasonryItem[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchPhotos() {
      setFetching(true);
      try {
        const { data, error } = await supabase
          .from('gallery_photos')
          .select('id, url, caption')
          .order('uploaded_at', { ascending: false });

        if (!error && data && data.length > 0 && isMounted) {
          const items: MasonryItem[] = data.map((row, i) => ({
            id: `sb-${row.id}`,
            img: row.url,
            caption: row.caption,
            height: 400 + (i % 5) * 80, // visual variation
          }));
          setSupabaseItems(items);
        }
      } catch (err) {
        console.warn('Supabase fetch failed, displaying catalog gallery photos:', err);
      } finally {
        if (isMounted) setFetching(false);
      }
    }
    fetchPhotos();
    return () => { isMounted = false; };
  }, [supabaseRefreshKey]);

  // ── delete handler
  const handleDeletePhoto = async (id: string) => {
    if (id.startsWith('sb-')) {
      const cleanId = id.replace('sb-', '');
      try {
        const { error } = await supabase.from('gallery_photos').delete().eq('id', cleanId);
        if (error) {
          alert(`Gagal menghapus foto: ${error.message}`);
        } else {
          setSupabaseItems(prev => prev.filter(item => item.id !== id));
        }
      } catch (err: any) {
        alert(`Gagal menghapus foto: ${err.message || err}`);
      }
    } else {
      alert('Foto bawaan galeri tidak dapat dihapus dari database.');
    }
  };

  // ── combine live Supabase uploads with catalog photos
  const allItems: MasonryItem[] = useMemo(() => {
    if (supabaseItems.length > 0) {
      return [...supabaseItems, ...masonryPhotos];
    }
    return masonryPhotos;
  }, [supabaseItems]);

  // ── pagination
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(allItems.length / ITEMS_PER_PAGE);
  const pagedItems = allItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset to page 1 when new photos uploaded
  useEffect(() => { setCurrentPage(1); }, [supabaseRefreshKey]);

  return (
    <div id="home" style={{ background: '#FFFDF0', width: '100%', overflowX: 'hidden' }}>

      {/* ── Hero */}
      <SimpleHero
        title={coupleNames}
        subtitle={annStats.dateText || 'Setiap momen bersamamu adalah kenangan terindah'}
        badge="Galeri Kami"
      >
        {annStats.days > 0 && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '12px',
            background: '#FFE600', color: '#000',
            border: '3px solid #000', boxShadow: '5px 5px 0px #000',
            borderRadius: '16px', padding: '12px 24px', fontWeight: 900,
          }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{annStats.label}:</span>
            <span style={{
              background: '#FF5C8A', color: '#fff',
              padding: '4px 14px', borderRadius: '10px',
              border: '2px solid #000', fontSize: '20px', fontWeight: 900,
            }}>
              {annStats.days}
            </span>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>HARI</span>
          </div>
        )}
      </SimpleHero>

      {/* ── Gallery Section */}
      <section
        id="albums"
        style={{
          width: '100%', maxWidth: '1200px',
          margin: '0 auto', padding: '100px 24px 80px',
        }}
      >
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '60px' }}>
          <span className="section-badge" style={{ background: '#FF5C8A', color: '#fff' }}>
            FOTO PILIHAN KAMI
          </span>
          <h2 className="section-title">Galeri Kenangan Kami</h2>
          <p className="section-subtitle">Momen-momen indah yang terabadikan bersama</p>
        </div>

        {/* AccordionGallery */}
        <Suspense fallback={
          <div style={{ height: '460px', borderRadius: '24px', background: '#fff', border: '4px solid #000', boxShadow: '8px 8px 0px #000' }} />
        }>
          <div style={{
            width: '100%', borderRadius: '24px',
            border: '4px solid #000', boxShadow: '10px 10px 0px #000',
            overflow: 'hidden', background: '#000', marginBottom: '100px',
          }}>
            <AccordionGallery
              items={accordionPhotos}
              height={460}
              expandRatio={0.5}
              tilt={0}
              parallax={0.4}
              trigger="hover"
              grayscale={false}
              overlayColor="#000000"
              accentColor="#FF5C8A"
            />
          </div>
        </Suspense>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
          <div style={{ flex: 1, height: '3px', background: '#000', borderRadius: '2px' }} />
          <div style={{
            background: '#FFE600', color: '#000', fontWeight: 900,
            fontSize: 'clamp(13px, 2.5vw, 18px)', textTransform: 'uppercase',
            letterSpacing: '0.08em', padding: '12px 28px', borderRadius: '16px',
            border: '3px solid #000', boxShadow: '4px 4px 0px #000', whiteSpace: 'nowrap',
          }}>
            SEMUA MOMEN KAMI
          </div>
          <div style={{ flex: 1, height: '3px', background: '#000', borderRadius: '2px' }} />
        </div>

        {/* Photo count & page info */}
        <div style={{
          display: 'flex', justifyContent: 'center', marginBottom: '28px',
        }}>
          <span style={{
            background: '#67E8F9', color: '#000',
            border: '2px solid #000', borderRadius: '10px',
            padding: '6px 18px', fontWeight: 700, fontSize: '13px',
            boxShadow: '3px 3px 0px #000',
          }}>
            {fetching ? 'Memuat foto...' : `${allItems.length} Foto  •  Halaman ${currentPage} / ${totalPages || 1}`}
          </span>
        </div>

        {/* Masonry Grid */}
        {fetching ? (
          /* Loading skeleton */
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px', marginBottom: '40px',
          }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{
                height: `${200 + (i % 3) * 80}px`,
                background: 'linear-gradient(90deg, #e5e5e5 25%, #f0f0f0 50%, #e5e5e5 75%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite',
                borderRadius: '20px', border: '3px solid #000',
              }} />
            ))}
          </div>
        ) : (
          <Suspense fallback={<div style={{ height: '300px', background: '#fff', borderRadius: '16px', border: '3px solid #000' }} />}>
            <Masonry
              items={pagedItems}
              stagger={0.02}
              animateFrom="bottom"
              scaleOnHover={true}
              hoverScale={0.97}
              blurToFocus={false}
              colorShiftOnHover={false}
              isAdmin={isAdmin}
              onDelete={handleDeletePhoto}
            />
          </Suspense>
        )}

        {/* ── Pagination */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            gap: '12px', marginTop: '48px', flexWrap: 'wrap',
          }}>
            {/* Prev */}
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              style={{
                padding: '12px 24px',
                background: currentPage === 1 ? '#e5e5e5' : '#000',
                color: currentPage === 1 ? '#aaa' : '#FFE600',
                border: '3px solid #000', borderRadius: '14px',
                boxShadow: currentPage === 1 ? 'none' : '4px 4px 0px #FF5C8A',
                fontWeight: 900, fontSize: '14px',
                fontFamily: "'Poppins', sans-serif",
                textTransform: 'uppercase', letterSpacing: '0.05em',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s',
              }}
            >
              ← Sebelumnya
            </button>

            {/* Page numbers */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {Array.from({ length: totalPages }).map((_, i) => {
                const page = i + 1;
                const isActive = page === currentPage;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={{
                      width: '44px', height: '44px',
                      background: isActive ? '#FF5C8A' : '#fff',
                      color: isActive ? '#fff' : '#000',
                      border: '3px solid #000', borderRadius: '12px',
                      boxShadow: isActive ? '4px 4px 0px #000' : '2px 2px 0px #000',
                      fontWeight: 900, fontSize: '15px',
                      fontFamily: "'Poppins', sans-serif",
                      cursor: 'pointer',
                      transform: isActive ? 'translate(-1px, -1px)' : 'none',
                      transition: 'all 0.15s',
                    }}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            {/* Next */}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              style={{
                padding: '12px 24px',
                background: currentPage === totalPages ? '#e5e5e5' : '#000',
                color: currentPage === totalPages ? '#aaa' : '#FFE600',
                border: '3px solid #000', borderRadius: '14px',
                boxShadow: currentPage === totalPages ? 'none' : '4px 4px 0px #FF5C8A',
                fontWeight: 900, fontSize: '14px',
                fontFamily: "'Poppins', sans-serif",
                textTransform: 'uppercase', letterSpacing: '0.05em',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s',
              }}
            >
              Berikutnya →
            </button>
          </div>
        )}
      </section>

      {/* ── Love Letter */}
      <div style={{ background: '#fff', borderTop: '4px solid #000', borderBottom: '4px solid #000' }}>
        <LoveLetter names={coupleNames} />
      </div>

      {/* ── Bucket List */}
      <CoupleBucketList />

      {/* ── Timeline */}
      <div style={{ background: '#FFFDF0', borderTop: '4px solid #000' }}>
        <Suspense fallback={null}>
          <LoveTimeline
            events={timelineEvents}
            onDeleteEvent={onDeleteTimelineEvent}
          />
        </Suspense>
      </div>

      {/* Shimmer keyframe */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
}
