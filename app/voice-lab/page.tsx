'use client';

import { useState, useRef, useEffect } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, Loader2, Play, Square, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

function VoiceLabContent() {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startSession = async () => {
    if (!API_KEY) {
      setError("Gemini API key is missing");
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: API_KEY });
      
      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "You are a helpful AI tutor. Engage in a natural voice conversation about programming and education.",
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            startAudioCapture();
          },
          onmessage: async (message: LiveServerMessage) => {
            const data = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (data) {
              playAudio(data);
            }
            if (message.serverContent?.interrupted) {
              // Stop current playback
              stopPlayback();
            }
          },
          onclose: () => {
            setIsConnected(false);
            stopAudioCapture();
          },
          onerror: (err) => {
            console.error("Live API Error:", err);
            setError("Connection error occurred.");
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      setError(err.message);
      console.error("Failed to connect:", err);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    setIsConnected(false);
    stopAudioCapture();
  };

  const startAudioCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        // Convert to 16-bit PCM
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
        }
        
        const bytes = new Uint8Array(pcmData.buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64Data = btoa(binary);
        
        if (sessionRef.current) {
          sessionRef.current.sendRealtimeInput({
            media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
          });
        }
      };

      source.connect(processor);
      processor.connect(audioContext.destination);
      setIsRecording(true);
    } catch (err) {
      console.error("Audio capture error:", err);
      setError("Microphone access denied.");
    }
  };

  const stopAudioCapture = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  };

  const playAudio = (base64Data: string) => {
    // Basic playback logic (simplified for demo)
    const audio = new Audio(`data:audio/wav;base64,${base64Data}`);
    audio.play();
  };

  const stopPlayback = () => {
    // Logic to stop current audio playback
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            <section className="text-center space-y-4">
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-primary/5">
                <Mic size={40} />
              </div>
              <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                AI Voice Lab
              </h2>
              <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
                Experience real-time, low-latency voice conversations with DevTutor AI. Perfect for practicing interviews or oral exams.
              </p>
            </section>

            <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-2xl p-8 lg:p-12 text-center space-y-8 relative overflow-hidden">
              {/* Visualizer Placeholder */}
              <div className="h-48 flex items-center justify-center gap-1">
                {isRecording ? (
                  Array.from({ length: 20 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ 
                        height: [20, 40 + (i % 5) * 15, 20],
                      }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 0.8 + (i % 3) * 0.2,
                        ease: "easeInOut"
                      }}
                      className="w-1.5 bg-primary rounded-full"
                    ></motion.div>
                  ))
                ) : (
                  <div className="flex items-center gap-1 opacity-20">
                    {Array.from({ length: 20 }).map((_, i) => (
                      <div key={i} className="w-1.5 h-4 bg-slate-400 rounded-full"></div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div className="flex flex-col items-center gap-4">
                  <button
                    onClick={isConnected ? stopSession : startSession}
                    className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl ${
                      isConnected 
                        ? 'bg-red-500 text-white hover:bg-red-600 scale-110' 
                        : 'bg-primary text-white hover:bg-primary/90 hover:scale-105'
                    }`}
                  >
                    {isConnected ? <Square size={32} /> : <Play size={32} className="ml-1" />}
                  </button>
                  <p className="font-bold text-sm uppercase tracking-widest text-slate-400">
                    {isConnected ? 'Connected • Tap to Stop' : 'Tap to Start Conversation'}
                  </p>
                </div>

                {error && (
                  <p className="text-red-500 text-sm font-medium bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-xl inline-block">
                    {error}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase">Latency</p>
                  <p className="font-black text-lg">~120ms</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase">Model</p>
                  <p className="font-black text-lg">Gemini 2.5</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase">Voice</p>
                  <p className="font-black text-lg">Zephyr</p>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-indigo-500 to-primary opacity-20"></div>
            </div>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 p-6 rounded-3xl text-white space-y-4">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-primary">
                  <Activity size={20} />
                </div>
                <h3 className="font-bold">Natural Interaction</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  The Live API allows for interruptions and natural flow, just like talking to a real person.
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Sparkles size={20} />
                </div>
                <h3 className="font-bold">Multimodal Context</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Coming soon: Share your screen or camera to get visual feedback on your work while you talk.
                </p>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function VoiceLabPage() {
  return (
    <AuthProvider>
      <VoiceLabContent />
    </AuthProvider>
  );
}
