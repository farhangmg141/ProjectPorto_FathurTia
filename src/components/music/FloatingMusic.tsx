import { useState, useRef, useEffect } from 'react';

interface FloatingMusicProps {
  musicUrl: string;
  onUpdateMusicUrl: (url: string) => void;
}

export function FloatingMusic({ musicUrl, onUpdateMusicUrl }: FloatingMusicProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [inputUrl, setInputUrl] = useState(musicUrl);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = musicUrl;
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
    }
  }, [musicUrl]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          alert('Gagal memutar audio. Pastikan URL lagu valid.');
        });
    }
  };

  const handleSave = () => {
    if (inputUrl.trim()) {
      onUpdateMusicUrl(inputUrl.trim());
    }
    setIsEditing(false);
  };

  return (
    <div className="float-controls">
      {/* Floating control widget */}
      {isOpen && (
        <div className="music-widget">
          <audio ref={audioRef} loop />
          <div className="music-title">
            {isPlaying ? 'Latar Musik Aktif' : 'Musik Senyap'}
          </div>
          <div className="music-controls">
            <button className="music-btn" onClick={togglePlay} style={{ fontSize: '12px', padding: '4px 8px' }}>
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button className="music-btn" onClick={() => setIsEditing(true)} style={{ fontSize: '12px', padding: '4px 8px' }}>
              Atur
            </button>
          </div>
        </div>
      )}

      <button className="float-btn" onClick={() => setIsOpen(!isOpen)} title="Latar Musik">
        ♫
      </button>

      {isEditing && (
        <div className="modal-overlay" onClick={() => setIsEditing(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <div className="modal-title font-display">Kustomisasi Musik</div>
              <button className="btn btn-ghost btn-icon" onClick={() => setIsEditing(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Masukkan URL MP3 Langsung</label>
                <input
                  type="text"
                  className="form-input"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="https://example.com/musik.mp3"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setIsEditing(false)}>Batal</button>
              <button className="btn btn-primary" onClick={handleSave}>Simpan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
