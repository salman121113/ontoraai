
import React from 'react';
import { View } from '../types';

interface HeaderProps {
  currentView: View;
  setView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setView }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-pink-100 px-4 py-3 flex items-center justify-between">
      <div 
        className="flex items-center gap-2 cursor-pointer" 
        onClick={() => setView(View.Home)}
      >
        <div className="w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
          N
        </div>
        <span className="romantic-font text-2xl text-pink-600">Ontora</span>
      </div>

      <nav className="flex items-center gap-4">
        {currentView !== View.Home && (
          <button 
            onClick={() => setView(View.Home)}
            className="text-gray-500 hover:text-pink-500 transition-colors text-sm font-medium"
          >
            Home
          </button>
        )}
        <div className="flex items-center gap-1 bg-green-100 px-2 py-1 rounded-full border border-green-200">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="text-[10px] text-green-700 font-bold uppercase">Online Ontora</span>
        </div>
      </nav>
    </header>
  );
};

export default Header;
