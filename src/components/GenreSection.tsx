import { useEffect, useState } from "react";
import { fetchGenreSongs } from "../services/appleMusic";
import { Song } from "../types";
import SongCard from "./SongCard";

interface GenreSectionProps {
  genre: string;
  onPlay: (song: Song) => void;
  currentSongId?: string;
  key?: string | number;
}

export default function GenreSection({ genre, onPlay, currentSongId }: GenreSectionProps) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchGenreSongs(genre);
      setSongs(data);
      setLoading(false);
    };
    load();
  }, [genre]);

  if (loading) return null;

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white hover:underline cursor-pointer">{genre}</h2>
        <button className="text-zinc-400 text-sm font-bold hover:underline">Mostrar todo</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {songs.map((song) => (
          <SongCard 
            key={song.id} 
            song={song} 
            onPlay={onPlay} 
            isActive={currentSongId === song.id}
          />
        ))}
      </div>
    </section>
  );
}
