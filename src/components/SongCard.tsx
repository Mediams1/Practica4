import { Play } from "lucide-react";
import { motion } from "motion/react";
import { Song } from "../types";

export interface SongCardProps {
  song: Song;
  onPlay: (song: Song) => void;
  isActive?: boolean;
  key?: string | number;
}

export default function SongCard({ song, onPlay, isActive }: SongCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={`bg-[#181818] p-4 rounded-md hover:bg-[#282828] transition-all group cursor-pointer border ${isActive ? 'border-[#1DB954]' : 'border-transparent'}`}
      onClick={() => onPlay(song)}
    >
      <div className="w-full aspect-square bg-[#333] mb-4 rounded shadow-2xl relative overflow-hidden">
        <img 
          src={song.coverUrl} 
          alt={song.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-2 right-2 w-10 h-10 bg-[#1DB954] rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
          <Play fill="black" size={16} className="text-black ml-0.5" />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <p className="font-bold truncate text-sm text-white">{song.title}</p>
        <p className="text-xs text-gray-400 truncate">{song.artist}</p>
        <span className="text-[10px] text-[#1DB954] font-bold uppercase tracking-wider mt-1">{song.genre}</span>
      </div>
    </motion.div>
  );
}
