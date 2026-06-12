import { AlertTriangle, Coffee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function QuickActions({ isActive, handleDistraction }) {
  return (
    <div className="glass-panel p-5 rounded-2xl">
      <h3 className="text-sm font-bold text-[var(--color-text-main)] mb-3">Quick Actions</h3>
      <div className="space-y-3">
        
        <button 
          onClick={handleDistraction}
          disabled={!isActive}
          className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm font-bold transition-all
            ${isActive 
              ? 'border-red-500/20 bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer' 
              : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] opacity-50 cursor-not-allowed'}`}
        >
          I got distracted <AlertTriangle className="w-4 h-4" />
        </button>

        <button className="w-full flex items-center justify-between p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-main)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] text-sm font-bold transition-all">
          Take a break <Coffee className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
}
