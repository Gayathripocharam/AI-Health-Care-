import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';

export default function CustomHeatmap({ heatmapData }) {
  // heatmapData is an array of {date: "YYYY-MM-DD", minutes: X}
  
  // 1. Generate the last 60 days
  const days = useMemo(() => {
    const arr = [];
    for (let i = 59; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const record = heatmapData?.find(item => item.date === dateStr);
      arr.push({
        dateStr,
        dateObj: d,
        minutes: record ? record.minutes : 0
      });
    }
    return arr;
  }, [heatmapData]);

  const getColorIntensity = (minutes) => {
    if (minutes === 0) return 'bg-[var(--color-surface)] border-[var(--color-border)] opacity-40';
    if (minutes < 30) return 'bg-[var(--color-accent)] opacity-40 border-transparent';
    if (minutes < 60) return 'bg-[var(--color-accent)] opacity-70 border-transparent';
    return 'bg-[var(--color-accent)] opacity-100 border-transparent shadow-[0_0_10px_var(--color-accent)]';
  };

  const [hoveredDay, setHoveredDay] = useState(null);

  return (
    <div className="glass-panel p-8 rounded-3xl relative">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-1">Productivity Heatmap</h2>
          <p className="text-sm text-[var(--color-text-muted)] font-medium">Your study consistency over the last 60 days.</p>
        </div>
      </div>

      <div className="relative">
        <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-2 max-w-full overflow-x-auto pb-4 custom-scrollbar">
          {days.map((day, idx) => (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.01 }}
              key={day.dateStr}
              onMouseEnter={() => setHoveredDay(day)}
              onMouseLeave={() => setHoveredDay(null)}
              className={`w-full aspect-square rounded-md border transition-all duration-300 cursor-pointer ${getColorIntensity(day.minutes)} hover:ring-2 hover:ring-white`}
            />
          ))}
        </div>

        {/* Custom Tooltip */}
        {hoveredDay && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[var(--bg-primary)] border border-[var(--color-border)] px-4 py-2 rounded-xl shadow-xl whitespace-nowrap z-50 pointer-events-none flex flex-col items-center">
            <span className="text-[var(--color-text-main)] font-bold text-sm">
              {hoveredDay.minutes > 0 ? `${hoveredDay.minutes}m studied` : 'No activity'}
            </span>
            <span className="text-[var(--color-text-muted)] text-xs uppercase tracking-wider mt-0.5">
              {hoveredDay.dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider">
        <span>Less</span>
        <div className="w-3 h-3 rounded-sm bg-[var(--color-surface)] border border-[var(--color-border)] opacity-40"></div>
        <div className="w-3 h-3 rounded-sm bg-[var(--color-accent)] opacity-40"></div>
        <div className="w-3 h-3 rounded-sm bg-[var(--color-accent)] opacity-70"></div>
        <div className="w-3 h-3 rounded-sm bg-[var(--color-accent)] shadow-[0_0_5px_var(--color-accent)]"></div>
        <span>More</span>
      </div>
    </div>
  );
}
