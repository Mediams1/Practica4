import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, createUserWithEmailAndPassword, sendEmailVerification, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { auth, db } from './firebase';
import { Song, UserProfile } from './types';
import { LATIN_GENRES, searchSongs } from './services/appleMusic';
import { getRecommendations } from './services/gemini';
import Sidebar from './components/Sidebar';
import Player from './components/Player';
import GenreSection from './components/GenreSection';
import SongCard from './components/SongCard';
import AdminPanel from './components/AdminPanel';
import { LogIn, UserPlus, LogOut, CheckCircle2, Music, Search, Library } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState(auth.currentUser);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeView, setActiveView] = useState<'home' | 'search' | 'library' | 'profile'>('home');
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [history, setHistory] = useState<Song[]>([]);
  const [recommendedSongs, setRecommendedSongs] = useState<Song[]>([]);
  const [allFetchedSongs, setAllFetchedSongs] = useState<Song[]>([]);
  
  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Check Admin Status
        const adminSnap = await getDoc(doc(db, 'admins', u.uid));
        setIsAdmin(adminSnap.exists() || u.email === "bernardobdms20@gmail.com");

        const docRef = doc(db, 'users', u.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        } else {
          const newProfile: UserProfile = { uid: u.uid, email: u.email!, history: [], favoriteGenres: [] };
          await setDoc(docRef, newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
    });
    return unsubscribe;
  }, []);

  const handlePlay = useCallback(async (song: Song) => {
    setCurrentSong(song);
    setHistory(prev => {
      const filtered = prev.filter(s => s.id !== song.id);
      return [song, ...filtered].slice(0, 20);
    });
    
    // Track in Firestore if logged in
    if (user && profile) {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        history: arrayUnion(song.id)
      });
    }

    // Keep track of all songs for recommendations
    setAllFetchedSongs(prev => {
      if (prev.find(s => s.id === song.id)) return prev;
      return [...prev, song];
    });
  }, [user, profile]);

  useEffect(() => {
    if (history.length > 0) {
      const fetchRecs = async () => {
        const recs = await getRecommendations(history.slice(0, 3), allFetchedSongs);
        setRecommendedSongs(recs);
      };
      fetchRecs();
    }
  }, [history, allFetchedSongs]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(userCredential.user);
      setVerificationSent(true);
    } catch (error: any) {
      setAuthError(error.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setActiveView('home');
  };

  const renderHome = () => (
    <div className="flex flex-col gap-10">
      <div className="relative h-80 rounded-xl overflow-hidden mb-4 group">
        <img 
          src="https://images.unsplash.com/photo-1514525253344-9914d2e8d1aa?auto=format&fit=crop&q=80&w=2000" 
          alt="Latin Hits" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="absolute bottom-8 left-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#1DB954] mb-2 block">Playlist Oficial</span>
          <h1 className="text-7xl font-bold text-white mb-4 tracking-tighter">Éxitos Latinos</h1>
          <p className="text-zinc-300 text-lg max-w-xl">Lo mejor del reggaetón, salsa y trap para hoy.</p>
        </div>
      </div>

      {recommendedSongs.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-white mb-6">Recomendados para ti</h2>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
            {recommendedSongs.map(song => (
              <SongCard key={song.id} song={song} onPlay={handlePlay} isActive={currentSong?.id === song.id} />
            ))}
          </div>
        </section>
      )}

      {LATIN_GENRES.map((genre) => (
        <GenreSection key={genre} genre={genre} onPlay={handlePlay} currentSongId={currentSong?.id} />
      ))}
    </div>
  );

  const renderProfile = () => (
    <div className="flex flex-col items-center justify-center h-full gap-8 max-w-md mx-auto text-center pt-20">
      {user ? (
        <>
          <div className="w-40 h-40 bg-zinc-800 rounded-full flex items-center justify-center border-4 border-[#1DB954]">
            <Music size={64} className="text-[#1DB954]" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">{user.email}</h2>
            <p className="text-zinc-400">
              {user.emailVerified ? 'Cuenta verificada ✅' : 'Correo no verificado ⚠️'}
            </p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            onClick={handleLogout}
            className="flex items-center gap-2 px-8 py-3 bg-white text-black rounded-full font-bold mb-8"
          >
            <LogOut size={20} />
            Cerrar Sesión
          </motion.button>

          {isAdmin && <AdminPanel />}
        </>
      ) : (
        <div className="bg-zinc-900 p-10 rounded-2xl border border-zinc-800 shadow-2xl w-full">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2 justify-center">
            <UserPlus className="text-[#1DB954]" />
            Crea tu cuenta
          </h2>
          {verificationSent ? (
            <div className="text-center py-8">
              <CheckCircle2 size={48} className="text-[#1DB954] mx-auto mb-4" />
              <p className="text-white mb-2">¡Casi listo!</p>
              <p className="text-zinc-400 text-sm">Hemnos enviado un enlace de verificación a su correo. Revise su bandeja de entrada.</p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <input 
                type="email" 
                placeholder="Email" 
                required 
                className="bg-zinc-800 border border-zinc-700 rounded-md p-3 text-white outline-none focus:border-[#1DB954]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input 
                type="password" 
                placeholder="Contraseña" 
                required 
                className="bg-zinc-800 border border-zinc-700 rounded-md p-3 text-white outline-none focus:border-[#1DB954]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {authError && <p className="text-red-500 text-xs text-left">{authError}</p>}
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="bg-[#1DB954] text-black font-bold py-3 rounded-full mt-4 hover:bg-[#1ed760] transition-colors"
              >
                Registrarme
              </motion.button>
              <p className="text-zinc-500 text-xs mt-4">
                Al registrarte, podrás guardar tus canciones recomendadas y crear tus propias playlists.
              </p>
            </form>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-[#121212] text-white font-sans overflow-hidden select-none">
      <Sidebar onNav={setActiveView} activeView={activeView} />

      <main className="flex-1 flex flex-col bg-gradient-to-b from-[#222222] to-[#121212] overflow-hidden relative">
        <header className="flex items-center justify-between p-4 sticky top-0 z-40 bg-black/20 backdrop-blur-sm">
          <div className="flex gap-4">
            <button className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-white cursor-not-allowed text-xs">
              {'<'}
            </button>
            <button className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center text-white cursor-not-allowed text-xs">
              {'>'}
            </button>
          </div>
          {!user ? (
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setActiveView('profile')}
                className="text-gray-400 hover:text-white font-bold transition-all text-sm px-4 py-2"
              >
                Regístrate
              </button>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                onClick={() => setActiveView('profile')}
                className="bg-white text-black px-6 py-2.5 rounded-full font-bold hover:bg-zinc-200 transition-all text-sm shadow-xl"
              >
                Iniciar Sesión
              </motion.button>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-black/40 p-1 pr-3 rounded-full cursor-pointer hover:bg-black/60 transition-colors" onClick={() => setActiveView('profile')}>
              <div className="w-7 h-7 bg-zinc-800 rounded-full flex items-center justify-center">
                <UserPlus size={14} className="text-gray-400" />
              </div>
              <span className="text-xs font-bold truncate max-w-[150px]">{user.email}</span>
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto px-6 pb-32">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              {activeView === 'home' && renderHome()}
              {activeView === 'profile' && renderProfile()}
              {activeView === 'search' && (
                <div className="flex flex-col items-center justify-center h-[60vh] opacity-30">
                  <Search size={64} className="mb-4" />
                  <p className="text-xl font-bold italic tracking-wider">Explora el ritmo latino</p>
                </div>
              )}
              {activeView === 'library' && (
                <div className="flex flex-col items-center justify-center h-[60vh] opacity-30">
                  <Library size={64} className="mb-4" />
                  <p className="text-xl font-bold italic tracking-wider">Tu música te espera</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <Player 
        currentSong={currentSong} 
        onNext={() => {
          if (recommendedSongs.length > 0) {
            handlePlay(recommendedSongs[0]);
          }
        }} 
        onPrev={() => {}} 
      />
    </div>
  );
}
