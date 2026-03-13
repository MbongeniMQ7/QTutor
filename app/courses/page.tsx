'use client';

import { useState, useEffect } from 'react';
import { AuthProvider } from '@/components/AuthProvider';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { CourseCard } from '@/components/CourseCard';
import { Plus, Search, Filter, BookOpen, X, Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, addDoc } from 'firebase/firestore';
import { useAuth } from '@/components/AuthProvider';
import { motion, AnimatePresence } from 'motion/react';

function CoursesContent() {
  const { user, profile } = useAuth();
  const isTutor = profile?.role === 'tutor' || profile?.role === 'admin';
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', description: '', category: 'Frontend' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'courses'), orderBy('title', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const courseList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCourses(courseList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourse.title || !newCourse.description) return;
    setCreating(true);
    try {
      await addDoc(collection(db, 'courses'), {
        ...newCourse,
        studentCount: 0,
        avgGrade: 0,
        imageUrl: `https://picsum.photos/seed/${newCourse.title}/600/400`,
        tutorId: user?.uid,
        tutorName: user?.displayName,
        createdAt: new Date().toISOString()
      });
      setShowCreateModal(false);
      setNewCourse({ title: '', description: '', category: 'Frontend' });
    } catch (error) {
      console.error("Error creating course:", error);
    } finally {
      setCreating(false);
    }
  };

  // Mock data if Firestore is empty
  const displayCourses = courses.length > 0 ? courses : [
    { id: '1', title: 'React Fundamentals', description: 'Master the basics of React.js including hooks and state management.', studentCount: 450, avgGrade: 92, category: 'Frontend', imageUrl: 'https://picsum.photos/seed/react/600/400' },
    { id: '2', title: 'Advanced Node.js', description: 'Deep dive into backend architecture, streams, and performance.', studentCount: 280, avgGrade: 88, category: 'Backend', imageUrl: 'https://picsum.photos/seed/node/600/400' },
    { id: '3', title: 'UI/UX Design Principles', description: 'Learn the fundamentals of user-centered design and prototyping.', studentCount: 520, avgGrade: 95, category: 'Design', imageUrl: 'https://picsum.photos/seed/design/600/400' },
    { id: '4', title: 'Python for Data Science', description: 'Analyze large datasets and build predictive models with Python.', studentCount: 310, avgGrade: 85, category: 'Data Science', imageUrl: 'https://picsum.photos/seed/python/600/400' },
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
                  <BookOpen className="text-primary" size={32} />
                  {isTutor ? 'Course Manager' : 'My Courses'}
                </h2>
                <p className="text-slate-500 dark:text-slate-400">
                  {isTutor 
                    ? 'Manage your existing courses or create new learning paths.'
                    : 'Continue your learning journey with your enrolled courses.'}
                </p>
              </div>
              {isTutor && (
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-2xl transition-all shadow-xl shadow-primary/20 flex items-center gap-2 active:scale-95"
                >
                  <Plus size={20} />
                  <span>Create Course</span>
                </button>
              )}
            </section>

            <section className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by title, category, or tutor..." 
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-primary/50 transition-all text-sm"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 transition-colors">
                <Filter size={18} />
                <span>Filters</span>
              </button>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 pb-12">
              {displayCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Create Course Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-black">Create New Course</h3>
                  <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCreateCourse} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Course Title</label>
                    <input 
                      required
                      type="text" 
                      value={newCourse.title}
                      onChange={(e) => setNewCourse({...newCourse, title: e.target.value})}
                      placeholder="e.g. Advanced React Patterns"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl py-3 px-4 text-sm focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category</label>
                    <select 
                      value={newCourse.category}
                      onChange={(e) => setNewCourse({...newCourse, category: e.target.value})}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl py-3 px-4 text-sm focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                    >
                      <option>Frontend</option>
                      <option>Backend</option>
                      <option>Design</option>
                      <option>Data Science</option>
                      <option>Mobile</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
                    <textarea 
                      required
                      value={newCourse.description}
                      onChange={(e) => setNewCourse({...newCourse, description: e.target.value})}
                      placeholder="What will students learn in this course?"
                      className="w-full h-32 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl py-3 px-4 text-sm focus:ring-2 focus:ring-primary/50 transition-all outline-none resize-none"
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={creating}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                  >
                    {creating ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                    <span>{creating ? 'Creating...' : 'Launch Course'}</span>
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CoursesPage() {
  return (
    <AuthProvider>
      <CoursesContent />
    </AuthProvider>
  );
}
