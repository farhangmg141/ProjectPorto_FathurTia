import type { Photo } from '../../types';
import { formatDate } from '../../utils/helpers';

interface PhotoCardProps {
  photo: Photo;
  onClick: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
}

export function PhotoCard({ photo, onClick, onToggleFavorite, onDelete }: PhotoCardProps) {
  return (
    <div className="photo-card" onClick={onClick}>
      <img src={photo.src} alt={photo.caption || 'foto'} className="photo-card-img" loading="lazy" />

      <div className="photo-card-overlay">
        {photo.caption && <div className="photo-card-caption">{photo.caption}</div>}
        {photo.date && <div className="photo-card-date">{formatDate(photo.date)}</div>}
      </div>

      <div className="photo-card-actions" onClick={(e) => e.stopPropagation()}>
        <button
          className={`photo-action-btn ${photo.favorite ? 'favorited' : ''}`}
          title={photo.favorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
          onClick={onToggleFavorite}
        >
          {photo.favorite ? '♥' : '♡'}
        </button>
        <button
          className="photo-action-btn"
          title="Hapus foto"
          onClick={() => {
            if (confirm('Hapus foto ini?')) onDelete();
          }}
        >
          ×
        </button>
      </div>
    </div>
  );
}
