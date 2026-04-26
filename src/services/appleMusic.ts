import { Song } from '../types';

export async function searchSongs(term: string, limit = 3): Promise<Song[]> {
  try {
    const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&limit=${limit}`);
    const data = await response.json();
    
    return data.results.map((result: any) => ({
      id: String(result.trackId),
      title: result.trackName,
      artist: result.artistName,
      genre: result.primaryGenreName,
      previewUrl: result.previewUrl,
      coverUrl: result.artworkUrl100.replace('100x100bb', '600x600bb'), // Higher resolution
      duration: Math.floor(result.trackTimeMillis / 1000),
      releaseDate: result.releaseDate
    }));
  } catch (error) {
    console.error('Error fetching from iTunes API:', error);
    return [];
  }
}

export const LATIN_GENRES = [
  'Reggaeton',
  'Salsa',
  'Merengue',
  'Bachata',
  'Latin Pop',
  'Trap Latino',
  'Vallenato',
  'Regional Mexicano',
  'Rock en Español',
  'Cumbia'
];

export async function fetchGenreSongs(genre: string): Promise<Song[]> {
  return searchSongs(genre, 3);
}
