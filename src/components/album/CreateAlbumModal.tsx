import { useState } from 'react';
import type { Album } from '../../types';

interface CreateAlbumModalProps {
  onClose: () => void;
  onCreate: (data: Omit<Album, 'id' | 'createdAt'>) => void;
}

export function CreateAlbumModal({ onClose, onCreate }: CreateAlbumModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({ name: name.trim(), description: description.trim(), emoji: '' });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title font-display">Buat Album Baru</div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="album-name">
                Nama Album *
              </label>
              <input
                id="album-name"
                type="text"
                className="form-input"
                placeholder="cth: Liburan ke Bali"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
                maxLength={60}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="album-desc">
                Deskripsi (opsional)
              </label>
              <textarea
                id="album-desc"
                className="form-textarea"
                placeholder="Ceritakan sedikit tentang album ini..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={200}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
              Buat Album
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
