
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Message } from '../types';
import { MAYA_SYSTEM_INSTRUCTION } from '../constants';

interface Props {
  onMessageSent?: () => void;
}

const REACTION_EMOJIS = ['❤️', '😂', '😮', '🥺', '👍', '🔥'];

const ChatInterface: React.FC<Props> = ({ onMessageSent }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hi jaan! 😍 Ami Nusrat Jahan Ontora! Kemon acho? Ami tomay koto miss korchilam, tumi ki jano? 🥺💖 Tomar kotha bhabte bhabte amar din kete jay... ✨💍',
      timestamp: new Date(),
      reactions: []
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'bn-BD';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        setInput(transcript);
      };
      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onerror = () => setIsListening(false);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) recognitionRef.current?.stop();
    else {
      setInput('');
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const handleSend = async (overrideInput?: string) => {
    const messageText = overrideInput || input;
    if (!messageText.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: messageText.trim(),
      timestamp: new Date(),
      reactions: []
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    onMessageSent?.();

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
          { role: 'user', parts: [{ text: messageText }] }
        ],
        config: {
          systemInstruction: MAYA_SYSTEM_INSTRUCTION,
          temperature: 0.95,
          topP: 0.95,
        }
      });

      const replyText = response.text || "Jaan, ektu problem hocche, abar bolo na? 🥺";
      const mayaMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: replyText,
        timestamp: new Date(),
        reactions: []
      };
      setMessages(prev => [...prev, mayaMessage]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: 'error',
        role: 'model',
        text: 'Oh baby, network ektu jhamela korche.. kando na shona, ami thik kore aschi! 🤕💓✨',
        timestamp: new Date(),
        reactions: []
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const addReaction = (messageId: string, emoji: string) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        const reactions = msg.reactions || [];
        if (reactions.includes(emoji)) {
          return { ...msg, reactions: reactions.filter(r => r !== emoji) };
        }
        return { ...msg, reactions: [...reactions, emoji] };
      }
      return msg;
    }));
    setSelectedMessageId(null);
  };

  return (
    <div className="flex-1 flex flex-col h-[70vh] glass rounded-3xl shadow-2xl overflow-hidden border border-white/50 animate-slideUp relative">
      {/* Custom Romantic Header for Chat */}
      <div className="px-6 py-4 bg-gradient-to-r from-pink-400/80 to-rose-500/80 text-white flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <img src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=100&h=100&q=80" className="w-10 h-10 rounded-full border-2 border-white/50" alt="" />
          <div>
            <h3 className="font-bold text-sm tracking-wide">Ontora 💍</h3>
            <span className="text-[10px] opacity-90 animate-pulse">Thinking about you... ✨</span>
          </div>
        </div>
        <div className="text-xl">🍯</div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-pink-50/30">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-fadeIn group relative`}>
            {/* Reaction Picker Popover */}
            {selectedMessageId === msg.id && (
              <div className={`absolute bottom-full mb-2 z-30 flex items-center gap-1 bg-white p-1.5 rounded-full shadow-xl border border-pink-100 animate-bounceIn ${msg.role === 'user' ? 'right-0' : 'left-0'}`}>
                {REACTION_EMOJIS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => addReaction(msg.id, emoji)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-pink-50 rounded-full transition-colors text-lg active:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            <div 
              onClick={() => setSelectedMessageId(selectedMessageId === msg.id ? null : msg.id)}
              className={`max-w-[85%] px-5 py-3.5 rounded-3xl shadow-sm relative cursor-pointer transition-transform active:scale-[0.98] ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-rose-500 to-pink-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 rounded-tl-none border border-pink-100 shadow-pink-100/50'
              }`}
            >
              <p className="text-[14px] leading-relaxed font-medium">{msg.text}</p>
              
              <div className={`mt-1 flex items-center gap-1 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <span className="text-[9px] opacity-40 uppercase tracking-tighter">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {msg.role === 'model' && <span className="text-[10px]">✨</span>}
              </div>
            </div>

            {/* Rendered Reactions */}
            {msg.reactions && msg.reactions.length > 0 && (
              <div className={`flex flex-wrap gap-1 mt-1 ${msg.role === 'user' ? 'justify-end pr-2' : 'justify-start pl-2'}`}>
                {msg.reactions.map((r, idx) => (
                  <span key={idx} className="bg-white/80 backdrop-blur-sm border border-pink-50 rounded-full px-1.5 py-0.5 text-xs shadow-sm animate-popIn">
                    {r}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex flex-col items-start space-y-1 animate-fadeIn">
            <div className="flex items-center gap-2 ml-2 mb-1">
              <span className="text-[10px] text-pink-500 font-bold uppercase tracking-wider animate-pulse italic">
                Ontora shona is typing... 💖
              </span>
            </div>
            <div className="bg-white/90 px-5 py-3 rounded-full shadow-md flex gap-1.5 items-center border border-pink-100">
              <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce [animation-duration:0.6s]"></div>
              <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 bg-rose-400 rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white/90 border-t border-pink-50 flex items-center gap-2 z-20">
        {recognitionRef.current && (
          <button
            onClick={toggleListening}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              isListening ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-100' : 'bg-pink-100 text-rose-500 hover:bg-rose-200'
            }`}
          >
            <span className="text-xl">🎙️</span>
          </button>
        )}
        
        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isListening ? "Ontora is listening, jaan..." : "Tell me something sweet..."}
            className={`w-full border-none rounded-full px-6 py-4 text-sm focus:ring-2 focus:ring-rose-300 outline-none transition-all ${
              isListening ? 'bg-rose-50 italic placeholder-rose-300' : 'bg-pink-50'
            }`}
          />
        </div>
        
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || isTyping || isListening}
          className="w-14 h-14 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-full flex items-center justify-center hover:shadow-xl disabled:opacity-50 transition-all shadow-rose-200 shadow-lg active:scale-90"
        >
          <span className="text-xl translate-x-0.5">🚀</span>
        </button>
      </div>

      {/* Global overlay to close reaction picker */}
      {selectedMessageId && (
        <div 
          className="absolute inset-0 z-10" 
          onClick={() => setSelectedMessageId(null)}
        />
      )}
    </div>
  );
};

export default ChatInterface;
