import { useState, useEffect, useCallback } from 'react';
import type { Album, Photo, AppState, TimelineEvent } from '../types';
import { generateId } from '../utils/helpers';

const STORAGE_KEY = 'couple-photo-album-landing';

// Dynamically load images from the assets folder using Vite glob import
const rawAssetImages = import.meta.glob('/src/assets/*.{png,jpg,jpeg,PNG,JPG,JPEG}', { eager: true });

const loadDefaultData = (): AppState => {
  const defaultNames = 'Fathur Rahman & Tia Rahma';
  const defaultAnniversary = '2025-04-27';
  const defaultMusic = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

  const defaultTimeline: TimelineEvent[] = [
    {
      id: 'timeline-1',
      title: 'Pertama Kali Bertemu',
      description: 'Pertemuan pertama kami yang manis dan berkesan.',
      date: '2025-04-08',
      emoji: '',
    },
    {
      id: 'timeline-2',
      title: 'Hari Jadi & Komitmen Bersama',
      description: 'Hari di mana kami memutuskan untuk saling mendampingi dan berbagi cerita bersama.',
      date: '2025-04-27',
      emoji: '',
    },
    {
      id: 'timeline-3',
      title: 'Petualangan Pertama Kita',
      description: 'Perjalanan pertama kita menjelajahi tempat baru bersama.',
      date: '2025-05-15',
      emoji: '',
    },
  ];

  // Map assets into dynamic default photos
  const resolvedPhotos: Photo[] = [];
  const albums: Album[] = [
    {
      id: 'album-kencan',
      name: 'Kencan Pertama & Hangout',
      description: 'Momen-momen kencan manis kami di sela-sela rutinitas harian.',
      emoji: '',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'album-liburan',
      name: 'Liburan & Jalan-Jalan',
      description: 'Petualangan seru kami menjelajah tempat-tempat baru.',
      emoji: '',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'album-kenangan',
      name: 'Kenangan Indah Berdua',
      description: 'Momen kecil sehari-hari yang penuh dengan tawa dan kehangatan.',
      emoji: '',
      createdAt: new Date().toISOString(),
    },
  ];

  Object.entries(rawAssetImages).forEach(([filePath, module], index) => {
    const src = (module as any).default || module;
    const fileName = filePath.split('/').pop() || '';
    
    // Skip favicon or standard svgs
    if (fileName.includes('react.svg') || fileName.includes('vite.svg')) return;

    let albumId = 'album-kenangan';
    let caption = 'Momen indah bersama';

    if (fileName.startsWith('DSCF2') || fileName.includes('a4c3') || fileName.includes('a5fc')) {
      albumId = 'album-kencan';
      caption = 'Kencan seru kami';
    } else if (fileName.startsWith('DSCF3')) {
      albumId = 'album-liburan';
      caption = 'Menikmati perjalanan berdua';
    } else if (fileName.startsWith('IMG_')) {
      albumId = 'album-kenangan';
      caption = 'Tawa dan kebersamaan';
    }

    resolvedPhotos.push({
      id: `photo-default-${index}`,
      albumId,
      src,
      caption,
      date: new Date().toISOString().split('T')[0],
      favorite: index % 5 === 0, // Make some photos favorited by default
      createdAt: new Date().toISOString(),
    });
  });

  // Set cover photo IDs for default albums
  albums.forEach(album => {
    const albumPhotos = resolvedPhotos.filter(p => p.albumId === album.id);
    if (albumPhotos.length > 0) {
      album.coverPhotoId = albumPhotos[0].id;
    }
  });

  return {
    coupleNames: defaultNames,
    albums,
    photos: resolvedPhotos,
    anniversaryDate: defaultAnniversary,
    musicUrl: defaultMusic,
    timelineEvents: defaultTimeline,
  };
};

