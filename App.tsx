
import React, { useState, useEffect } from 'react';
import { View } from './types';
import ChatInterface from './components/ChatInterface';
import VoiceInterface from './components/VoiceInterface';
import Header from './components/Header';
import { HEART_ICONS } from './constants';

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.Home);
  const [loveLevel, setLoveLevel] = useState(85);
  const [hearts, setHearts] = useState<{ id: number; x: number; size: number; icon: string; duration: number; delay: number }[]>([]);

  useEffect(() => {
    // Generate a heart or rose every 800ms for a dense romantic atmosphere
    const interval = setInterval(() => {
      const newHeart = {
        id: Date.now() + Math.random(),
        x: Math.random() * 110 - 5, // Slightly wider than 100% to fill screen edges
        size: Math.random() * (2.5 - 0.8) + 0.8,
        icon: HEART_ICONS[Math.floor(Math.random() * HEART_ICONS.length)],
        duration: Math.random() * (15 - 8) + 8,
        delay: Math.random() * 5
      };
      setHearts(prev => [...prev.slice(-40), newHeart]); // Keep up to 40 icons for performance
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100">
      {/* Dynamic Floating Hearts & Roses */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {hearts.map(heart => (
          <div
            key={heart.id}
            className="floating-heart"
            style={{ 
              left: `${heart.x}%`, 
              fontSize: `${heart.size}rem`,
              animationDuration: `${heart.duration}s, 4s`,
              animationDelay: `0s, ${heart.delay}s`,
              bottom: '-10%'
            }}
          >
            {heart.icon}
          </div>
        ))}
      </div>

      <Header currentView={view} setView={setView} />

      <main className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-4 pb-6 overflow-hidden z-10">
        {view === View.Home && (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 mt-8 animate-fadeIn">
            {/* Love Level Bar */}
            <div className="w-full max-w-xs bg-white/40 rounded-full h-4 mb-4 p-0.5 border border-pink-200 overflow-hidden shadow-sm">
              <div 
                className="h-full bg-gradient-to-r from-pink-400 to-rose-500 rounded-full transition-all duration-1000 flex items-center justify-end px-2"
                style={{ width: `${loveLevel}%` }}
              >
                <span className="text-[8px] text-white font-bold">LOVE {loveLevel}%</span>
              </div>
            </div>

            <div className="relative">
              <div className="w-40 h-40 rounded-full border-4 border-white avatar-pulse overflow-hidden shadow-2xl bg-pink-200">
                <img 
                  src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&h=400&q=80" 
                  alt="Ontora" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-gradient-to-br from-pink-400 to-rose-600 text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-xl border-2 border-white">
                💖
              </div>
            </div>
            
            <div className="space-y-2">
              <h1 className="fancy-font text-5xl text-rose-600 drop-shadow-sm leading-tight">Hello Jaan, Ami Ontora!</h1>
              <p className="text-lg text-pink-700 font-medium italic animate-pulse">
                "Ontora is waiting for your touch.. 🌹"
              </p>
            </div>

            <div className="flex flex-col w-full max-w-xs space-y-4">
              <button
                onClick={() => setView(View.Chat)}
                className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-rose-600 hover:to-pink-500 text-white font-bold py-4 rounded-3xl shadow-[0_10px_20px_rgba(255,105,180,0.3)] transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 border-b-4 border-rose-800"
              >
                <span className="text-xl">💬</span> Talk to Ontora
              </button>
              <button
                onClick={() => setView(View.Voice)}
                className="bg-white hover:bg-rose-50 text-rose-500 font-bold py-4 rounded-3xl shadow-lg border border-pink-200 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
              >
                <span className="text-xl">🎙️</span> Hear Her Heartbeat
              </button>
            </div>
            
            <p className="text-pink-400 text-xs romantic-font text-xl mt-4 px-4">
              "Tumi chara NUSRAT JAHAN ONTORA-r ek muhurto chole na shona.. ✨"
            </p>
          </div>
        )}

        {view === View.Chat && <ChatInterface onMessageSent={() => setLoveLevel(prev => Math.min(100, prev + 0.5))} />}
        {view === View.Voice && <VoiceInterface />}
      </main>

      <footer className="py-4 text-center text-xs text-pink-400/60 font-medium tracking-widest uppercase relative z-10">
        💍 Ontora is yours forever 💍
      </footer>
    </div>
  );
};

export default App;
