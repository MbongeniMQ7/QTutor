'use client';

import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { useAI } from '@/hooks/use-ai';
import { 
  FileText, 
  Code, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles,
  History,
  ChevronRight,
  User as UserIcon,
  Filter,
  MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, onSnapshot, orderBy, updateDoc, doc } from 'firebase/firestore';
import Markdown from 'react-markdown';

function AssignmentsContent() {
  const { user, profile } = useAuth();
  const isTutor = profile?.role === 'tutor' || profile?.role === 'admin';
  const { analyzeCode, loading: aiLoading } = useAI();
  const [code, setCode] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('React Hooks Exercise');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [activeSubmission, setActiveSubmission] = useState<any>(null);
  const [manualFeedback, setManualFeedback] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);

  useEffect(() => {
    if (!user) return;

    let q;
    if (isTutor) {
      // Tutors see all submissions
      q = query(
        collection(db, 'submissions'),
        orderBy('submittedAt', 'desc')
      );
    } else {
      // Students see only their own
      q = query(
        collection(db, 'submissions'),
        where('studentId', '==', user.uid),
        orderBy('submittedAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const subs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSubmissions(subs);
    });

    return () => unsubscribe();
  }, [user, isTutor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || aiLoading || !user) return;

    try {
      // 1. Get AI Feedback
      const feedback = await analyzeCode(code);

      // 2. Save to Firestore
      await addDoc(collection(db, 'submissions'), {
        studentId: user.uid,
        studentName: user.displayName || profile?.displayName || 'Anonymous Student',
        courseId: 'react-101', // Mock course ID
        assignmentTitle,
        code,
        status: 'graded',
        feedback: feedback || 'AI was unable to generate feedback at this time.',
        submittedAt: new Date().toISOString(),
      });

      setCode('');
    } catch (error) {
      console.error("Submission error:", error);
    }
  };

  const handleSaveManualFeedback = async () => {
    if (!activeSubmission || !manualFeedback.trim()) return;
    setSavingFeedback(true);
    try {
      await updateDoc(doc(db, 'submissions', activeSubmission.id), {
        tutorFeedback: manualFeedback,
        gradedBy: user?.uid,
        gradedAt: new Date().toISOString()
      });
      setManualFeedback('');
      // Update local state if needed, but onSnapshot will handle it
    } catch (error) {
      console.error("Error saving feedback:", error);
    } finally {
      setSavingFeedback(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-8">
            <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                  <FileText className="text-primary" size={32} />
                  {isTutor ? 'Submission Manager' : 'Assignments'}
                </h2>
                <p className="text-slate-500 dark:text-slate-400">
                  {isTutor 
                    ? 'Review student submissions and provide expert feedback.' 
                    : 'Submit your code and get instant AI-powered feedback.'}
                </p>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Area */}
              <section className="lg:col-span-2 space-y-6">
                {!isTutor && (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                          <Code size={18} />
                        </div>
                        <span className="font-bold text-sm">Code Submission</span>
                      </div>
                      <select 
                        value={assignmentTitle}
                        onChange={(e) => setAssignmentTitle(e.target.value)}
                        className="bg-transparent text-xs font-bold text-slate-500 outline-none border-none focus:ring-0"
                      >
                        <option>React Hooks Exercise</option>
                        <option>Node.js API Design</option>
                        <option>CSS Grid Layout</option>
                      </select>
                    </div>
                    
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                      <div className="relative font-mono text-sm">
                        <textarea
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          placeholder="// Paste your code here..."
                          className="w-full h-96 bg-slate-950 text-emerald-400 p-6 rounded-2xl outline-none resize-none border-4 border-slate-800 focus:border-primary/50 transition-all"
                        />
                        <div className="absolute top-4 right-4 text-slate-700 pointer-events-none">
                          JS
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <AlertCircle size={14} />
                          <span>AI will analyze your code for best practices.</span>
                        </div>
                        <button
                          type="submit"
                          disabled={!code.trim() || aiLoading}
                          className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50 active:scale-95"
                        >
                          {aiLoading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                          <span>{aiLoading ? 'Analyzing...' : 'Submit & Grade'}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {isTutor && !activeSubmission && (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-3xl flex items-center justify-center mx-auto">
                      <FileText size={40} />
                    </div>
                    <h3 className="text-xl font-bold">Select a submission to review</h3>
                    <p className="text-slate-500 max-w-xs mx-auto">Choose a student submission from the history list to view their code and AI feedback.</p>
                  </div>
                )}

                {/* Feedback Display */}
                <AnimatePresence mode="wait">
                  {activeSubmission && (
                    <motion.div
                      key={activeSubmission.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="space-y-6"
                    >
                      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-emerald-50/50 dark:bg-emerald-900/10 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center">
                              <Sparkles size={20} />
                            </div>
                            <div>
                              <h3 className="font-bold text-sm">
                                {isTutor ? `${activeSubmission.studentName}'s Submission` : 'AI Feedback'}
                              </h3>
                              <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">
                                {activeSubmission.assignmentTitle}
                              </p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setActiveSubmission(null)}
                            className="text-slate-400 hover:text-slate-600 text-sm font-bold"
                          >
                            Close
                          </button>
                        </div>

                        {isTutor && (
                          <div className="p-6 bg-slate-950 font-mono text-xs overflow-x-auto max-h-60">
                            <pre className="text-emerald-400"><code>{activeSubmission.code}</code></pre>
                          </div>
                        )}

                        <div className="p-8 prose prose-slate dark:prose-invert max-w-none">
                          <div className="markdown-body">
                            <Markdown>{activeSubmission.feedback}</Markdown>
                          </div>
                        </div>

                        {activeSubmission.tutorFeedback && (
                          <div className="p-8 bg-primary/5 border-t border-primary/10">
                            <h4 className="font-bold text-primary mb-2 flex items-center gap-2">
                              <UserIcon size={16} />
                              Tutor Feedback
                            </h4>
                            <p className="text-sm text-slate-700 dark:text-slate-300 italic">
                              &quot;{activeSubmission.tutorFeedback}&quot;
                            </p>
                          </div>
                        )}
                      </div>

                      {isTutor && (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
                          <h3 className="font-bold flex items-center gap-2">
                            <MessageCircle size={18} className="text-primary" />
                            Add Expert Comments
                          </h3>
                          <textarea 
                            value={manualFeedback}
                            onChange={(e) => setManualFeedback(e.target.value)}
                            placeholder="Provide additional guidance or corrections..."
                            className="w-full h-32 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                          />
                          <div className="flex justify-end">
                            <button 
                              onClick={handleSaveManualFeedback}
                              disabled={!manualFeedback.trim() || savingFeedback}
                              className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center gap-2 disabled:opacity-50 active:scale-95"
                            >
                              {savingFeedback ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                              <span>Save Feedback</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* History Sidebar */}
              <section className="space-y-6 h-fit sticky top-8">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <History size={18} className="text-slate-400" />
                      <h3 className="font-bold text-lg">{isTutor ? 'Submissions' : 'History'}</h3>
                    </div>
                    {isTutor && (
                      <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                        <Filter size={16} />
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                    {submissions.length === 0 ? (
                      <div className="text-center py-8 opacity-30">
                        <FileText size={40} className="mx-auto mb-2" />
                        <p className="text-sm font-bold">No submissions yet</p>
                      </div>
                    ) : (
                      submissions.map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => setActiveSubmission(sub)}
                          className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between group ${
                            activeSubmission?.id === sub.id 
                              ? 'bg-primary/5 border-primary/30' 
                              : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700 hover:border-primary/20'
                          }`}
                        >
                          <div className="space-y-1 overflow-hidden">
                            <p className="text-sm font-bold truncate">{sub.assignmentTitle}</p>
                            <div className="flex items-center gap-2">
                              {isTutor && <p className="text-[10px] text-primary font-bold">{sub.studentName}</p>}
                              <p className="text-[10px] text-slate-400">{new Date(sub.submittedAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {sub.tutorFeedback ? (
                              <CheckCircle2 size={16} className="text-emerald-500" />
                            ) : (
                              <AlertCircle size={16} className="text-amber-500" />
                            )}
                            <ChevronRight size={16} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl">
                  <h4 className="font-bold mb-2">How it works</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {isTutor 
                      ? "Review student code alongside AI analysis. You can add your own expert comments to clarify complex concepts or suggest alternative approaches."
                      : "Our AI tutor analyzes your code for logic errors, security vulnerabilities, and adherence to clean code principles. You&apos;ll get a detailed breakdown and suggestions for improvement."}
                  </p>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function AssignmentsPage() {
  return (
    <AuthProvider>
      <AssignmentsContent />
    </AuthProvider>
  );
}
