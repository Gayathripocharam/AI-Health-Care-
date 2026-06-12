import { Clock, Target, Flame, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HeroMetrics({ data }) {
  if (!data) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6 rounded-3xl relative overflow-hidden group hover:border-[var(--color-accent)]/50 transition-colors">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-[var(--color-accent)]/10 text-[var(--color-accent)] rounded-2xl group-hover:bg-[var(--color-accent)] group-hover:text-white transition-colors">
            <Clock className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-full">+12%</span>
        </div>
        <div className="text-[var(--color-text-muted)] text-sm font-bold uppercase tracking-wider mb-1">Total Focus Time</div>
        <div className="text-4xl font-black text-[var(--color-text-main)] tracking-tighter">{data.total_hours}h</div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-6 rounded-3xl relative overflow-hidden group hover:border-[var(--color-accent)]/50 transition-colors">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-[var(--color-accent)]/10 text-[var(--color-accent)] rounded-2xl group-hover:bg-[var(--color-accent)] group-hover:text-white transition-colors">
            <Activity className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-[var(--color-text-muted)] bg-[var(--color-surface)] px-2 py-1 rounded-full">Score</span>
        </div>
        <div className="text-[var(--color-text-muted)] text-sm font-bold uppercase tracking-wider mb-1">Productivity Score</div>
        <div className="text-4xl font-black text-[var(--color-text-main)] tracking-tighter">{data.productivity_score}%</div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-6 rounded-3xl relative overflow-hidden group hover:border-[var(--color-accent)]/50 transition-colors">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-[var(--color-accent)]/10 text-[var(--color-accent)] rounded-2xl group-hover:bg-[var(--color-accent)] group-hover:text-white transition-colors">
            <Target className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded-full">Avg {data.avg_focus_score}%</span>
        </div>
        <div className="text-[var(--color-text-muted)] text-sm font-bold uppercase tracking-wider mb-1">Deep Work Sessions</div>
        <div className="text-4xl font-black text-[var(--color-text-main)] tracking-tighter">{data.sessions_completed}</div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-panel p-6 rounded-3xl relative overflow-hidden group hover:border-[var(--color-accent)]/50 transition-colors">
        <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-[var(--color-accent)]/10 text-[var(--color-accent)] rounded-2xl group-hover:bg-[var(--color-accent)] group-hover:text-white transition-colors">
            <Flame className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-[var(--color-text-muted)] bg-[var(--color-surface)] px-2 py-1 rounded-full">Top: {data.longest_session}m</span>
        </div>
        <div className="text-[var(--color-text-muted)] text-sm font-bold uppercase tracking-wider mb-1">Weekly Streak</div>
        <div className="text-4xl font-black text-[var(--color-text-main)] tracking-tighter">3 Days</div>
      </motion.div>

    </div>
  );
}
