import { ArrowRight, BrainCircuit } from 'lucide-react';

export default function UpNext({ nextTask }) {
  return (
    <div className="glass-panel p-5 rounded-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-accent)]/10 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/4 group-hover:bg-[var(--color-accent)]/20 transition-colors"></div>
      
      <div className="relative z-10">
        <h3 className="text-sm font-bold text-[var(--color-accent)] flex items-center gap-2 mb-3 uppercase tracking-wider">
          <BrainCircuit className="w-4 h-4" /> Up Next
        </h3>
        
        {nextTask ? (
          <div>
            <div className="font-bold text-[var(--color-text-main)] mb-1 truncate">{nextTask.title}</div>
            <div className="text-xs text-[var(--color-text-muted)]">{nextTask.estimated_hours}h estimated</div>
          </div>
        ) : (
          <div className="text-sm text-[var(--color-text-muted)] italic">
            Queue is empty.
          </div>
        )}
      </div>
    </div>
  );
}
