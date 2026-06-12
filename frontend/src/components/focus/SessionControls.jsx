import { Play, Pause, Square, RotateCcw } from 'lucide-react';

export default function SessionControls({ isActive, toggleTimer, resetTimer, finishSession }) {
  return (
    <div className="flex items-center justify-center gap-8 z-10 mb-8">
      {/* Reset */}
      <button 
        onClick={resetTimer} 
        className="w-14 h-14 rounded-full glass-panel flex items-center justify-center hover:bg-[var(--color-surface)] transition-all hover:scale-105 group text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] border border-[var(--color-border)]"
      >
        <RotateCcw className="w-5 h-5 group-hover:-rotate-90 transition-transform duration-300" />
      </button>

      {/* Main Play/Pause */}
      <button 
        onClick={toggleTimer} 
        className="relative w-20 h-20 rounded-full bg-[var(--color-accent)] text-white flex items-center justify-center shadow-[0_0_20px_var(--color-accent)] hover:scale-105 transition-all group"
      >
        {isActive ? (
          <Pause className="w-8 h-8 fill-current" />
        ) : (
          <Play className="w-8 h-8 ml-1 fill-current" />
        )}
        {/* Pulsing ring when active */}
        {isActive && (
          <div className="absolute inset-0 rounded-full border border-white opacity-50 animate-ping"></div>
        )}
      </button>

      {/* Stop / Finish */}
      <button 
        onClick={finishSession} 
        className="w-14 h-14 rounded-full glass-panel flex items-center justify-center hover:bg-[var(--color-surface)] transition-all hover:scale-105 group text-[var(--color-text-muted)] hover:text-red-400 border border-[var(--color-border)]"
      >
        <Square className="w-5 h-5 fill-current opacity-70 group-hover:opacity-100" />
      </button>
    </div>
  );
}