export function useAlbums() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        let annDate = parsed.anniversaryDate || '2025-04-27';
        if (annDate === '2025-01-01') {
          annDate = '2025-04-27';
        }

        let tEvents = parsed.timelineEvents || [];
        if (!Array.isArray(tEvents) || tEvents.length === 0 || tEvents.some((e: any) => e.date === '2024-06-12' || e.date === '2025-01-01' || e.title === 'Mulai Menjalin Komitmen')) {
          tEvents = [
            {
              id: 'timeline-1',
              title: 'Pertama Kali Bertemu',
              description: 'Pertemuan pertama kami yang manis dan berkesan.',
              date: '2025-04-08',
              emoji: '',
            },
            {
              id: 'timeline-2',
              title: 'Hari Jadi & Komitmen Bersama',
              description: 'Hari di mana kami memutuskan untuk saling mendampingi dan berbagi cerita bersama.',
              date: '2025-04-27',
              emoji: '',
            },
            {
              id: 'timeline-3',
              title: 'Petualangan Pertama Kita',
              description: 'Perjalanan pertama kita menjelajahi tempat baru bersama.',
              date: '2025-05-15',
              emoji: '',
            },
          ];
        }

        return {
          coupleNames: parsed.coupleNames || 'Fathur Rahman & Tia Rahma',
          albums: parsed.albums || [],
          photos: parsed.photos || [],
          anniversaryDate: annDate,
          musicUrl: parsed.musicUrl || '',
          timelineEvents: tEvents,
        };
      }
      return loadDefaultData();
    } catch {
      return loadDefaultData();
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Album actions
  const createAlbum = useCallback((data: Omit<Album, 'id' | 'createdAt'>) => {
    const newAlbum: Album = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, albums: [...prev.albums, newAlbum] }));
    return newAlbum.id;
  }, []);

  const deleteAlbum = useCallback((albumId: string) => {
    setState((prev) => ({
      ...prev,
      albums: prev.albums.filter((a) => a.id !== albumId),
      photos: prev.photos.filter((p) => p.albumId !== albumId),
    }));
  }, []);

  const updateAlbum = useCallback((albumId: string, data: Partial<Album>) => {
    setState((prev) => ({
      ...prev,
      albums: prev.albums.map((a) => (a.id === albumId ? { ...a, ...data } : a)),
    }));
  }, []);

  // Photo actions
  const addPhoto = useCallback(
    (albumId: string, data: Omit<Photo, 'id' | 'albumId' | 'createdAt' | 'favorite'>) => {
      const newPhoto: Photo = {
        ...data,
        id: generateId(),
        albumId,
        favorite: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => {
        const album = prev.albums.find((a) => a.id === albumId);
        const updatedAlbums = album?.coverPhotoId
          ? prev.albums
          : prev.albums.map((a) =>
              a.id === albumId ? { ...a, coverPhotoId: newPhoto.id } : a
            );
        return {
          ...prev,
          albums: updatedAlbums,
          photos: [...prev.photos, newPhoto],
        };
      });
    },
    []
  );

  const deletePhoto = useCallback((photoId: string) => {
    setState((prev) => {
      const photo = prev.photos.find((p) => p.id === photoId);
      const updatedAlbums = prev.albums.map((a) => {
        if (a.id === photo?.albumId && a.coverPhotoId === photoId) {
          const nextPhoto = prev.photos.find(
            (p) => p.albumId === a.id && p.id !== photoId
          );
          return { ...a, coverPhotoId: nextPhoto?.id };
        }
        return a;
      });
      return {
        ...prev,
        albums: updatedAlbums,
        photos: prev.photos.filter((p) => p.id !== photoId),
      };
    });
  }, []);

  const toggleFavorite = useCallback((photoId: string) => {
    setState((prev) => ({
      ...prev,
      photos: prev.photos.map((p) =>
        p.id === photoId ? { ...p, favorite: !p.favorite } : p
      ),
    }));
  }, []);

  const updatePhoto = useCallback((photoId: string, data: Partial<Photo>) => {
    setState((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === photoId ? { ...p, ...data } : p)),
    }));
  }, []);

  // Timeline actions
  const createTimelineEvent = useCallback((data: Omit<TimelineEvent, 'id'>) => {
    const newEvent: TimelineEvent = {
      ...data,
      id: generateId(),
    };
    setState((prev) => ({
      ...prev,
      timelineEvents: [...prev.timelineEvents, newEvent].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      ),
    }));
  }, []);

  const deleteTimelineEvent = useCallback((eventId: string) => {
    setState((prev) => ({
      ...prev,
      timelineEvents: prev.timelineEvents.filter((e) => e.id !== eventId),
    }));
  }, []);

  const updateCoupleNames = useCallback((names: string) => {
    setState((prev) => ({ ...prev, coupleNames: names }));
  }, []);

  const updateAnniversaryDate = useCallback((date: string) => {
    setState((prev) => ({ ...prev, anniversaryDate: date }));
  }, []);

  const updateMusicUrl = useCallback((url: string) => {
    setState((prev) => ({ ...prev, musicUrl: url }));
  }, []);

  const getAlbumPhotos = useCallback(
    (albumId: string) => state.photos.filter((p) => p.albumId === albumId),
    [state.photos]
  );

  const getCoverPhoto = useCallback(
    (album: Album) => {
      if (album.coverPhotoId) {
        return state.photos.find((p) => p.id === album.coverPhotoId);
      }
      return state.photos.find((p) => p.albumId === album.id);
    },
    [state.photos]
  );

  return {
    state,
    createAlbum,
    deleteAlbum,
    updateAlbum,
    addPhoto,
    deletePhoto,
    toggleFavorite,
    updatePhoto,
    createTimelineEvent,
    deleteTimelineEvent,
    updateCoupleNames,
    updateAnniversaryDate,
    updateMusicUrl,
    getAlbumPhotos,
    getCoverPhoto,
  };
}
