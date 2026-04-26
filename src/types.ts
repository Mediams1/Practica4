export interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  previewUrl: string;
  coverUrl: string;
  duration: number; // in seconds
  releaseDate: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  history: string[]; // Song IDs
  favoriteGenres: string[];
}

export interface Playlist {
  id: string;
  userId: string;
  name: string;
  songIds: string[];
}
