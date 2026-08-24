export interface Photo {
  id: string;
  albumId: string;
  src: string; // base64 or imported assets path
  caption: string;
  date: string; // YYYY-MM-DD
  favorite: boolean;
  createdAt: string;
}

export interface Album {
  id: string;
  name: string;
  description: string;
  coverPhotoId?: string;
  createdAt: string;
  emoji: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  emoji: string;
}

export interface AppState {
  coupleNames: string;
  albums: Album[];
  photos: Photo[];
  anniversaryDate: string; // YYYY-MM-DD
  musicUrl: string;
  timelineEvents: TimelineEvent[];
}
