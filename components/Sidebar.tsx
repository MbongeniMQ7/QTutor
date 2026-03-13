'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  MessageSquare, 
  Users, 
  Settings, 
  PlusCircle,
  Terminal,
  Image as ImageIcon,
  Mic
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/AuthProvider';

import Image from 'next/image';

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Students', href: '/students', icon: Users },
  { name: 'Exams & Grading', href: '/exams', icon: BookOpen },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { profile, logout } = useAuth();

  return (
    <aside className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 hidden lg:flex flex-col sticky top-0 h-screen">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Terminal size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
            Strict AI <span className="text-primary">Grader</span>
          </span>
        </div>
        
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group",
                pathname === item.href
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-transform duration-200 group-hover:scale-110",
                pathname === item.href ? "text-primary" : "text-slate-400 dark:text-slate-500"
              )} />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 relative">
            <Image 
              src={profile?.photoURL || `https://picsum.photos/seed/${profile?.uid}/100/100`} 
              alt="Profile" 
              fill
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="overflow-hidden">
            <p className="font-semibold truncate text-sm">{profile?.displayName || 'User'}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{profile?.role || 'Member'}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-2.5 px-4 rounded-xl transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 active:scale-95"
        >
          <PlusCircle size={18} />
          <span>New Session</span>
        </button>
      </div>
    </aside>
  );
}
