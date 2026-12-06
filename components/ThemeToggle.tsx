'use client';

import { useTheme } from '@/context/ThemeContext';
import { Moon, Sun } from 'lucide-react';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <button
      onClick={toggleTheme}
      className="h-8 w-8 shrink-0 flex items-center justify-center rounded-full
        hover:bg-slate-100/80 dark:hover:bg-white/[0.08]
        transition-all duration-200
        focus:outline-none"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <Sun className="w-4 h-4 stroke-[1.75] text-amber-300/90 hover:rotate-12 transition-transform" />
      ) : (
        <Moon className="w-4 h-4 stroke-[1.75] text-slate-400 hover:text-slate-700 hover:-rotate-12 transition-transform" />
      )}
    </button>
  );
} 