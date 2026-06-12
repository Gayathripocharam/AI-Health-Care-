import { BrainCircuit, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AiInsightsPanel({ insights }) {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="glass-panel rounded-3xl h-full flex flex-col relative overflow-hidden">
      {/* Ambient header glow */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[var(--color-accent)]/10 to-transparent pointer-events-none"></div>

      <div className="p-8 pb-4 relative z-10 border-b border-[var(--color-border)]">
        <h2 className="text-xl font-bold text-[var(--color-text-main)] flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-[var(--color-accent)]" />
          Focus Intelligence
        </h2>
        <p className="text-sm text-[var(--color-text-muted)] font-medium mt-1">AI-driven behavioral analysis.</p>
      </div>

      <div className="p-8 pt-6 flex-1 overflow-y-auto space-y-4 relative z-10 custom-scrollbar">
        {insights.map((insight, index) => (
          <motion.div 
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * index }}
            key={index} 
            className="p-5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/40 transition-colors group"
          >
            <div className="flex gap-3">
              <Sparkles className="w-4 h-4 text-[var(--color-accent)] flex-shrink-0 mt-1 opacity-50 group-hover:opacity-100 transition-opacity" />
              <p className="text-[var(--color-text-main)] text-sm leading-relaxed font-medium">
                {insight}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
