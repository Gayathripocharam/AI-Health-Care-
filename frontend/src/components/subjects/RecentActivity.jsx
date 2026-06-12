import { Clock, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function RecentActivity({ activities }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="glass-panel p-8 rounded-3xl flex items-center justify-center h-full">
        <div className="text-[var(--color-text-muted)] font-medium">No recent activity</div>
      </div>
    );
  }

  return (
    <div className="glass-panel p-6 rounded-3xl h-full flex flex-col">
      <h3 className="text-lg font-bold text-[var(--color-text-main)] mb-6">Recent Activity</h3>
      
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6 relative before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[var(--color-border)] before:to-transparent">
        {activities.slice(0, 4).map((activity, idx) => (
          <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            {/* Icon */}
            <div className="flex items-center justify-center w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] group-hover:text-[var(--color-accent)] group-hover:border-[var(--color-accent)] transition-colors shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10 ml-0 md:ml-0">
              {activity.type === 'session' ? <Clock className="w-4 h-4" /> : activity.type === 'task' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            </div>
            {/* Card */}
            <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-4 rounded-2xl glass-panel group-hover:border-[var(--color-accent)]/50 transition-colors">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[var(--color-text-main)] text-sm">{activity.title}</span>
                <span className="text-[10px] text-[var(--color-text-muted)] font-bold uppercase tracking-wider">{activity.time}</span>
              </div>
              <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                {activity.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
