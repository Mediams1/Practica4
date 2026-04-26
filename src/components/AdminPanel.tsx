import React, { useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../firebase";
import { LATIN_GENRES } from "../services/appleMusic";
import { Plus, X } from "lucide-react";
import { motion } from "motion/react";

export default function AdminPanel() {
  const [song, setSong] = useState({
    title: "",
    artist: "",
    genre: LATIN_GENRES[0],
    previewUrl: "",
    coverUrl: "",
    duration: 30,
    releaseDate: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, "songs"), song);
      setMessage("¡Canción agregada con éxito!");
      setSong({
        title: "",
        artist: "",
        genre: LATIN_GENRES[0],
        previewUrl: "",
        coverUrl: "",
        duration: 30,
        releaseDate: new Date().toISOString().split('T')[0]
      });
    } catch (error: any) {
      setMessage("Error: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800 w-full max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Plus className="text-[#1DB954]" />
          Panel de Administrador
        </h2>
        {message && <span className="text-xs text-[#1DB954] bg-[#1DB954]/10 px-3 py-1 rounded-full">{message}</span>}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-zinc-500 uppercase">Nombre de la canción</label>
          <input 
            type="text" 
            required 
            className="bg-zinc-800 border border-zinc-700 rounded p-2 text-white outline-none focus:border-[#1DB954]"
            value={song.title}
            onChange={e => setSong({...song, title: e.target.value})}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-zinc-500 uppercase">Autor / Artista</label>
          <input 
            type="text" 
            required 
            className="bg-zinc-800 border border-zinc-700 rounded p-2 text-white outline-none focus:border-[#1DB954]"
            value={song.artist}
            onChange={e => setSong({...song, artist: e.target.value})}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-zinc-500 uppercase">Género</label>
          <select 
            className="bg-zinc-800 border border-zinc-700 rounded p-2 text-white outline-none focus:border-[#1DB954]"
            value={song.genre}
            onChange={e => setSong({...song, genre: e.target.value})}
          >
            {LATIN_GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-zinc-500 uppercase">Fecha Lanzamiento</label>
          <input 
            type="date" 
            required 
            className="bg-zinc-800 border border-zinc-700 rounded p-2 text-white outline-none focus:border-[#1DB954]"
            value={song.releaseDate}
            onChange={e => setSong({...song, releaseDate: e.target.value})}
          />
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-xs font-bold text-zinc-500 uppercase">Preview URL (Apple Music / MP3)</label>
          <input 
            type="url" 
            required 
            placeholder="https://audio-ssl.itunes.apple.com/..."
            className="bg-zinc-800 border border-zinc-700 rounded p-2 text-white outline-none focus:border-[#1DB954]"
            value={song.previewUrl}
            onChange={e => setSong({...song, previewUrl: e.target.value})}
          />
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
          <label className="text-xs font-bold text-zinc-500 uppercase">Cover URL (Imagen)</label>
          <input 
            type="url" 
            required 
            placeholder="https://is1-ssl.mzstatic.com/..."
            className="bg-zinc-800 border border-zinc-700 rounded p-2 text-white outline-none focus:border-[#1DB954]"
            value={song.coverUrl}
            onChange={e => setSong({...song, coverUrl: e.target.value})}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-zinc-500 uppercase">Duración (segundos)</label>
          <input 
            type="number" 
            required 
            className="bg-zinc-800 border border-zinc-700 rounded p-2 text-white outline-none focus:border-[#1DB954]"
            value={song.duration}
            onChange={e => setSong({...song, duration: Number(e.target.value)})}
          />
        </div>
        <div className="flex items-end md:col-span-1">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="w-full bg-[#1DB954] text-black font-bold py-2 rounded shadow-lg disabled:opacity-50"
          >
            {loading ? "Agregando..." : "Agregar Canción"}
          </motion.button>
        </div>
      </form>
    </div>
  );
}
