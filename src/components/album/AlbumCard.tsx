import type { Album, Photo } from '../../types';

interface AlbumCardProps {
  album: Album;
  coverPhoto?: Photo;
  photoCount: number;
  onClick: () => void;
  onDelete: () => void;
}

export function AlbumCard({
  album,
  coverPhoto,
  photoCount,
  onClick,
  onDelete,
}: AlbumCardProps) {
  return (
    <div className="album-card" onClick={onClick}>
      <div className="album-card-cover-container">
        {coverPhoto ? (
          <img
            src={coverPhoto.src}
            alt={album.name}
            className="album-card-cover"
            loading="lazy"
          />
        ) : (
          <div className="album-card-cover-placeholder">Album</div>
        )}
      </div>

      <div className="album-card-body">
        <div className="album-card-name">{album.name}</div>
        <div className="album-card-meta">
          <span>{photoCount} foto</span>
          {album.description && (
            <>
              <span>·</span>
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: 100,
                }}
              >
                {album.description}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="album-card-actions">
        <button
          className="photo-action-btn"
          title="Hapus album"
          onClick={(e) => {
            e.stopPropagation();
            if (confirm(`Hapus album "${album.name}" beserta semua fotonya?`)) {
              onDelete();
            }
          }}
          style={{ width: 'auto', padding: '4px 8px', borderRadius: '4px', fontSize: '11px' }}
        >
          Hapus
        </button>
      </div>
    </div>
  );
}
