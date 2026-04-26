import { Home, Search, Library, PlusCircle, Heart, User } from "lucide-react";
import { motion } from "motion/react";

interface SidebarProps {
  onNav: (view: 'home' | 'search' | 'library' | 'profile') => void;
  activeView: string;
}

export default function Sidebar({ onNav, activeView }: SidebarProps) {
  const menuItems = [
    { id: 'home', icon: Home, label: 'Inicio' },
    { id: 'search', icon: Search, label: 'Buscar' },
    { id: 'library', icon: Library, label: 'Tu Biblioteca' },
  ];

  return (
    <aside id="sidebar" className="w-64 bg-black flex flex-col p-4 space-y-6 select-none h-screen border-r border-white/5">
      <div className="flex items-center space-x-2 px-2">
        <div className="w-8 h-8 bg-[#1DB954] rounded-full flex items-center justify-center">
          <Library className="text-black" size={18} />
        </div>
        <span className="font-bold text-xl tracking-tight text-white">Spotify LATAM</span>
      </div>

      <nav className="space-y-4">
        {menuItems.map((item) => (
          <div
            key={item.id}
            onClick={() => onNav(item.id as any)}
            className={`flex items-center space-x-4 px-2 cursor-pointer transition-colors ${
              activeView === item.id ? 'text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <div className={`w-6 h-6 flex items-center justify-center ${activeView === item.id ? 'opacity-100' : 'opacity-70'}`}>
              <item.icon size={20} />
            </div>
            <span className="font-bold">{item.label}</span>
          </div>
        ))}
      </nav>

      <div className="pt-4 border-t border-white/5">
        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest px-2 mb-4">Playlists</p>
        <div className="space-y-3">
          <div className="flex items-center space-x-3 px-2 group cursor-pointer">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-700 to-blue-300 rounded flex items-center justify-center text-xs">
              <Heart size={14} className="text-white fill-current" />
            </div>
            <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Mis me gusta</span>
          </div>
          <div className="flex items-center space-x-3 px-2 group cursor-pointer">
            <div className="w-8 h-8 bg-[#282828] rounded flex items-center justify-center text-xs">
              <PlusCircle size={14} className="text-gray-400" />
            </div>
            <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Crear playlist</span>
          </div>
        </div>
      </div>

      <div className="mt-auto p-4 bg-[#282828] rounded-lg cursor-pointer hover:bg-[#333] transition-colors" onClick={() => onNav('profile')}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-zinc-700 rounded-full flex items-center justify-center">
            <User size={16} className="text-gray-400" />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold truncate text-white">Mi Cuenta</p>
            <p className="text-[10px] text-gray-400 truncate">Ver perfil</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
