'use client';

import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  HelpCircle,
  Camera,
  Save,
  Trash2,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

function SettingsContent() {
  const { profile, logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setBio(profile.bio || '');
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        bio,
        updatedAt: new Date().toISOString()
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'language', label: 'Language', icon: Globe },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-8">
            <section className="space-y-1">
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                <SettingsIcon className="text-primary" size={32} />
                Settings
              </h2>
              <p className="text-slate-500 dark:text-slate-400">
                Manage your account preferences and application settings.
              </p>
            </section>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* Tabs Sidebar */}
              <aside className="lg:w-64 flex-shrink-0">
                <nav className="space-y-1">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
                        activeTab === tab.id 
                          ? 'bg-primary text-white shadow-lg shadow-primary/20 font-bold' 
                          : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-800'
                      }`}
                    >
                      <tab.icon size={20} />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </nav>
              </aside>

              {/* Settings Form */}
              <section className="flex-1 bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative">
                <AnimatePresence>
                  {showSuccess && (
                    <motion.div 
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="absolute top-4 right-4 bg-emerald-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg z-10"
                    >
                      <CheckCircle2 size={18} />
                      <span className="text-sm font-bold">Profile updated successfully!</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="p-8 space-y-8">
                  {activeTab === 'profile' && (
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-8"
                    >
                      <div className="flex flex-col sm:flex-row items-center gap-8">
                        <div className="relative group">
                          <div className="w-32 h-32 rounded-[40px] overflow-hidden border-4 border-slate-100 dark:border-slate-800 shadow-xl">
                            <img 
                              src={profile?.photoURL || `https://picsum.photos/seed/${profile?.uid}/200/200`} 
                              alt="Profile" 
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-lg hover:scale-110 transition-transform active:scale-95">
                            <Camera size={20} />
                          </button>
                        </div>
                        <div className="text-center sm:text-left space-y-1">
                          <h3 className="text-2xl font-black">{profile?.displayName || 'User'}</h3>
                          <p className="text-slate-500 dark:text-slate-400 font-medium">{profile?.email}</p>
                          <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mt-2">
                            {profile?.role || 'Student'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                          <input 
                            type="text" 
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl py-3 px-4 text-sm focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                          <input 
                            type="email" 
                            value={profile?.email || ''}
                            disabled
                            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl py-3 px-4 text-sm text-slate-400 cursor-not-allowed"
                          />
                        </div>
                        <div className="space-y-2 lg:col-span-2">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bio</label>
                          <textarea 
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell us about yourself..."
                            className="w-full h-32 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl py-3 px-4 text-sm focus:ring-2 focus:ring-primary/50 transition-all outline-none resize-none"
                          />
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <button 
                          onClick={logout}
                          className="flex items-center gap-2 text-red-500 font-bold text-sm hover:underline"
                        >
                          <Trash2 size={18} />
                          Sign Out
                        </button>
                        <button 
                          onClick={handleSave}
                          disabled={saving}
                          className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-2xl transition-all shadow-xl shadow-primary/20 flex items-center gap-2 active:scale-95 disabled:opacity-50"
                        >
                          {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {activeTab !== 'profile' && (
                    <div className="h-96 flex flex-col items-center justify-center text-center space-y-4 opacity-30">
                      <HelpCircle size={64} />
                      <div>
                        <p className="font-bold text-xl">Coming Soon</p>
                        <p className="text-sm">This settings module is currently under development.</p>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AuthProvider>
      <SettingsContent />
    </AuthProvider>
  );
}
