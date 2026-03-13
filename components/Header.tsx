'use client';

import { Bell, Search, Menu, Sun, Moon, X, Info, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from './AuthProvider';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';

export function Header() {
  const { profile } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const notifications = [
    { id: 1, title: 'New Submission', message: 'Alex Johnson submitted React Hooks Exercise', time: '2m ago', type: 'info' },
    { id: 2, title: 'Course Published', message: 'Advanced Node.js is now live', time: '1h ago', type: 'success' },
    { id: 3, title: 'System Update', message: 'DevTutor Pro v2.1 is now available', time: '5h ago', type: 'info' },
  ];

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 flex items-center justify-between px-6">
      <div className="flex items-center gap-4 flex-1">
        <button className="lg:hidden text-slate-600 dark:text-slate-400">
          <Menu size={24} />
        </button>
        <div className="relative max-w-md w-full hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses, students, or help..." 
            className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-xl py-2 pl-10 pr-4 focus:ring-2 focus:ring-primary/50 transition-all text-sm"
          />
          {searchQuery && (
            <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 z-50">
              <p className="text-xs font-bold text-slate-400 uppercase mb-2">Quick Results</p>
              <div className="space-y-2">
                <Link href="/courses" className="block p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-sm font-medium">
                  Search for &quot;{searchQuery}&quot; in Courses
                </Link>
                <Link href="/students" className="block p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-sm font-medium">
                  Search for &quot;{searchQuery}&quot; in Students
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 relative"
          >
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
          </button>

          <AnimatePresence>
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[24px] shadow-2xl z-50 overflow-hidden"
                >
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <h3 className="font-bold">Notifications</h3>
                    <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border-b border-slate-50 dark:border-slate-800 last:border-0">
                        <div className="flex gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            n.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'
                          }`}>
                            {n.type === 'success' ? <CheckCircle2 size={16} /> : <Info size={16} />}
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-bold">{n.title}</p>
                            <p className="text-xs text-slate-500">{n.message}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 text-center">
                    <button className="text-xs font-bold text-primary hover:underline">View All Notifications</button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <div className="h-8 w-px bg-slate-200 dark:border-slate-800 mx-2 hidden sm:block"></div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold">{profile?.displayName || 'User'}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Online</p>
          </div>
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-primary/20 relative">
            <Image 
              src={profile?.photoURL || `https://picsum.photos/seed/${profile?.uid}/100/100`} 
              alt="Avatar" 
              fill
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
