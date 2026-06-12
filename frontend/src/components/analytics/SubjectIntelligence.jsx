import { BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SubjectIntelligence({ rankings }) {
  if (!rankings || rankings.length === 0) return null;

  return (
    <div className="glass-panel p-8 rounded-3xl h-full relative overflow-hidden group">
      <div className="absolute -top-12 -left-12 w-40 h-40 bg-[var(--color-accent)]/10 rounded-full blur-[60px] pointer-events-none group-hover:bg-[var(--color-accent)]/20 transition-colors"></div>
      
      <div className="flex justify-between items-end mb-6 relative z-10">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-1 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--color-accent)]" /> Subject Intelligence
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] font-medium">Ranked by focus volume and intensity.</p>
        </div>
      </div>

      <div className="space-y-4 relative z-10">
        {rankings.map((subject, index) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
            key={index} 
            className="flex items-center gap-4 p-4 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/50 transition-colors"
          >
            <div className="text-2xl font-black text-[var(--color-text-muted)] opacity-50 w-6 text-center">
              {index + 1}
            </div>
            <div className="flex-1">
              <div className="font-bold text-[var(--color-text-main)]">{subject.name}</div>
              <div className="text-xs font-medium text-[var(--color-text-muted)]">
                {Math.round(subject.minutes / 60 * 10) / 10}h studied • {Math.round(subject.avg_focus)}% focus
              </div>
            </div>
            
            {/* Mini Progress bar representing focus score */}
            <div className="w-24 h-2 bg-[var(--color-border)] rounded-full overflow-hidden hidden sm:block">
              <div 
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${subject.avg_focus}%`, backgroundColor: subject.color || 'var(--color-accent)' }}
              ></div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
