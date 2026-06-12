import { Play, ArrowUpRight, Clock, Target, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SubjectCard({ subject, onClick, onStartFocus }) {
  // Extract aggregated intelligence from the subject object
  const progress = subject.completion_percentage || 0;
  const hours = subject.hours_studied || 0;
  const pendingCount = subject.pending_tasks || 0;
  const focusScore = subject.focus_score || 0;
  
  // Format next deadline
  let nextDeadlineText = "No upcoming deadlines";
  let deadlineUrgent = false;
  if (subject.next_deadline) {
    const d = new Date(subject.next_deadline);
    const diff = (d - new Date()) / (1000 * 60 * 60 * 24);
    nextDeadlineText = `Due ${d.toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}`;
    if (diff < 3) deadlineUrgent = true;
  }

  // Cover theme glow based on subject hex color
  const color = subject.color || 'var(--color-accent)';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="glass-panel p-6 rounded-3xl relative overflow-hidden group cursor-pointer border border-[var(--color-border)] hover:border-[var(--color-accent)]/50 transition-all duration-300 shadow-lg"
      onClick={onClick}
    >
      {/* Subject Cover Theme Glow */}
      <div 
        className="absolute -top-12 -right-12 w-48 h-48 rounded-full blur-[70px] opacity-20 group-hover:opacity-40 transition-opacity duration-500"
        style={{ backgroundColor: color }}
      ></div>

      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <h3 className="text-2xl font-bold text-[var(--color-text-main)] mb-1">{subject.name}</h3>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: color }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></span>
            {focusScore > 80 ? 'Highly Focused' : 'Active Tracking'}
          </div>
        </div>

        {/* Circular Progress Ring */}
        <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle cx="50%" cy="50%" r="40%" stroke="var(--color-border)" strokeWidth="3" fill="none" />
            <circle 
              cx="50%" cy="50%" r="40%" 
              stroke={color} strokeWidth="3" fill="none" 
              strokeDasharray="251%"
              strokeDashoffset={`${251 - (251 * progress) / 100}%`}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="text-[10px] font-bold text-[var(--color-text-main)] flex flex-col items-center leading-none">
            {Math.round(progress)}%<span className="scale-75 text-[var(--color-text-muted)]">Done</span>
          </div>
        </div>
      </div>

      {/* Mini Stats Row */}
      <div className="grid grid-cols-2 gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[var(--color-surface)] rounded-lg text-[var(--color-text-muted)] group-hover:text-[var(--color-text-main)] transition-colors"><Clock className="w-4 h-4"/></div>
          <div>
            <div className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider font-bold">Studied</div>
            <div className="text-sm font-bold text-[var(--color-text-main)]">{Math.round(hours * 10)/10}h</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[var(--color-surface)] rounded-lg text-[var(--color-text-muted)] group-hover:text-[var(--color-text-main)] transition-colors"><Target className="w-4 h-4"/></div>
          <div>
            <div className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider font-bold">Pending</div>
            <div className="text-sm font-bold text-[var(--color-text-main)]">{pendingCount} tasks</div>
          </div>
        </div>
      </div>

      {/* Insights & Deadlines */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-4 mb-6 relative z-10">
        <div className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider font-bold mb-1 flex items-center gap-1">
          <Calendar className="w-3 h-3"/> Next Up
        </div>
        <div className="text-sm font-bold text-[var(--color-text-main)] truncate mb-1">
          {subject.next_task_title || "No pending assignments"}
        </div>
        <div className={`text-xs font-bold ${deadlineUrgent ? 'text-red-400' : 'text-[var(--color-accent)]'}`}>
          {nextDeadlineText}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3 relative z-10">
        <button 
          onClick={(e) => { e.stopPropagation(); onStartFocus(subject.id); }}
          className="flex-1 py-2.5 rounded-xl text-white font-bold text-sm transition-all flex items-center justify-center gap-2 hover:brightness-110"
          style={{ backgroundColor: color }}
        >
          <Play className="w-4 h-4 fill-current" /> Start Focus
        </button>
        <button className="px-4 py-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-border)] text-[var(--color-text-main)] transition-colors flex items-center justify-center">
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

    </motion.div>
  );
}
