import { ChevronRight } from 'lucide-react';

export default function CurrentTask({ taskName }) {
  return (
    <div className="flex flex-col items-center justify-center z-10 w-full max-w-sm">
      <div className="text-[var(--color-text-muted)] text-xs uppercase tracking-widest font-bold mb-2">
        Current Task
      </div>
      <div className="w-full glass-panel rounded-xl p-4 flex items-center justify-between hover:border-[var(--color-accent)]/50 transition-colors cursor-pointer group">
        <span className="font-medium text-[var(--color-text-main)] truncate px-2">
          {taskName || "Select a task..."}
        </span>
        <button className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] transition-colors text-xs font-bold uppercase tracking-wider flex items-center">
          Change <ChevronRight className="w-4 h-4 ml-1" />
        </button>
      </div>
    </div>
  );
}
