'use client';

import { BookOpen, Users, Star, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

import Image from 'next/image';

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    description: string;
    studentCount: number;
    avgGrade: number;
    imageUrl: string;
    category: string;
  };
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all overflow-hidden group"
    >
      <div className="h-48 relative overflow-hidden">
        <Image 
          src={course.imageUrl || `https://picsum.photos/seed/${course.id}/600/400`} 
          alt={course.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4">
          <span className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-primary shadow-sm">
            {course.category}
          </span>
        </div>
      </div>
      
      <div className="p-6 space-y-4">
        <div>
          <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{course.title}</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 line-clamp-2">{course.description}</p>
        </div>
        
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Users size={16} />
              <span className="text-xs font-bold">{course.studentCount}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Star size={16} className="text-amber-400 fill-amber-400" />
              <span className="text-xs font-bold">{course.avgGrade}%</span>
            </div>
          </div>
          <Link 
            href={`/courses/${course.id}`}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-primary hover:text-white transition-all"
          >
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
