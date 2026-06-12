import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import api from '../lib/api';
import { Plus, Sparkles, FolderOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Components
import SubjectStatsRow from '../components/subjects/SubjectStatsRow';
import SearchAndFilter from '../components/subjects/SearchAndFilter';
import SubjectCard from '../components/subjects/SubjectCard';
import AiRecommendation from '../components/subjects/AiRecommendation';
import RecentActivity from '../components/subjects/RecentActivity';

export default function Subjects() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: '', color: '#8b5cf6' });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [subRes, tasksRes, sessRes] = await Promise.all([
        api.get('/subjects'),
        api.get('/tasks'),
        api.get('/sessions')
      ]);
      setSubjects(subRes.data);
      setTasks(tasksRes.data);
      setSessions(sessRes.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/subjects', newSubject);
      setSubjects([...subjects, res.data]);
      setShowModal(false);
      setNewSubject({ name: '', color: '#8b5cf6' });
    } catch (err) {
      console.error(err);
    }
  };

  // 1. Data Aggregation (Intelligence)
  const enrichedSubjects = useMemo(() => {
    return subjects.map(sub => {
      const subTasks = tasks.filter(t => t.subject_id === sub.id);
      const subSessions = sessions.filter(s => s.subject_id === sub.id);
      
      const pendingTasks = subTasks.filter(t => !t.completed);
      const completedTasks = subTasks.filter(t => t.completed);
      
      const hoursStudied = subSessions.reduce((acc, curr) => acc + curr.duration_minutes, 0) / 60;
      const avgFocus = subSessions.length > 0 
        ? subSessions.reduce((acc, curr) => acc + (curr.focus_score || 0), 0) / subSessions.length 
        : 0;

      // Find next deadline
      let nextDeadline = null;
      let nextTaskTitle = null;
      const tasksWithDeadlines = pendingTasks.filter(t => t.deadline).sort((a,b) => new Date(a.deadline) - new Date(b.deadline));
      if (tasksWithDeadlines.length > 0) {
        nextDeadline = tasksWithDeadlines[0].deadline;
        nextTaskTitle = tasksWithDeadlines[0].title;
      }

      // Completion percentage based on tasks
      const total = pendingTasks.length + completedTasks.length;
      const completion_percentage = total > 0 ? (completedTasks.length / total) * 100 : 0;

      return {
        ...sub,
        pending_tasks: pendingTasks.length,
        hours_studied: hoursStudied,
        focus_score: avgFocus,
        next_deadline: nextDeadline,
        next_task_title: nextTaskTitle,
        completion_percentage,
        active_score: pendingTasks.length * 2 + hoursStudied // rough metric for sorting
      };
    });
  }, [subjects, tasks, sessions]);

  // 2. Filtering & Search
  const filteredSubjects = useMemo(() => {
    let result = enrichedSubjects.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (activeFilter === 'Most Active') {
      result = [...result].sort((a,b) => b.active_score - a.active_score);
    } else if (activeFilter === 'Highest Priority') {
      result = [...result].sort((a,b) => {
        if (!a.next_deadline) return 1;
        if (!b.next_deadline) return -1;
        return new Date(a.next_deadline) - new Date(b.next_deadline);
      });
    } else if (activeFilter === 'Completed') {
      result = result.filter(s => s.completion_percentage === 100 && s.pending_tasks === 0);
    }
    return result;
  }, [enrichedSubjects, searchQuery, activeFilter]);

  // 3. Stats row calculation
  const totalSubjects = subjects.length;
  const activeTasks = tasks.filter(t => !t.completed).length;
  const topSubject = enrichedSubjects.length > 0 ? [...enrichedSubjects].sort((a,b) => b.hours_studied - a.hours_studied)[0]?.name : null;
  const upcomingExams = tasks.filter(t => !t.completed && t.type?.toLowerCase().includes('exam')).length;

  // 4. AI Recommendation logic
  let aiRec = null;
  if (enrichedSubjects.length > 0) {
    const sortedByUrgency = [...enrichedSubjects].filter(s => s.next_deadline).sort((a,b) => new Date(a.next_deadline) - new Date(b.next_deadline));
    if (sortedByUrgency.length > 0) {
      const urgent = sortedByUrgency[0];
      const days = Math.ceil((new Date(urgent.next_deadline) - new Date()) / (1000 * 60 * 60 * 24));
      aiRec = {
        subject_name: urgent.name,
        subject_id: urgent.id,
        reason: `Deadline approaching in ${days} days for: ${urgent.next_task_title}`
      };
    } else {
      const sortedByNeglect = [...enrichedSubjects].sort((a,b) => a.hours_studied - b.hours_studied);
      aiRec = {
        subject_name: sortedByNeglect[0].name,
        subject_id: sortedByNeglect[0].id,
        reason: "You haven't spent much time on this subject recently. Good time to review."
      };
    }
  }

  // 5. Activity Timeline logic
  const recentActivities = useMemo(() => {
    const list = [];
    sessions.forEach(s => {
      const sub = subjects.find(x => x.id === s.subject_id);
      list.push({
        type: 'session',
        title: `Studied ${sub?.name || 'Unknown'}`,
        description: `Completed a ${s.duration_minutes}m session with ${s.focus_score}% focus.`,
        date: new Date(s.end_time),
        time: new Date(s.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      });
    });
    return list.sort((a,b) => b.date - a.date).slice(0, 4);
  }, [sessions, subjects]);

  const handleStartFocus = (subjectId) => {
    navigate('/timer', { state: { subjectId } }); // In a real app we'd pass this via context or route state
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="w-8 h-8 border-4 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="space-y-8 max-w-7xl mx-auto pb-12">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-8 relative z-10">
          <div>
            <h1 className="text-4xl font-bold text-[var(--color-text-main)] mb-2">Learning Workspace</h1>
            <p className="text-[var(--color-text-muted)] font-medium">Your academic command center.</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="btn-primary"
          >
            <Plus className="w-5 h-5" /> Add Subject
          </button>
        </div>

        {/* Stats Row */}
        <SubjectStatsRow 
          totalSubjects={totalSubjects} 
          activeTasks={activeTasks} 
          topSubject={topSubject} 
          upcomingExams={upcomingExams} 
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
          
          {/* Main Grid (Left 8 cols) */}
          <div className="lg:col-span-8">
            <SearchAndFilter 
              searchQuery={searchQuery} 
              setSearchQuery={setSearchQuery} 
              activeFilter={activeFilter} 
              setActiveFilter={setActiveFilter} 
            />

            {filteredSubjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredSubjects.map((sub, i) => (
                  <SubjectCard key={sub.id} subject={sub} onStartFocus={handleStartFocus} onClick={() => {}} />
                ))}
              </div>
            ) : (
              <div className="glass-panel p-12 rounded-3xl flex flex-col items-center justify-center text-center border-dashed border-2 border-[var(--color-border)]">
                <div className="w-20 h-20 bg-[var(--color-surface)] rounded-full flex items-center justify-center mb-4 text-[var(--color-text-muted)]">
                  <FolderOpen className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-[var(--color-text-main)] mb-2">No subjects found.</h3>
                <p className="text-[var(--color-text-muted)] font-medium max-w-sm">
                  Start building your learning ecosystem by adding your first subject.
                </p>
              </div>
            )}
          </div>

          {/* Sidebar (Right 4 cols) */}
          <div className="lg:col-span-4 space-y-8">
            <AiRecommendation recommendation={aiRec} onStartFocus={handleStartFocus} />
            <RecentActivity activities={recentActivities} />
          </div>

        </div>

        {/* Momentum text */}
        <div className="w-full glass-panel p-6 rounded-3xl mt-8 flex items-center justify-center gap-4 text-[var(--color-text-muted)] group hover:border-[var(--color-accent)]/30 transition-colors">
          <div className="p-2 bg-[var(--color-surface)] rounded-xl text-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:text-white transition-colors">
            <Sparkles className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold tracking-wide">
            You are actively tracking {totalSubjects} subjects. Keep building your momentum!
          </p>
        </div>

        {/* Add Subject Modal */}
        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="glass-panel p-8 rounded-3xl w-full max-w-md relative z-10 border border-[var(--color-border)] shadow-2xl">
                <h2 className="text-2xl font-bold text-[var(--color-text-main)] mb-6">New Subject</h2>
                <form onSubmit={handleCreate} className="space-y-5">
                  <div>
                    <label className="block text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Subject Name</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-main)] focus:outline-none focus:border-[var(--color-accent)] transition-all"
                      value={newSubject.name}
                      onChange={e => setNewSubject({...newSubject, name: e.target.value})}
                      placeholder="e.g. Advanced Calculus"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">Theme Color</label>
                    <input
                      type="color"
                      className="w-full h-12 rounded-xl bg-transparent border-none cursor-pointer"
                      value={newSubject.color}
                      onChange={e => setNewSubject({...newSubject, color: e.target.value})}
                    />
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-[var(--color-surface)] border border-[var(--color-border)] hover:bg-[var(--color-border)] text-[var(--color-text-main)] rounded-xl font-bold transition-colors">
                      Cancel
                    </button>
                    <button type="submit" className="flex-1 py-3 bg-[var(--color-accent)] hover:brightness-110 text-white rounded-xl font-bold transition-colors shadow-lg shadow-[var(--color-accent)]/30">
                      Create System
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </PageTransition>
  );
}
