'use client';

import { useState } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { useAI } from '@/hooks/use-ai';
import { ImageIcon, Wand2, Download, Loader2, Sparkles, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function ImageLabContent() {
  const { generateImage, loading } = useAI();
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    const imageUrl = await generateImage(prompt);
    if (imageUrl) {
      setResult(imageUrl);
    }
  };

  const downloadImage = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result;
    link.download = `devtutor-ai-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-8">
            <section className="space-y-2">
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                <ImageIcon className="text-primary" size={32} />
                AI Image Lab
              </h2>
              <p className="text-slate-500 dark:text-slate-400">
                Generate custom illustrations, diagrams, and visual aids for your courses using Gemini 3.1.
              </p>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Controls */}
              <section className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
                  <form onSubmit={handleGenerate} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Prompt</label>
                      <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Describe the image you want to create... (e.g., &quot;A futuristic classroom with holographic displays, 3D render, vibrant colors&quot;)"
                        className="w-full h-32 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-primary/50 transition-all outline-none resize-none"
                      />
                    </div>
                    
                    <button
                      type="submit"
                      disabled={!prompt.trim() || loading}
                      className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95"
                    >
                      {loading ? <Loader2 className="animate-spin" size={20} /> : <Wand2 size={20} />}
                      <span>{loading ? 'Generating...' : 'Generate Image'}</span>
                    </button>
                  </form>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Quick Styles</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {['3D Render', 'Minimalist', 'Oil Painting', 'Digital Art', 'Blueprint', 'Cyberpunk'].map((style) => (
                        <button
                          key={style}
                          onClick={() => setPrompt(prev => `${prev} ${style}`)}
                          className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-semibold hover:border-primary/50 hover:bg-primary/5 transition-all"
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-3xl border border-indigo-100 dark:border-indigo-800/50 flex gap-4">
                  <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm flex-shrink-0">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-indigo-900 dark:text-indigo-300">Pro Tip</h4>
                    <p className="text-sm text-indigo-700 dark:text-indigo-400/80 leading-relaxed">
                      Be specific about lighting, colors, and perspective to get the best results. Try adding &quot;high resolution&quot; or &quot;cinematic&quot; to your prompt.
                    </p>
                  </div>
                </div>
              </section>

              {/* Preview Area */}
              <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col min-h-[500px]">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                  <h3 className="font-bold text-sm">Preview</h3>
                  {result && (
                    <button 
                      onClick={downloadImage}
                      className="flex items-center gap-2 text-primary font-bold text-xs hover:underline"
                    >
                      <Download size={14} />
                      Download
                    </button>
                  )}
                </div>
                
                <div className="flex-1 flex items-center justify-center p-8 relative">
                  <AnimatePresence mode="wait">
                    {loading ? (
                      <motion.div 
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center gap-4 text-slate-400"
                      >
                        <div className="relative">
                          <div className="w-20 h-20 border-4 border-primary/20 rounded-full"></div>
                          <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0"></div>
                        </div>
                        <p className="font-bold animate-pulse">Gemini is painting...</p>
                      </motion.div>
                    ) : result ? (
                      <motion.div 
                        key="result"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full h-full flex flex-col items-center gap-4"
                      >
                        <div className="w-full aspect-square rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700">
                          <img src={result} alt="Generated" className="w-full h-full object-cover" />
                        </div>
                        <button 
                          onClick={() => setResult(null)}
                          className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors text-sm font-bold"
                        >
                          <RefreshCcw size={16} />
                          Start Over
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center gap-4 text-slate-300 dark:text-slate-700 text-center"
                      >
                        <ImageIcon size={80} strokeWidth={1} />
                        <p className="max-w-[200px] font-medium">Your masterpiece will appear here.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function ImageLabPage() {
  return (
    <AuthProvider>
      <ImageLabContent />
    </AuthProvider>
  );
}
