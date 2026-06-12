import { BookOpen, CheckSquare, Target, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SubjectStatsRow({ totalSubjects, activeTasks, topSubject, upcomingExams }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-5 rounded-2xl flex items-center gap-4 hover:border-[var(--color-accent)]/50 transition-colors group">
        <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl group-hover:bg-purple-500 group-hover:text-white transition-colors">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <div className="text-[var(--color-text-muted)] text-xs font-bold uppercase tracking-wider">Total Subjects</div>
          <div className="text-2xl font-black text-[var(--color-text-main)]">{totalSubjects}</div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-panel p-5 rounded-2xl flex items-center gap-4 hover:border-[var(--color-accent)]/50 transition-colors group">
        <div className="p-3 bg-pink-500/10 text-pink-400 rounded-xl group-hover:bg-pink-500 group-hover:text-white transition-colors">
          <CheckSquare className="w-6 h-6" />
        </div>
        <div>
          <div className="text-[var(--color-text-muted)] text-xs font-bold uppercase tracking-wider">Active Tasks</div>
          <div className="text-2xl font-black text-[var(--color-text-main)]">{activeTasks}</div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-panel p-5 rounded-2xl flex items-center gap-4 hover:border-[var(--color-accent)]/50 transition-colors group">
        <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl group-hover:bg-blue-500 group-hover:text-white transition-colors">
          <Target className="w-6 h-6" />
        </div>
        <div>
          <div className="text-[var(--color-text-muted)] text-xs font-bold uppercase tracking-wider">Top Subject</div>
          <div className="text-xl font-bold text-[var(--color-text-main)] truncate max-w-[120px]">{topSubject || "None"}</div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-panel p-5 rounded-2xl flex items-center gap-4 hover:border-[var(--color-accent)]/50 transition-colors group">
        <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl group-hover:bg-emerald-500 group-hover:text-white transition-colors">
          <Calendar className="w-6 h-6" />
        </div>
        <div>
          <div className="text-[var(--color-text-muted)] text-xs font-bold uppercase tracking-wider">Upcoming Exams</div>
          <div className="text-2xl font-black text-[var(--color-text-main)]">{upcomingExams}</div>
        </div>
      </motion.div>
    </div>
  );
}
