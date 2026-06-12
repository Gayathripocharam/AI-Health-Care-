import { BrainCircuit, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AiRecommendation({ recommendation, onStartFocus }) {
  if (!recommendation) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel p-6 rounded-3xl relative overflow-hidden group border border-[var(--color-accent)]/30 bg-gradient-to-r from-[var(--color-surface)] to-[var(--color-accent)]/5"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-accent)]/10 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/2"></div>
      
      <div className="flex items-start gap-6 relative z-10">
        <div className="p-4 bg-[var(--color-accent)] rounded-2xl shadow-[0_0_20px_var(--color-accent)]/40 text-white flex-shrink-0 mt-1">
          <BrainCircuit className="w-6 h-6" />
        </div>
        
        <div className="flex-1">
          <div className="text-[var(--color-accent)] text-xs font-bold uppercase tracking-wider mb-1">Recommended Focus Today</div>
          <h3 className="text-xl font-bold text-[var(--color-text-main)] mb-1">{recommendation.subject_name}</h3>
          <p className="text-sm text-[var(--color-text-muted)] font-medium mb-4">
            <span className="text-[var(--color-text-main)]">Reason:</span> {recommendation.reason}
          </p>
          
          <button 
            onClick={() => onStartFocus(recommendation.subject_id)}
            className="px-6 py-2.5 bg-[var(--color-surface)] border border-[var(--color-accent)] text-[var(--color-accent)] rounded-xl font-bold text-sm hover:bg-[var(--color-accent)] hover:text-white transition-all flex items-center gap-2"
          >
            Start Focus Session <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
