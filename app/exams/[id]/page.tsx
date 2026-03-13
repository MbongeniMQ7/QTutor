'use client';

import { useState, useEffect, use } from 'react';
import { AuthProvider, useAuth } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { 
  Users, 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Download,
  ChevronLeft,
  Sparkles,
  Award,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, addDoc, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import Link from 'next/link';
import { GoogleGenAI, Type } from "@google/genai";

function ExamGradingContent({ params }: { params: any }) {
  const resolvedParams = use(params) as { id: string };
  const { user, profile } = useAuth();
  const [exam, setExam] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState<string | null>(null);
  const [studentWork, setStudentWork] = useState('');
  const [isGrading, setIsGrading] = useState(false);

  useEffect(() => {
    if (!resolvedParams.id) return;

    // Fetch Exam
    const fetchExam = async () => {
      const docRef = doc(db, 'exams', resolvedParams.id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setExam({ id: docSnap.id, ...docSnap.data() });
      }
    };
    fetchExam();

    // Fetch Students
    const qStudents = query(collection(db, 'users'), where('role', '==', 'student'));
    const unsubStudents = onSnapshot(qStudents, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Fetch Submissions for this Exam
    const qSubmissions = query(collection(db, 'studentSubmissions'), where('examId', '==', resolvedParams.id));
    const unsubSubmissions = onSnapshot(qSubmissions, (snapshot) => {
      setSubmissions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => {
      unsubStudents();
      unsubSubmissions();
    };
  }, [resolvedParams.id]);

  const handleGradeWork = async (studentId: string, studentName: string) => {
    if (!studentWork || !exam) return;
    setIsGrading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `
          You are a strict academic grader. 
          
          QUESTION PAPER:
          ${exam.questionPaper}
          
          MEMORANDUM (MEMO):
          ${exam.memo}
          
          STUDENT WORK:
          ${studentWork}
          
          TASK:
          Grade the student's work strictly according to the question paper and memo. 
          Provide a final mark out of 100 and a detailed breakdown of where marks were lost.
          Be precise and do not give marks for incorrect or partially correct answers unless the memo explicitly allows it.
        `,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              grade: { type: Type.NUMBER, description: "Final mark out of 100" },
              feedback: { type: Type.STRING, description: "Detailed breakdown of marks and feedback" }
            },
            required: ["grade", "feedback"]
          }
        }
      });

      const resultText = response.text;
      if (!resultText) throw new Error("No response from AI");
      const result = JSON.parse(resultText);

      // Save Submission
      await addDoc(collection(db, 'studentSubmissions'), {
        examId: exam.id,
        studentId,
        studentName,
        studentWork,
        grade: result.grade,
        feedback: result.feedback,
        status: 'graded',
        submittedAt: serverTimestamp()
      });

      setStudentWork('');
      setShowUploadModal(null);
    } catch (error) {
      console.error("Grading error:", error);
      alert("Failed to grade work. Please try again.");
    } finally {
      setIsGrading(false);
    }
  };

  const exportToCSV = () => {
    if (submissions.length === 0) return;
    
    const headers = ['Student Name', 'Grade (%)', 'Feedback'];
    const rows = submissions.map(s => [
      s.studentName,
      s.grade,
      s.feedback.replace(/,/g, ';').replace(/\n/g, ' ')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${exam?.title || 'Grades'}_Results.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><Loader2 className="animate-spin text-primary" size={48} /></div>;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header />
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-8">
            <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <Link href="/exams" className="text-primary text-sm font-bold flex items-center gap-1 hover:underline mb-2">
                  <ChevronLeft size={16} />
                  Back to Exams
                </Link>
                <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                  <Award className="text-primary" size={32} />
                  Grading: {exam?.title}
                </h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Upload student work to trigger strict AI grading based on the provided memo.
                </p>
              </div>
              <button 
                onClick={exportToCSV}
                disabled={submissions.length === 0}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-2xl transition-all shadow-xl shadow-emerald-500/20 flex items-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <Download size={18} />
                <span>Export Results (CSV)</span>
              </button>
            </section>

            <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Student</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Status</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Grade</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {students.map((student) => {
                      const submission = submissions.find(s => s.studentId === student.id);
                      return (
                        <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-primary">
                                {student.displayName[0]}
                              </div>
                              <div>
                                <p className="font-bold text-sm">{student.displayName}</p>
                                <p className="text-xs text-slate-400">{student.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {submission ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                                <CheckCircle2 size={12} />
                                Graded
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                                <AlertCircle size={12} />
                                Pending
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {submission ? (
                              <div className="flex items-center gap-2">
                                <span className={`text-lg font-black ${submission.grade >= 50 ? 'text-emerald-600' : 'text-red-600'}`}>
                                  {submission.grade}%
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-300 font-bold">--</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {submission ? (
                              <button 
                                onClick={() => alert(submission.feedback)}
                                className="text-primary text-xs font-bold hover:underline"
                              >
                                View Feedback
                              </button>
                            ) : (
                              <button 
                                onClick={() => setShowUploadModal(student.id)}
                                className="bg-primary text-white text-xs font-bold py-2 px-4 rounded-xl hover:bg-primary/90 transition-all active:scale-95 flex items-center gap-2 ml-auto"
                              >
                                <Upload size={14} />
                                Upload Work
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Upload & Grade Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-slate-900 rounded-[32px] p-8 w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-2xl font-black">Upload Student Work</h3>
                  <p className="text-slate-500 text-sm">Grading for: {students.find(s => s.id === showUploadModal)?.displayName}</p>
                </div>
                <button onClick={() => setShowUploadModal(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Student&apos;s Answers (Text)</label>
                  <textarea 
                    value={studentWork}
                    onChange={(e) => setStudentWork(e.target.value)}
                    placeholder="Paste the student's work or answers here..."
                    className="w-full h-80 bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/50 transition-all resize-none text-sm font-mono"
                  />
                </div>

                <button 
                  onClick={() => handleGradeWork(showUploadModal, students.find(s => s.id === showUploadModal)?.displayName)}
                  disabled={isGrading || !studentWork}
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary/20 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isGrading ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      <span>Strict AI Grading in Progress...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={20} />
                      <span>Start Strict AI Grading</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ExamGradingPage({ params }: { params: any }) {
  return (
    <AuthProvider>
      <ExamGradingContent params={params} />
    </AuthProvider>
  );
}
