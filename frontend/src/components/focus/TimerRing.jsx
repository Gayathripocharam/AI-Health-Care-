export default function TimerRing({ progress, timeLeft, isActive, formatTime }) {
  // Use SVG for precise circle animation
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-80 h-80 flex items-center justify-center group mb-8">
      {/* Outer Glow Ring */}
      <div className={`absolute inset-0 rounded-full bg-[var(--color-accent)] blur-[80px] transition-all duration-1000 ${isActive ? 'opacity-30 animate-pulse' : 'opacity-10'}`}></div>
      
      {/* Progress SVG */}
      <svg className="absolute inset-0 w-full h-full -rotate-90 transform drop-shadow-[0_0_15px_var(--color-accent)]">
        {/* Track */}
        <circle 
          cx="50%" cy="50%" r={radius} 
          stroke="var(--color-border)" strokeWidth="4" fill="none" 
        />
        {/* Fill */}
        <circle 
          cx="50%" cy="50%" r={radius} 
          stroke="var(--color-accent)" strokeWidth="6" fill="none" 
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-linear"
        />
      </svg>
      
      {/* Inner Elements */}
      <div className="text-center z-10 relative flex flex-col items-center justify-center h-full">
        <div className="text-[var(--color-text-muted)] font-bold uppercase tracking-[0.2em] text-xs mb-2">
          Focus Time
        </div>
        <div className="text-7xl md:text-8xl font-black text-[var(--color-text-main)] tabular-nums tracking-tighter drop-shadow-2xl font-mono">
          {formatTime(timeLeft)}
        </div>
        <div className="text-[var(--color-text-muted)] font-medium text-xs mt-4 opacity-70 italic max-w-[200px]">
          Stay focused, great things take time.
        </div>
      </div>
    </div>
  );
}
