import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function ConsistencyChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="glass-panel p-6 rounded-3xl h-[400px] flex items-center justify-center">
        <div className="text-[var(--color-text-muted)] font-medium">No consistency data yet</div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[var(--bg-primary)] border border-[var(--color-border)] p-4 rounded-xl shadow-2xl backdrop-blur-xl">
          <p className="text-xs text-[var(--color-text-muted)] font-bold uppercase tracking-wider mb-1">{label}</p>
          <p className="text-xl font-black text-[var(--color-text-main)]">
            {payload[0].value} minutes
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel p-8 rounded-3xl h-[450px] relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-accent)]/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:bg-[var(--color-accent)]/20 transition-colors duration-700 pointer-events-none"></div>
      
      <div className="mb-6 relative z-10">
        <h2 className="text-xl font-bold text-[var(--color-text-main)]">Weekly Consistency</h2>
        <p className="text-sm text-[var(--color-text-muted)] font-medium">Your deep work volume over time.</p>
      </div>

      <div className="h-[320px] w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.5} />
            <XAxis dataKey="date" stroke="var(--color-text-muted)" tick={{ fill: 'var(--color-text-muted)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={10} />
            <YAxis stroke="var(--color-text-muted)" tick={{ fill: 'var(--color-text-muted)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--color-border)', strokeWidth: 2, strokeDasharray: '5 5' }} />
            <Area 
              type="monotone" 
              dataKey="minutes" 
              stroke="var(--color-accent)" 
              strokeWidth={4}
              fillOpacity={1} 
              fill="url(#colorMinutes)" 
              activeDot={{ r: 8, strokeWidth: 0, fill: 'var(--color-accent)' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
