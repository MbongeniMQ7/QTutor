'use client';

import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  MessageCircle, 
  Award,
  TrendingUp,
  ChevronRight,
  Plus,
  X,
  UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, addDoc, serverTimestamp } from 'firebase/firestore';

function StudentsContent() {
  const { user, profile } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({ displayName: '', email: '' });

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'student'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const studentList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStudents(studentList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.displayName || !newStudent.email) return;

    try {
      await addDoc(collection(db, 'users'), {
        ...newStudent,
        role: 'student',
        progress: 0,
        avgGrade: 0,
        courses: 0,
        photoURL: `https://picsum.photos/seed/${newStudent.email}/100/100`,
        createdAt: serverTimestamp()
      });
      setNewStudent({ displayName: '', email: '' });
      setShowAddModal(false);
    } catch (error) {
      console.error("Error adding student:", error);
    }
  };

  const displayStudents = students.length > 0 ? students : [
    { id: '1', displayName: 'Alex Johnson', email: 'alex@example.com', progress: 85, avgGrade: 92, courses: 4, photoURL: 'https://picsum.photos/seed/alex/100/100' },
    { id: '2', displayName: 'Sarah Smith', email: 'sarah@example.com', progress: 62, avgGrade: 88, courses: 3, photoURL: 'https://picsum.photos/seed/sarah/100/100' },
  ];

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
                  <Users className="text-primary" size={32} />
                  Student Directory
                </h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Manage students and monitor their progress across all assessments.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowAddModal(true)}
                  className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-2xl transition-all shadow-xl shadow-primary/20 flex items-center gap-2 active:scale-95"
                >
                  <UserPlus size={18} />
                  <span>Add Student</span>
                </button>
              </div>
            </section>

            {/* Add Student Modal */}
            <AnimatePresence>
              {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white dark:bg-slate-900 rounded-[32px] p-8 w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-2xl font-black">Add New Student</h3>
                      <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                        <X size={20} />
                      </button>
                    </div>
                    <form onSubmit={handleAddStudent} className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Full Name</label>
                        <input 
                          type="text" 
                          required
                          value={newStudent.displayName}
                          onChange={(e) => setNewStudent({...newStudent, displayName: e.target.value})}
                          placeholder="e.g. John Doe"
                          className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/50 transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Email Address</label>
                        <input 
                          type="email" 
                          required
                          value={newStudent.email}
                          onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                          placeholder="e.g. john@example.com"
                          className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/50 transition-all"
                        />
                      </div>
                      <button 
                        type="submit"
                        className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary/20 active:scale-95 mt-4"
                      >
                        Create Student Profile
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Filters */}
            <section className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by name, email, or course..." 
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-primary/50 transition-all text-sm"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 transition-colors">
                <Filter size={18} />
                <span>Filters</span>
              </button>
            </section>

            {/* Students Table/Grid */}
            <div className="bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Student</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Progress</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Avg. Grade</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Courses</th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {displayStudents.map((student, i) => (
                      <motion.tr 
                        key={student.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800">
                              <img src={student.photoURL} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <p className="font-bold text-sm group-hover:text-primary transition-colors">{student.displayName}</p>
                              <p className="text-xs text-slate-400">{student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3 w-48">
                            <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-primary rounded-full" 
                                style={{ width: `${student.progress}%` }}
                              ></div>
                            </div>
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{student.progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <Award size={16} className={student.avgGrade >= 90 ? 'text-amber-400' : 'text-slate-300'} />
                            <span className="text-sm font-bold">{student.avgGrade}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-slate-500">{student.courses} Active</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary transition-all">
                              <MessageCircle size={18} />
                            </button>
                            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all">
                              <MoreVertical size={18} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination/Footer */}
            <div className="flex items-center justify-between px-6">
              <p className="text-xs text-slate-400 font-medium">Showing 1-6 of 1,284 students</p>
              <div className="flex items-center gap-2">
                <button className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold disabled:opacity-50" disabled>Previous</button>
                <button className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-lg shadow-primary/20">Next</button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function StudentsPage() {
  return (
    <AuthProvider>
      <StudentsContent />
    </AuthProvider>
  );
}
