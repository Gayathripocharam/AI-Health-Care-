import { Sparkles } from 'lucide-react';

export default function MotivationalCard({ stats }) {
  // Simple logic for motivational string
  let message = "Set your intention for this session. What will you accomplish?";
  if (stats && stats.sessions_completed > 0) {
    message = `You've completed ${stats.sessions_completed} focus sessions recently. Keep the momentum going.`;
  }

  return (
    <div className="w-full max-w-4xl mx-auto glass-panel p-6 rounded-2xl mt-8 flex items-center gap-4 text-[var(--color-text-muted)]">
      <div className="p-2 bg-[var(--color-surface)] rounded-xl text-[var(--color-accent)]">
        <Sparkles className="w-5 h-5" />
      </div>
      <p className="text-sm font-medium leading-relaxed">
        {message}
      </p>
    </div>
  );
}
