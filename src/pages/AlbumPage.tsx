import { useMemo, useState } from "react";

import { PhotoCard } from "../components/photo/PhotoCard";
import { Lightbox } from "../components/photo/Lightbox";
import { EmptyState } from "../components/ui/EmptyState";

import type { Album, Photo } from "../types";

interface AlbumPageProps {
  album: Album | "favorites";
  photos: Photo[];
  onBack: () => void;
  onUploadClick?: () => void;
  onToggleFavorite: (id: string) => void;
  onDeletePhoto: (id: string) => void;
}

export function AlbumPage({
  album,
  photos,
  onBack,
  onToggleFavorite,
  onDeletePhoto,
}: AlbumPageProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  const isFavorites = album === "favorites";

  const albumInfo = useMemo(() => {
    if (isFavorites) {
      return {
        title: "Favorit",
        description:
          "Kumpulan momen-momen paling berharga yang kalian tandai",
      };
    }

    return {
      title: album.name,
      description:
        album.description || "Tidak ada deskripsi album",
    };
  }, [album, isFavorites]);

  const openPhoto = (index: number) => {
    setSelectedPhotoIndex(index);
  };

  const closeLightbox = () => {
    setSelectedPhotoIndex(null);
  };

  return (
    <main className="section album-page">
      {/* Header */}
      <header className="album-header">
        <div className="breadcrumb">
          <button
            className="breadcrumb-link"
            onClick={onBack}
            aria-label="Kembali ke halaman utama"
          >
            Beranda
          </button>

          <span>/</span>

          <strong>
            {albumInfo.title}
          </strong>
        </div>

        <div className="album-actions">
          <button
            className="btn btn-ghost"
            onClick={onBack}
          >
            Kembali
          </button>
        </div>
      </header>

      {/* Album Detail */}
      <section className="album-info">
        <h1 className="font-display">
          {albumInfo.title}
        </h1>

        <p>
          {albumInfo.description}
        </p>
      </section>

      {/* Gallery */}
      {photos.length === 0 ? (
        <EmptyState
          emoji=""
          title={
            isFavorites
              ? "Belum Ada Foto Favorit"
              : "Album Ini Masih Kosong"
          }
          text={
            isFavorites
              ? "Tandai foto favorit dengan ikon hati agar muncul di sini."
              : "Belum ada foto yang ditampilkan di album ini."
          }
        />
      ) : (
        <section className="photos-grid">
          {photos.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              onClick={() => openPhoto(index)}
              onToggleFavorite={() => onToggleFavorite(photo.id)}
              onDelete={() => onDeletePhoto(photo.id)}
            />
          ))}
        </section>
      )}

      {/* Viewer */}
      {selectedPhotoIndex !== null && (
        <Lightbox
          photos={photos}
          initialIndex={selectedPhotoIndex}
          onClose={closeLightbox}
          onToggleFavorite={onToggleFavorite}
        />
      )}
    </main>
  );
}