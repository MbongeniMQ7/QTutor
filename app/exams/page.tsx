'use client';

import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { 
  FileText, 
  Plus, 
  Search, 
  Trash2, 
  ChevronRight, 
  BookOpen, 
  ClipboardCheck,
  Upload,
  X,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import Link from 'next/link';

function ExamsContent() {
  const { user, profile } = useAuth();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newExam, setNewExam] = useState({ title: '', questionPaper: '', memo: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'exams'), where('tutorId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const examList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setExams(examList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExam.title || !newExam.questionPaper || !newExam.memo || !user) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'exams'), {
        ...newExam,
        tutorId: user.uid,
        createdAt: serverTimestamp()
      });
      setNewExam({ title: '', questionPaper: '', memo: '' });
      setShowAddModal(false);
    } catch (error) {
      console.error("Error creating exam:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!confirm("Are you sure you want to delete this exam and all associated data?")) return;
    try {
      await deleteDoc(doc(db, 'exams', id));
    } catch (error) {
      console.error("Error deleting exam:", error);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-8">
            <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                  <BookOpen className="text-primary" size={32} />
                  Exam Management
                </h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Upload question papers and memos to set up strict AI grading sessions.
                </p>
              </div>
              <button 
                onClick={() => setShowAddModal(true)}
                className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-2xl transition-all shadow-xl shadow-primary/20 flex items-center gap-2 active:scale-95"
              >
                <Plus size={18} />
                <span>New Exam Setup</span>
              </button>
            </section>

            {/* Exam List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exams.map((exam) => (
                <motion.div 
                  key={exam.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl transition-all group relative"
                >
                  <button 
                    onClick={() => handleDeleteExam(exam.id)}
                    className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <FileText size={24} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{exam.title}</h3>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CheckCircle2 size={14} className="text-emerald-500" />
                      <span>Question Paper Uploaded</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CheckCircle2 size={14} className="text-emerald-500" />
                      <span>Memo Uploaded</span>
                    </div>
                  </div>
                  <Link 
                    href={`/exams/${exam.id}`}
                    className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-primary hover:text-white text-slate-900 dark:text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <ClipboardCheck size={18} />
                    Grade Students
                  </Link>
                </motion.div>
              ))}

              {exams.length === 0 && !loading && (
                <div className="col-span-full py-20 text-center space-y-4">
                  <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
                    <BookOpen size={40} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold">No exams yet</h3>
                    <p className="text-slate-500">Create your first exam setup to start grading students.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Add Exam Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] p-8 w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black">New Exam Setup</h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreateExam} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Exam Title</label>
                  <input 
                    type="text" 
                    required
                    value={newExam.title}
                    onChange={(e) => setNewExam({...newExam, title: e.target.value})}
                    placeholder="e.g. Mathematics Grade 12 Final"
                    className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/50 transition-all"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Question Paper Content</label>
                    <textarea 
                      required
                      value={newExam.questionPaper}
                      onChange={(e) => setNewExam({...newExam, questionPaper: e.target.value})}
                      placeholder="Paste the full text of the question paper here..."
                      className="w-full h-64 bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/50 transition-all resize-none text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Memorandum (Memo) Content</label>
                    <textarea 
                      required
                      value={newExam.memo}
                      onChange={(e) => setNewExam({...newExam, memo: e.target.value})}
                      placeholder="Paste the full text of the memo/answer key here..."
                      className="w-full h-64 bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/50 transition-all resize-none text-sm font-mono"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary/20 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                  <span>Create Exam & Save Materials</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ExamsPage() {
  return (
    <AuthProvider>
      <ExamsContent />
    </AuthProvider>
  );
}
