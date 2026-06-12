import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AlertTriangle } from 'lucide-react';

export default function DistractionDonut({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="glass-panel p-8 rounded-3xl h-[350px] flex items-center justify-center">
         <div className="text-[var(--color-text-muted)] font-medium">No distractions logged yet</div>
      </div>
    );
  }

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#8b5cf6'];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[var(--bg-primary)] border border-[var(--color-border)] px-4 py-2 rounded-xl shadow-xl">
          <p className="font-bold text-[var(--color-text-main)] text-sm">{payload[0].name}</p>
          <p className="text-[var(--color-text-muted)] text-xs">{payload[0].value} occurrences</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel p-8 rounded-3xl h-full flex flex-col">
      <div className="mb-4 flex-shrink-0">
        <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-1 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-400" /> Distraction Profile
        </h2>
        <p className="text-sm text-[var(--color-text-muted)] font-medium">What pulls you away?</p>
      </div>
      
      <div className="flex-1 min-h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius="60%"
              outerRadius="90%"
              paddingAngle={5}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '12px', color: 'var(--color-text-muted)' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
