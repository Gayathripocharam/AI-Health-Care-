import { useState, useEffect } from 'react';
import PageTransition from '../components/PageTransition';
import api from '../lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2, X, Check } from 'lucide-react';

// Focus Components
import TimerRing from '../components/focus/TimerRing';
import SessionControls from '../components/focus/SessionControls';
import CurrentTask from '../components/focus/CurrentTask';
import { SessionStats, ProgressCard } from '../components/focus/StatsPanels';
import QuickActions from '../components/focus/QuickActions';
import UpNext from '../components/focus/UpNext';
import MotivationalCard from '../components/focus/MotivationalCard';
import AmbientBackground from '../components/focus/AmbientBackground';

export default function FocusTimer() {
  // Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionData, setSessionData] = useState({ distractions: [], planned_minutes: 25, subject_id: 1 });
  const [showModal, setShowModal] = useState(false);
  const [notes, setNotes] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // App Data
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);

  const totalTime = sessionData.planned_minutes * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  useEffect(() => {
    // Fetch user tasks & stats on mount
    Promise.all([api.get('/tasks'), api.get('/analytics')]).then(([tasksRes, statsRes]) => {
      setTasks(tasksRes.data.filter(t => !t.completed));
      setStats(statsRes.data);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      setShowModal(true);
      if (isFullscreen) document.exitFullscreen().catch(e => console.log(e));
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, isFullscreen]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(sessionData.planned_minutes * 60);
  };

  const handleDistraction = () => {
    const distraction = {
      timestamp: new Date().toISOString(),
      time_before_distraction: totalTime - timeLeft,
      type: 'general'
    };
    setSessionData(prev => ({ ...prev, distractions: [...prev.distractions, distraction] }));
  };

  const finishSession = async () => {
    try {
      await api.post('/sessions', {
        subject_id: sessionData.subject_id,
        planned_minutes: sessionData.planned_minutes,
        duration_minutes: Math.round((totalTime - timeLeft) / 60),
        distractions: sessionData.distractions,
        notes: notes,
        start_time: new Date(Date.now() - ((totalTime - timeLeft) * 1000)).toISOString(),
        end_time: new Date().toISOString(),
        session_type: 'deep_work'
      });
      setShowModal(false);
      resetTimer();
      setSessionData({ distractions: [], planned_minutes: 25, subject_id: 1 });
      setNotes("");
      // Refresh stats
      const res = await api.get('/analytics');
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Sync fullscreen state if user presses ESC
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const currentTask = tasks.length > 0 ? tasks[0] : null;
  const nextTask = tasks.length > 1 ? tasks[1] : null;

  // Realtime Focus Score for display
  const distractionPenalty = sessionData.distractions.length * 5;
  const realtimeScore = Math.max(0, 100 - distractionPenalty);

  return (
    <PageTransition>
      <div className={`transition-all duration-700 ease-in-out ${isFullscreen ? 'fixed inset-0 z-50 bg-[var(--bg-primary)] p-12 overflow-y-auto' : 'space-y-8 max-w-6xl mx-auto'}`}>
        
        <AmbientBackground isActive={isActive} />

        <div className="flex justify-between items-end mb-8 relative z-10">
          <AnimatePresence>
            {!isFullscreen && (
              <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <h1 className="text-4xl font-bold text-[var(--color-text-main)] mb-2">Focus Mode</h1>
                <p className="text-[var(--color-text-muted)]">Immersive deep-work environment.</p>
              </motion.div>
            )}
          </AnimatePresence>
          <button onClick={toggleFullscreen} className="btn-primary ml-auto flex items-center gap-2">
            {isFullscreen ? <><Minimize2 className="w-4 h-4"/> Exit Fullscreen</> : <><Maximize2 className="w-4 h-4"/> Fullscreen</>}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
          
          {/* Main Focus Area (Left) */}
          <div className="lg:col-span-8 flex flex-col items-center justify-center min-h-[500px]">
            <TimerRing progress={progress} timeLeft={timeLeft} isActive={isActive} formatTime={formatTime} />
            <SessionControls isActive={isActive} toggleTimer={toggleTimer} resetTimer={resetTimer} finishSession={() => setShowModal(true)} />
            <CurrentTask taskName={currentTask?.title} />
          </div>

          {/* Right Insights Panel */}
          <div className="lg:col-span-4 space-y-6">
            <SessionStats 
              focusTime={Math.round((totalTime - timeLeft) / 60)} 
              distractions={sessionData.distractions.length} 
              focusScore={realtimeScore} 
            />
            <ProgressCard completed={stats?.total_hours || 0} target={10} />
            <QuickActions isActive={isActive} handleDistraction={handleDistraction} />
            <UpNext nextTask={nextTask} />
          </div>

        </div>

        <div className="relative z-10">
          <MotivationalCard stats={stats} />
        </div>

        {/* Post-Session Reflection Modal */}
        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-[var(--bg-primary)] border border-[var(--color-border)] rounded-2xl shadow-2xl p-8 max-w-md w-full">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-[var(--color-text-main)]">Session Complete!</h3>
                  <button onClick={() => setShowModal(false)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] text-center">
                    <div className="text-2xl font-bold text-[var(--color-accent)]">{Math.round((totalTime - timeLeft) / 60)}m</div>
                    <div className="text-xs text-[var(--color-text-muted)] uppercase mt-1">Focused</div>
                  </div>
                  <div className="p-4 bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] text-center">
                    <div className="text-2xl font-bold text-red-400">{sessionData.distractions.length}</div>
                    <div className="text-xs text-[var(--color-text-muted)] uppercase mt-1">Distractions</div>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-[var(--color-text-main)] mb-2">What did you complete?</label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full h-24 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-3 text-[var(--color-text-main)] outline-none focus:border-[var(--color-accent)] resize-none"
                    placeholder="E.g., Finished implementing the login screen..."
                  />
                </div>

                <button onClick={finishSession} className="btn-primary w-full py-3">
                  <Check className="w-5 h-5" /> Save Session Log
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </PageTransition>
  );
}
