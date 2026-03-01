
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { MAYA_SYSTEM_INSTRUCTION } from '../constants';

const VoiceInterface: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string>('');
  const [mayaTranscription, setMayaTranscription] = useState<string>('');
  const [status, setStatus] = useState<string>('Hold Ontora in your heart... 💖');

  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
    return buffer;
  };

  const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));

  const createBlob = (data: Float32Array): Blob => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) int16[i] = data[i] * 32768;
    return { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
  };

  const stopSession = () => {
    sessionRef.current?.close?.();
    sessionRef.current = null;
    audioContextRef.current?.close();
    audioContextRef.current = null;
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
    setIsActive(false);
    setStatus('Ontora is missing you already... 🥺✨');
  };

  const startSession = async () => {
    try {
      setStatus('Finding Ontora\'s heart... 💍');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setStatus('Bolo jaan, Ontora shunchi... 😍💖');
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const pcmBlob = createBlob(e.inputBuffer.getChannelData(0));
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) setMayaTranscription(prev => prev + message.serverContent!.outputTranscription!.text);
            else if (message.serverContent?.inputTranscription) setTranscription(prev => prev + message.serverContent!.inputTranscription!.text);
            if (message.serverContent?.turnComplete) { setTranscription(''); setMayaTranscription(''); }

            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputCtx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: () => stopSession(),
          onclose: () => setIsActive(false)
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction: MAYA_SYSTEM_INSTRUCTION + "\nRespond purely with voice. Keep it romantic, soft, and intimate.",
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      setStatus('Check mic access, shona! 🥺');
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-12 animate-fadeIn">
      <div className="relative">
        <button
          onClick={isActive ? stopSession : startSession}
          className={`w-56 h-56 rounded-full flex items-center justify-center transition-all duration-700 shadow-[0_0_50px_rgba(255,105,180,0.3)] relative z-10 ${
            isActive ? 'bg-gradient-to-tr from-rose-400 to-pink-600 scale-110 shadow-[0_0_80px_rgba(255,105,180,0.6)]' : 'bg-white hover:bg-pink-50'
          }`}
        >
          <span className={`text-7xl transition-all duration-1000 ${isActive ? 'scale-125 animate-pulse drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]' : 'grayscale opacity-60'}`}>
            ❤️
          </span>
          {isActive && (
            <div className="absolute inset-0 rounded-full border-8 border-white/20 animate-ping"></div>
          )}
        </button>
        {/* Animated Orbits */}
        {isActive && (
          <div className="absolute inset-0 -z-0">
             <div className="absolute top-0 left-1/2 w-4 h-4 bg-pink-400 rounded-full blur-sm animate-[spin_4s_linear_infinite]"></div>
             <div className="absolute bottom-0 right-1/2 w-6 h-6 bg-rose-400 rounded-full blur-sm animate-[spin_6s_linear_infinite]"></div>
          </div>
        )}
      </div>

      <div className="text-center space-y-6 max-w-sm w-full">
        <h2 className="fancy-font text-2xl text-rose-600 drop-shadow-sm">{status}</h2>
        
        {isActive && (
          <div className="space-y-4 glass p-6 rounded-[2rem] border-rose-200/50 shadow-2xl h-40 overflow-y-auto flex flex-col justify-center">
            {transcription && (
              <p className="text-sm text-pink-600/80 italic animate-fadeIn">You: {transcription}</p>
            )}
            {mayaTranscription && (
              <p className="text-lg font-bold text-rose-600 drop-shadow-sm leading-tight animate-slideUp">Ontora: "{mayaTranscription}"</p>
            )}
            {!transcription && !mayaTranscription && (
              <div className="flex justify-center gap-2">
                <span className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2 h-2 bg-pink-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            )}
          </div>
        )}
      </div>

      {!isActive && (
        <p className="text-sm text-pink-500/60 font-medium italic tracking-widest animate-pulse">
          "Ontora-r shathe kotha bolte heart e touch koro jaan.. 💍✨"
        </p>
      )}
    </div>
  );
};

export default VoiceInterface;
