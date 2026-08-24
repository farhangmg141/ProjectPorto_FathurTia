import { useState, useEffect, useCallback } from 'react';
import type { Photo } from '../../types';
import { formatDate } from '../../utils/helpers';

interface LightboxProps {
  photos: Photo[];
  initialIndex: number;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
}

export function Lightbox({ photos, initialIndex, onClose, onToggleFavorite }: LightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const photo = photos[index];

  const prev = useCallback(() => setIndex((i) => (i > 0 ? i - 1 : photos.length - 1)), [photos.length]);
  const next = useCallback(() => setIndex((i) => (i < photos.length - 1 ? i + 1 : 0)), [photos.length]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [prev, next, onClose]);

  if (!photo) return null;

  return (
    <div className="lightbox-overlay">
      {/* Header */}
      <div className="lightbox-header">
        <div className="lightbox-info">
          <div className="lightbox-caption">{photo.caption || 'Tanpa caption'}</div>
          {photo.date && <div className="lightbox-date">{formatDate(photo.date)}</div>}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn btn-ghost btn-icon"
            title={photo.favorite ? 'Hapus dari favorit' : 'Tambah favorit'}
            onClick={() => onToggleFavorite(photo.id)}
          >
            {photo.favorite ? '♥' : '♡'}
          </button>
          <button
            className="btn btn-ghost btn-icon"
            title="Unduh foto"
            onClick={() => {
              const a = document.createElement('a');
              a.href = photo.src;
              a.download = `foto-${photo.id}.jpg`;
              a.click();
            }}
          >
            ↓
          </button>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
      </div>

      {/* Main image */}
      <div className="lightbox-body" onClick={onClose}>
        <button className="lightbox-nav prev" onClick={(e) => { e.stopPropagation(); prev(); }}>‹</button>

        <img
          key={photo.id}
          src={photo.src}
          alt={photo.caption || 'foto'}
          className="lightbox-img"
          onClick={(e) => e.stopPropagation()}
        />

        <button className="lightbox-nav next" onClick={(e) => { e.stopPropagation(); next(); }}>›</button>
      </div>

      {/* Thumbnail strip */}
      {photos.length > 1 && (
        <div className="lightbox-footer">
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', marginRight: '12px' }}>
            {index + 1} / {photos.length}
          </span>
          {photos.slice(Math.max(0, index - 3), index + 4).map((p) => (
            <img
              key={p.id}
              src={p.src}
              alt=""
              className={`lightbox-thumb ${p.id === photo.id ? 'active' : ''}`}
              onClick={() => setIndex(photos.indexOf(p))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
