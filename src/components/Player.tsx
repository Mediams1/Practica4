import { Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Volume2, Heart } from "lucide-react";
import { motion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { Song } from "../types";

interface PlayerProps {
  currentSong: Song | null;
  onNext: () => void;
  onPrev: () => void;
}

export default function Player({ currentSong, onNext, onPrev }: PlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (currentSong) {
      setIsPlaying(true);
      if (audioRef.current) {
        audioRef.current.play();
      }
    }
  }, [currentSong]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (audioRef.current && isPlaying) {
        setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    if (!currentSong) return;
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = (val / 100) * audioRef.current.duration;
      setProgress(val);
    }
  };

  return (
    <footer id="player" className="fixed bottom-0 w-full h-[90px] bg-[#181818] border-t border-[#282828] flex items-center px-4 z-50">
      {/* Current Song Info */}
      <div className="flex items-center w-[30%]">
        {currentSong ? (
          <>
            <img 
              src={currentSong.coverUrl} 
              alt={currentSong.title} 
              className="w-14 h-14 rounded shadow-lg mr-4"
              referrerPolicy="no-referrer"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate text-white hover:underline cursor-pointer">{currentSong.title}</p>
              <p className="text-xs text-gray-400 truncate hover:underline cursor-pointer">{currentSong.artist}</p>
            </div>
            <button className="ml-4 text-gray-400 hover:text-white transition-colors">
              <Heart size={18} />
            </button>
          </>
        ) : (
          <div className="text-gray-500 italic text-sm">Selecciona una canción</div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center w-[40%] space-y-2">
        <div className="flex items-center space-x-6 text-gray-400">
          <Shuffle size={18} className="hover:text-white transition-colors cursor-pointer" />
          <SkipBack size={24} onClick={onPrev} className="hover:text-white transition-colors cursor-pointer" />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={togglePlay}
            className="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center shadow-lg transition-transform"
          >
            {isPlaying ? <Pause size={18} fill="black" /> : <Play size={18} fill="black" className="ml-0.5" />}
          </motion.button>
          <SkipForward size={24} onClick={onNext} className="hover:text-white transition-colors cursor-pointer" />
          <Repeat size={18} className="hover:text-white transition-colors cursor-pointer" />
        </div>
        
        <div className="flex items-center space-x-2 w-full max-w-md">
          <span className="text-[10px] text-gray-400">0:00</span>
          <div className="flex-1 h-1 bg-gray-600 rounded-full group relative cursor-pointer">
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={progress || 0}
              onChange={handleSeek}
              className="absolute left-0 top-0 w-full h-full opacity-0 z-10 cursor-pointer" 
            />
            <div 
              style={{ width: `${progress}%` }}
              className="absolute left-0 top-0 h-full bg-white rounded-full group-hover:bg-[#1DB954] transition-colors"
            />
          </div>
          <span className="text-[10px] text-gray-400">0:30</span>
        </div>

        {currentSong && (
          <audio 
            ref={audioRef} 
            src={currentSong.previewUrl} 
            onEnded={onNext}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        )}
      </div>

      {/* Volume / Extra */}
      <div className="flex items-center justify-end w-[30%] space-x-3 text-gray-400">
        <Volume2 size={18} className="hover:text-white transition-colors cursor-pointer" />
        <div className="w-24 h-1 bg-gray-600 rounded-full relative">
          <div className="absolute left-0 top-0 h-full w-[70%] bg-white rounded-full hover:bg-[#1DB954] transition-colors"></div>
        </div>
      </div>
    </footer>
  );
}
