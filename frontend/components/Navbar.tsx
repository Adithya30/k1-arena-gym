"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth } from '../app/firebase';
import ThemeToggle from './ThemeToggle'; // <--- Import it

export default function Navbar({ title }: { title: string }) {
  const router = useRouter();

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };

  return (
    <nav className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 shadow-md mb-6 transition-colors">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        
        {/* Left Side */}
        <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-500 transition">
                {/* ... (Keep your icon SVG here) ... */}
                <span className="font-bold hidden md:block">Dashboard</span>
            </Link>
            <div className="h-6 w-px bg-slate-300 dark:bg-slate-600 mx-2"></div>
            <h1 className="text-xl font-semibold text-slate-800 dark:text-white">{title}</h1>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
            <ThemeToggle /> {/* <--- Add Button Here */}
            
            <button 
                onClick={handleLogout} 
                className="text-sm bg-red-100 dark:bg-red-600/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-600/50 px-4 py-2 rounded hover:bg-red-600 hover:text-white transition"
            >
                Logout
            </button>
        </div>
      </div>
    </nav>
  );
}