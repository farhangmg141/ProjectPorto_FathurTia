import { useState, useRef } from 'react';
import { supabase, getPublicUrl } from '../../utils/supabase';

interface PhotoUploaderProps {
  onClose: () => void;
  onUploaded: () => void;
}

export function PhotoUploader({ onClose, onUploaded }: PhotoUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!f.type.startsWith('image/')) {
      setError('Hanya file gambar yang diperbolehkan.');
      return;
    }
    setFile(f);
    setError('');
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setProgress(20);

    const ext = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    try {
      // Upload to storage
      const { error: storageErr } = await supabase.storage
        .from('gallery-photos')
        .upload(fileName, file, { cacheControl: '3600', upsert: false });

      if (storageErr) {
        setError(`Gagal upload: ${storageErr.message}`);
        setUploading(false);
        return;
      }

      setProgress(70);
      const publicUrl = getPublicUrl(fileName);

      // Save metadata to DB
      const { error: dbErr } = await supabase.from('gallery_photos').insert({
        url: publicUrl,
        caption: caption || 'Kenangan indah bersama',
      });

      if (dbErr) {
        setError(`Gagal simpan data: ${dbErr.message}`);
        setUploading(false);
        return;
      }

      setProgress(100);
      setSuccess(true);
      setUploading(false);
      setTimeout(() => {
        onUploaded();
        onClose();
      }, 1200);
    } catch (err: any) {
      setError(`Koneksi database bermasalah (pastikan proyek Supabase aktif): ${err.message || err}`);
      setUploading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.65)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
        fontFamily: "'Poppins', sans-serif",
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: '480px',
          background: '#FFFDF0',
          borderRadius: '24px',
          border: '4px solid #000',
          boxShadow: '10px 10px 0px #000',
          padding: '36px 32px 32px',
          position: 'relative',
        }}
      >
        {/* Close */}
        <button onClick={onClose} style={{
          position: 'absolute', top: '16px', right: '16px',
          width: '36px', height: '36px',
          background: '#FFE600', color: '#000',
          border: '2px solid #000', borderRadius: '10px',
          boxShadow: '3px 3px 0px #000',
          fontWeight: 900, fontSize: '16px',
          cursor: 'pointer',
        }}>✕</button>

        {/* Header */}
        <span style={{
          display: 'inline-block',
          background: '#86EFAC', color: '#000',
          fontWeight: 800, fontSize: '10px',
          textTransform: 'uppercase', letterSpacing: '0.1em',
          padding: '5px 14px', borderRadius: '10px',
          border: '2px solid #000', boxShadow: '3px 3px 0px #000',
          marginBottom: '14px',
        }}>UPLOAD FOTO</span>

        <h2 style={{
          fontWeight: 900, fontSize: '1.6rem',
          color: '#000', letterSpacing: '-0.02em',
          marginBottom: '20px',
        }}>
          Tambah Foto Baru
        </h2>

        {success ? (
          /* Success state */
          <div style={{
            textAlign: 'center', padding: '32px 0',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>✓</div>
            <div style={{ fontWeight: 800, fontSize: '18px', color: '#000' }}>
              Foto berhasil diupload!
            </div>
          </div>
        ) : (
          <>
            {/* Drop zone */}
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              style={{
                width: '100%',
                height: preview ? 'auto' : '180px',
                border: `3px dashed ${dragging ? '#FF5C8A' : '#000'}`,
                borderRadius: '16px',
                background: dragging ? '#FFF0F5' : '#fff',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', marginBottom: '16px',
                transition: 'all 0.2s',
                overflow: 'hidden',
              }}
            >
              {preview ? (
                <img src={preview} alt="preview" style={{
                  width: '100%', maxHeight: '240px',
                  objectFit: 'cover', borderRadius: '12px',
                }} />
              ) : (
                <>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="3"/>
                    <circle cx="8.5" cy="8.5" r="1.5"/>
                    <polyline points="21 15 16 10 5 21"/>
                  </svg>
                  <div style={{ marginTop: '10px', fontWeight: 700, fontSize: '14px', color: '#333' }}>
                    Klik atau drag foto di sini
                  </div>
                  <div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                    JPG, PNG, JPEG — maks. 10MB
                  </div>
                </>
              )}
            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
            />

            {/* Caption */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '13px', marginBottom: '6px' }}>
                Keterangan Foto
              </label>
              <input
                type="text"
                value={caption}
                onChange={e => setCaption(e.target.value)}
                placeholder="Momen indah bersama..."
                style={{
                  width: '100%', padding: '11px 14px',
                  border: '3px solid #000', borderRadius: '12px',
                  boxShadow: '4px 4px 0px #000',
                  fontSize: '14px', fontFamily: "'Poppins', sans-serif",
                  fontWeight: 500, outline: 'none', background: '#fff',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Progress bar */}
            {uploading && (
              <div style={{
                width: '100%', height: '8px',
                background: '#e5e5e5', borderRadius: '10px',
                marginBottom: '14px', overflow: 'hidden',
                border: '2px solid #000',
              }}>
                <div style={{
                  height: '100%', width: `${progress}%`,
                  background: '#FF5C8A',
                  transition: 'width 0.4s ease',
                  borderRadius: '10px',
                }} />
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{
                background: '#FFE4E4', color: '#c00',
                border: '2px solid #c00', borderRadius: '10px',
                padding: '10px 14px', fontSize: '13px',
                fontWeight: 600, marginBottom: '14px',
              }}>
                {error}
              </div>
            )}

            {/* Upload button */}
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{
                width: '100%', padding: '14px',
                background: file ? '#FF5C8A' : '#ccc',
                color: file ? '#fff' : '#777',
                border: '3px solid #000', borderRadius: '14px',
                boxShadow: file ? '5px 5px 0px #000' : '2px 2px 0px #999',
                fontWeight: 900, fontSize: '15px',
                textTransform: 'uppercase', letterSpacing: '0.05em',
                fontFamily: "'Poppins', sans-serif",
                cursor: file && !uploading ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s',
              }}
            >
              {uploading ? `Mengupload... ${progress}%` : 'Upload Foto'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
