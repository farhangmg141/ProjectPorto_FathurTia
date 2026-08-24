import { useState, useRef } from 'react';
import type { Album } from '../../types';
import { fileToBase64 } from '../../utils/helpers';

interface UploadItem {
  src: string;
  file: File;
  caption: string;
  date: string;
}

interface UploadModalProps {
  albums: Album[];
  defaultAlbumId?: string;
  onClose: () => void;
  onUpload: (albumId: string, items: { src: string; caption: string; date: string }[]) => void;
}

export function UploadModal({ albums, defaultAlbumId, onClose, onUpload }: UploadModalProps) {
  const [albumId, setAlbumId] = useState(defaultAlbumId || albums[0]?.id || '');
  const [items, setItems] = useState<UploadItem[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = async (files: FileList) => {
    const arr = Array.from(files).filter((f) => f.type.startsWith('image/'));
    const results = await Promise.all(
      arr.map(async (file) => ({
        src: await fileToBase64(file),
        file,
        caption: '',
        date: new Date().toISOString().split('T')[0],
      }))
    );
    setItems((prev) => [...prev, ...results]);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) await processFiles(e.dataTransfer.files);
  };

  const handleSubmit = async () => {
    if (!albumId || items.length === 0) return;
    setLoading(true);
    onUpload(albumId, items.map(({ src, caption, date }) => ({ src, caption, date })));
    onClose();
  };

  const updateItem = (i: number, field: 'caption' | 'date', value: string) => {
    setItems((prev) => prev.map((item, idx) => (idx === i ? { ...item, [field]: value } : item)));
  };

  const removeItem = (i: number) => setItems((prev) => prev.filter((_, idx) => idx !== i));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        style={{ maxWidth: 600 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title font-display">Upload Foto</div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Album selector */}
          {albums.length > 1 && (
            <div className="form-group">
              <label className="form-label" htmlFor="upload-album">Ke Album</label>
              <select
                id="upload-album"
                className="form-select"
                value={albumId}
                onChange={(e) => setAlbumId(e.target.value)}
              >
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Drop zone */}
          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <div className="upload-zone-icon">+</div>
            <div className="upload-zone-text">Klik atau drag & drop foto di sini</div>
            <div className="upload-zone-hint">PNG, JPG, WEBP — bisa pilih banyak foto sekaligus</div>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => e.target.files && processFiles(e.target.files)}
          />

          {/* Previews */}
          {items.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div className="form-label" style={{ marginBottom: 12 }}>
                {items.length} foto dipilih — tambahkan caption & tanggal
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 320, overflowY: 'auto' }}>
                {items.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: 12,
                      background: 'var(--bg-secondary)',
                      borderRadius: 12,
                      padding: 12,
                      border: '1px solid var(--bg-tertiary)',
                    }}
                  >
                    <img
                      src={item.src}
                      alt=""
                      style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Caption (opsional)..."
                        value={item.caption}
                        onChange={(e) => updateItem(i, 'caption', e.target.value)}
                        style={{ padding: '7px 10px' }}
                      />
                      <input
                        type="date"
                        className="form-input"
                        value={item.date}
                        onChange={(e) => updateItem(i, 'date', e.target.value)}
                        style={{ padding: '7px 10px' }}
                      />
                    </div>
                    <button
                      className="photo-action-btn"
                      style={{ alignSelf: 'flex-start', flexShrink: 0 }}
                      onClick={() => removeItem(i)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={items.length === 0 || !albumId || loading}
          >
            {loading ? 'Menyimpan...' : `Simpan ${items.length > 0 ? `${items.length} Foto` : 'Foto'}`}
          </button>
        </div>
      </div>
    </div>
  );
}
