export function SessionStats({ focusTime, distractions, focusScore }) {
  return (
    <div className="glass-panel p-5 rounded-2xl">
      <h3 className="text-sm font-bold text-[var(--color-text-main)] mb-4">Session Stats</h3>
      <div className="grid grid-cols-2 gap-4">
        
        {/* Basic Stats */}
        <div className="space-y-4">
          <div>
            <div className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Focus Time</div>
            <div className="font-bold text-[var(--color-text-main)]">{focusTime} min</div>
          </div>
          <div>
            <div className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Distractions</div>
            <div className="font-bold text-red-400">{distractions}</div>
          </div>
        </div>

        {/* Circular Focus Score */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative w-16 h-16 flex items-center justify-center mb-1">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="50%" cy="50%" r="40%" stroke="var(--color-border)" strokeWidth="3" fill="none" />
              <circle 
                cx="50%" cy="50%" r="40%" 
                stroke="var(--color-accent)" strokeWidth="3" fill="none" 
                strokeDasharray="251%"
                strokeDashoffset={`${251 - (251 * focusScore) / 100}%`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <span className="font-bold text-[var(--color-text-main)] text-sm">{focusScore}%</span>
          </div>
          <div className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-widest text-center leading-tight">Focus<br/>Score</div>
        </div>

      </div>
    </div>
  );
}

export function ProgressCard({ completed, target }) {
  const progress = Math.min((completed / target) * 100, 100);
  
  return (
    <div className="glass-panel p-5 rounded-2xl">
      <h3 className="text-sm font-bold text-[var(--color-text-main)] mb-3">Today's Progress</h3>
      <div className="flex justify-between text-xs text-[var(--color-text-muted)] mb-2 font-medium">
        <span>{completed}h</span>
        <span>{target}h</span>
      </div>
      <div className="h-2 bg-[var(--color-border)] rounded-full overflow-hidden">
        <div 
          className="h-full bg-[var(--color-accent)] rounded-full transition-all duration-1000"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
}
