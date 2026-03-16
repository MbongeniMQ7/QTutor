'use client';

import { AuthProvider, useAuth } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  Sparkles,
  Code,
  CheckCircle2,
  PlusCircle,
  Settings,
  ClipboardCheck,
  Award
} from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, getCountFromServer } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import Image from 'next/image';

function DashboardContent() {
  const { user, profile, loading, signIn, signInError } = useAuth();
  const [stats, setStats] = useState({
    students: 0,
    exams: 0,
    graded: 0,
    avgGrade: 0
  });
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    // Fetch Stats
    const fetchStats = async () => {
      const studentsSnap = await getCountFromServer(query(collection(db, 'users'), where('role', '==', 'student')));
      const examsSnap = await getCountFromServer(query(collection(db, 'exams'), where('tutorId', '==', user.uid)));
      const submissionsSnap = await getCountFromServer(query(collection(db, 'studentSubmissions'), where('status', '==', 'graded')));
      
      setStats({
        students: studentsSnap.data().count,
        exams: examsSnap.data().count,
        graded: submissionsSnap.data().count,
        avgGrade: 0 // Placeholder for now
      });
    };
    fetchStats();

    // Fetch Recent Submissions
    const q = query(collection(db, 'studentSubmissions'), where('status', '==', 'graded'));
    const unsub = onSnapshot(q, (snapshot) => {
      const subs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentSubmissions(subs.slice(0, 5));
      
      // Calculate Avg Grade
      if (subs.length > 0) {
        const total = subs.reduce((acc, curr: any) => acc + (curr.grade || 0), 0);
        setStats(prev => ({ ...prev, avgGrade: Math.round(total / subs.length) }));
      }
    });

    return () => unsub();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center space-y-8"
        >
          <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center text-white mx-auto shadow-2xl shadow-primary/30 rotate-3">
            <Award size={48} />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              Strict AI <span className="text-primary">Grader</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg">
              Precision grading powered by advanced AI.
            </p>
          </div>
          <button 
            onClick={signIn}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary dark:hover:border-primary text-slate-900 dark:text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-xl shadow-slate-200/50 dark:shadow-none flex items-center justify-center gap-3 group active:scale-95"
          >
            <Image src="https://www.google.com/favicon.ico" alt="Google" width={20} height={20} className="w-5 h-5" />
            <span>Sign in with Google</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
          {signInError && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
              {signInError}
            </p>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto w-full">
          {/* Welcome Section */}
          <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                Welcome back, {profile?.displayName?.split(' ')[0] || 'Tutor'}! 👋
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Here&apos;s a summary of your strict AI grading sessions.
              </p>
            </div>
          </section>

          {/* Stats Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Students', value: stats.students, icon: Users, color: 'blue' },
              { label: 'Total Exams', value: stats.exams, icon: BookOpen, color: 'indigo' },
              { label: 'Avg. Grade', value: `${stats.avgGrade}%`, icon: TrendingUp, color: 'emerald' },
              { label: 'Graded Work', value: stats.graded, icon: CheckCircle2, color: 'orange' },
            ].map((stat, i) => (
              <motion.div 
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:scale-110 transition-transform">
                    <stat.icon size={24} />
                  </div>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.label}</p>
                <h3 className="text-2xl font-black mt-1">{stat.value}</h3>
              </motion.div>
            ))}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* AI Assistant Card */}
            <section className="lg:col-span-2 space-y-6">
              <div className="bg-gradient-to-br from-primary to-indigo-600 p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl shadow-primary/20">
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md w-fit px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    <Sparkles size={14} />
                    <span>AI Powered</span>
                  </div>
                  <h3 className="text-3xl font-black leading-tight max-w-md">
                    Strict AI Grading is ready.
                  </h3>
                  <p className="text-white/80 max-w-sm">
                    Upload your memo and student work to get precise, unbiased results in seconds.
                  </p>
                  <Link 
                    href="/exams"
                    className="inline-flex items-center gap-2 bg-white text-primary font-bold py-3 px-6 rounded-xl hover:bg-slate-50 transition-colors shadow-lg shadow-black/10 active:scale-95"
                  >
                    <ClipboardCheck size={20} />
                    <span>Manage Exams</span>
                  </Link>
                </div>
                <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="font-bold text-lg">Recent Graded Work</h3>
                  <Link href="/exams" className="text-primary text-sm font-bold hover:underline">View All</Link>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentSubmissions.map((sub, i) => (
                    <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500">
                          {sub.studentName?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-sm group-hover:text-primary transition-colors">{sub.studentName}</p>
                          <p className="text-xs text-slate-500">Grade: {sub.grade}%</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                          Graded
                        </span>
                      </div>
                    </div>
                  ))}
                  {recentSubmissions.length === 0 && (
                    <div className="p-8 text-center text-slate-500 text-sm">
                      No graded work yet.
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Sidebar Cards */}
            <section className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="font-bold text-lg mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'New Exam', icon: PlusCircle, href: '/exams' },
                    { label: 'Add Student', icon: Users, href: '/students' },
                    { label: 'Settings', icon: Settings, href: '/settings' },
                  ].map((action) => (
                    <Link 
                      key={action.label}
                      href={action.href}
                      className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-primary/50 hover:bg-primary/5 transition-all gap-2 group"
                    >
                      <action.icon size={20} className="text-slate-400 group-hover:text-primary transition-colors" />
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white">{action.label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  );
}
