import { useState, useEffect } from 'react';
import { Target, Clock, Zap, AlertCircle, Sparkles, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';
import api from '../lib/api';
import PageTransition from '../components/PageTransition';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ total_hours: 0, sessions_completed: 0, chart_data: [], insights: [], heatmap: [] });
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState({ weekly_target_hours: 10 }); // Dummy goal for now

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));

    const fetchData = async () => {
      try {
        const [analyticsRes, tasksRes] = await Promise.all([
          api.get('/analytics'),
          api.get('/tasks')
        ]);
        setStats(analyticsRes.data);
        setTasks(tasksRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      }
    };
    fetchData();
  }, []);

  const upcomingTasks = tasks
    .filter(t => !t.completed)
    .sort((a, b) => {
      // Sort by priority (high=3 to low=1) then deadline
      if (b.priority !== a.priority) return b.priority - a.priority;
      return new Date(a.deadline) - new Date(b.deadline);
    });

  const heroTask = upcomingTasks.length > 0 ? upcomingTasks[0] : null;

  // Heatmap Logic
  const generateHeatmapDays = () => {
    const days = [];
    const today = new Date();
    // Generate last 60 days
    for (let i = 59; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dataPoint = stats.heatmap?.find(h => h.date === dateStr);
      days.push({
        date: dateStr,
        minutes: dataPoint ? dataPoint.minutes : 0
      });
    }
    return days;
  };

  const getHeatmapColor = (minutes) => {
    if (minutes === 0) return 'bg-[var(--color-surface)] opacity-50';
    if (minutes < 30) return 'bg-[var(--color-accent)]/30';
    if (minutes < 60) return 'bg-[var(--color-accent)]/60';
    if (minutes < 120) return 'bg-[var(--color-accent)]/80';
    return 'bg-[var(--color-accent)] shadow-[0_0_8px_var(--color-accent)]';
  };

  const goalProgress = Math.min((stats.total_hours / goals.weekly_target_hours) * 100, 100);

  return (
    <PageTransition>
      <div className="space-y-8 pb-12 animate-fade-in max-w-5xl mx-auto">
        
        {/* Welcome Section */}
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-bold text-[var(--color-text-main)] mb-2">Good Evening, {user?.name?.split(' ')[0] || 'Student'} 👋</h1>
            <p className="text-[var(--color-text-muted)]">Here's your productivity overview.</p>
          </div>
        </div>

        {/* 1. Today's Focus Card (HERO) */}
        {heroTask && (
          <div className="relative overflow-hidden rounded-3xl bg-[var(--color-surface)] border border-[var(--color-border)] p-8 shadow-xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-accent)]/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/4"></div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <div className="flex items-center gap-2 text-[var(--color-accent)] font-bold text-sm mb-3 uppercase tracking-wider">
                  <Zap className="w-4 h-4" /> Today's Focus
                </div>
                <h2 className="text-3xl font-bold text-[var(--color-text-main)] mb-2">{heroTask.title}</h2>
                <p className="text-[var(--color-text-muted)] flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Recommended: {heroTask.estimated_hours} hours today
                </p>
              </div>
              <button className="btn-primary whitespace-nowrap px-8 py-4 text-lg">
                Start Focus Session
              </button>
            </div>
          </div>
        )}

        {/* 2. Weekly Goal Tracker */}
        <div className="glass-panel p-6 rounded-2xl flex items-center gap-6 relative overflow-hidden">
          <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="48" cy="48" r="40" stroke="var(--color-border)" strokeWidth="8" fill="none" />
              <circle 
                cx="48" cy="48" r="40" 
                stroke="var(--color-accent)" strokeWidth="8" fill="none" 
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * goalProgress) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out drop-shadow-[0_0_8px_var(--color-accent)]"
              />
            </svg>
            <div className="text-xl font-bold text-[var(--color-text-main)]">{Math.round(goalProgress)}%</div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-[var(--color-text-main)] mb-1">Weekly Goal</h3>
            <p className="text-[var(--color-text-muted)] mb-3">{stats.total_hours} / {goals.weekly_target_hours} hours completed</p>
            {goalProgress >= 100 ? (
               <p className="text-green-400 text-sm font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Goal smashed! Amazing work.</p>
            ) : (
               <p className="text-[var(--color-text-muted)] text-sm">You're on track. Keep it up!</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* 3. Upcoming Deadlines */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col h-[400px]">
            <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-6 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-[var(--color-accent)]" /> Upcoming Deadlines
            </h2>
            <div className="flex-1 overflow-y-auto pr-2 space-y-4">
              {upcomingTasks.slice(1, 5).map(task => (
                <div key={task.id} className="p-4 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-accent)]/50 transition-colors relative overflow-hidden">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${task.priority === 3 ? 'bg-red-500' : task.priority === 2 ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                  <div className="pl-3">
                    <h4 className="font-bold text-[var(--color-text-main)]">{task.title}</h4>
                    <div className="flex items-center justify-between mt-2 text-sm">
                      <span className="text-[var(--color-text-muted)] flex items-center gap-1">
                        <CalendarIcon className="w-3.5 h-3.5" /> 
                        {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'No date'}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        task.priority === 3 ? 'bg-red-500/10 text-red-500' : 
                        task.priority === 2 ? 'bg-yellow-500/10 text-yellow-500' : 
                        'bg-green-500/10 text-green-500'
                      }`}>
                        {task.priority === 3 ? 'Urgent' : task.priority === 2 ? 'Medium' : 'Low'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {upcomingTasks.length <= 1 && (
                <div className="h-full flex flex-col items-center justify-center text-[var(--color-text-muted)] text-sm">
                  <CheckCircle2 className="w-8 h-8 text-[var(--color-border)] mb-2" />
                  No other upcoming deadlines.
                </div>
              )}
            </div>
          </div>

          {/* 5. AI Insights (Swapped order visually for layout balance) */}
          <div className="glass-panel p-6 rounded-2xl bg-gradient-to-br from-[var(--color-surface)] to-[var(--color-accent)]/5 border border-[var(--color-accent)]/20 h-[400px]">
             <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-6 flex items-center gap-2">
               <Sparkles className="w-5 h-5 text-[var(--color-accent)]" /> AI Insights
             </h2>
             <div className="space-y-4">
               {stats.insights?.length > 0 ? stats.insights.map((insight, idx) => (
                 <div key={idx} className="p-4 rounded-xl bg-[var(--color-surface)]/80 border border-[var(--color-border)] text-[var(--color-text-main)] leading-relaxed text-sm shadow-sm flex gap-3">
                    <div className="w-2 h-2 rounded-full bg-[var(--color-accent)] mt-1.5 flex-shrink-0 shadow-[0_0_8px_var(--color-accent)]"></div>
                    <p>{insight}</p>
                 </div>
               )) : (
                 <div className="p-4 rounded-xl bg-[var(--color-surface)]/80 border border-[var(--color-border)] text-[var(--color-text-muted)] text-sm text-center">
                   Gathering data to generate insights... Start a focus session!
                 </div>
               )}
               
               {/* Quick stats grid inside insights */}
               <div className="grid grid-cols-2 gap-4 mt-6">
                 <div className="p-4 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-center">
                   <div className="text-2xl font-black text-[var(--color-text-main)]">{stats.avg_focus_score || 0}%</div>
                   <div className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-bold mt-1">Focus Score</div>
                 </div>
                 <div className="p-4 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-center">
                   <div className="text-2xl font-black text-[var(--color-text-main)]">{stats.sessions_completed}</div>
                   <div className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-bold mt-1">Sessions Done</div>
                 </div>
               </div>
             </div>
          </div>
        </div>

        {/* 4. Productivity Heatmap */}
        <div className="glass-panel p-6 rounded-2xl overflow-x-auto">
          <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-6">Productivity Heatmap</h2>
          <div className="flex gap-2 min-w-max">
             {/* 60 days grouped loosely into columns by 7 days. Simple wrap flex for demo. */}
             <div className="flex flex-wrap gap-2 max-w-[800px]">
               {generateHeatmapDays().map((day, idx) => (
                 <div 
                   key={idx} 
                   className={`w-4 h-4 rounded-sm transition-colors cursor-pointer relative group ${getHeatmapColor(day.minutes)}`}
                 >
                   {/* Custom Tooltip */}
                   <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#1e293b] text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
                     {day.date}: {day.minutes} mins
                   </div>
                 </div>
               ))}
             </div>
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-[var(--color-text-muted)]">
            <span>Less</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 rounded-sm bg-[var(--color-surface)] opacity-50"></div>
              <div className="w-3 h-3 rounded-sm bg-[var(--color-accent)]/30"></div>
              <div className="w-3 h-3 rounded-sm bg-[var(--color-accent)]/60"></div>
              <div className="w-3 h-3 rounded-sm bg-[var(--color-accent)] shadow-[0_0_8px_var(--color-accent)]"></div>
            </div>
            <span>More</span>
          </div>
        </div>

      </div>
    </PageTransition>
  );
}
