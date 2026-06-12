import { useState, useEffect } from 'react';
import PageTransition from '../components/PageTransition';
import api from '../lib/api';
import { Calendar as CalendarIcon, CheckCircle2, Clock, AlertCircle, Plus, BrainCircuit, GripVertical } from 'lucide-react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableTask({ task, toggleTask }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-3 p-4 rounded-xl glass-panel group mb-3">
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors">
        <GripVertical className="w-5 h-5" />
      </div>
      
      <button 
        onClick={() => toggleTask(task.id, task.completed)}
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0
          ${task.completed ? 'bg-[var(--color-accent)] border-[var(--color-accent)]' : 'border-[var(--color-border)] hover:border-[var(--color-accent)]'}`}
      >
        {task.completed && <CheckCircle2 className="w-4 h-4 text-white" />}
      </button>

      <div className="flex-1 min-w-0">
        <h4 className={`font-bold truncate ${task.completed ? 'text-[var(--color-text-muted)] line-through' : 'text-[var(--color-text-main)]'}`}>
          {task.title}
        </h4>
        <div className="flex items-center gap-3 mt-1 text-xs text-[var(--color-text-muted)]">
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {task.estimated_hours}h</span>
          {task.deadline && <span className="flex items-center gap-1"><CalendarIcon className="w-3.5 h-3.5" /> {new Date(task.deadline).toLocaleDateString()}</span>}
        </div>
      </div>

      <div className={`px-2 py-1 rounded text-xs font-bold ${
        task.priority === 3 ? 'bg-red-500/10 text-red-500' : 
        task.priority === 2 ? 'bg-yellow-500/10 text-yellow-500' : 
        'bg-green-500/10 text-green-500'
      }`}>
        {task.priority === 3 ? 'Urgent' : task.priority === 2 ? 'Med' : 'Low'}
      </div>
    </div>
  );
}

export default function Planner() {
  const [tasks, setTasks] = useState([]);
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTask = async (id, currentStatus) => {
    try {
      await api.put(`/tasks/${id}`, { completed: !currentStatus });
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !currentStatus } : t));
    } catch (err) {
      console.error(err);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setTasks((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const selectedDateStr = date.toISOString().split('T')[0];
  const pendingTasks = tasks.filter(t => !t.completed);
  
  // Rule-based AI Suggestions
  const urgentTasks = pendingTasks.filter(t => t.priority === 3);
  const suggestion = urgentTasks.length > 0 
    ? `You have ${urgentTasks.length} urgent tasks. Tackle "${urgentTasks[0].title}" first.`
    : "No urgent deadlines. Good time for deep work or revision.";

  return (
    <PageTransition>
      <div className="space-y-8 h-[calc(100vh-8rem)] flex flex-col">
        <div className="flex justify-between items-end flex-shrink-0">
          <div>
            <h1 className="text-4xl font-bold text-[var(--color-text-main)] mb-2">Study Planner</h1>
            <p className="text-[var(--color-text-muted)]">Organize your schedule and tasks intelligently.</p>
          </div>
          <button className="btn-primary">
            <Plus className="w-5 h-5" /> Add Task
          </button>
        </div>

        {/* Floating AI Panel */}
        <div className="glass-panel p-4 rounded-xl border border-[var(--color-accent)]/30 bg-gradient-to-r from-[var(--color-surface)] to-[var(--color-accent)]/10 flex items-center gap-4 flex-shrink-0">
          <div className="p-2 bg-[var(--color-accent)] rounded-lg shadow-[0_0_15px_var(--color-accent)]/40">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[var(--color-accent)] uppercase tracking-wider mb-0.5">AI Suggestion</h4>
            <p className="text-[var(--color-text-main)] text-sm">{suggestion}</p>
          </div>
        </div>

        {/* Split Screen */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0">
          
          {/* Left: Calendar */}
          <div className="lg:col-span-4 glass-panel p-6 rounded-2xl flex flex-col overflow-y-auto custom-calendar-container">
            <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-6">Calendar</h2>
            <Calendar 
              onChange={setDate} 
              value={date} 
              className="w-full bg-transparent border-none text-[var(--color-text-main)]"
              tileClassName={({ date, view }) => {
                if(view === 'month') {
                  const dStr = date.toISOString().split('T')[0];
                  const hasTasks = tasks.some(t => t.deadline && t.deadline.startsWith(dStr));
                  if(hasTasks) return 'font-bold text-[var(--color-accent)] relative after:content-[""] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-[var(--color-accent)] after:rounded-full';
                }
                return 'text-[var(--color-text-main)]';
              }}
            />
          </div>

          {/* Right: Drag & Drop Task List */}
          <div className="lg:col-span-8 glass-panel p-6 rounded-2xl flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[var(--color-text-main)] flex items-center gap-2">
                Tasks for {date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
              </h2>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={tasks.map(t=>t.id)} strategy={verticalListSortingStrategy}>
                  {tasks.map(task => (
                    <SortableTask key={task.id} task={task} toggleTask={toggleTask} />
                  ))}
                  {tasks.length === 0 && (
                     <div className="text-center p-8 text-[var(--color-text-muted)] border-2 border-dashed border-[var(--color-border)] rounded-xl">
                       No tasks found. Click "Add Task" to get started.
                     </div>
                  )}
                </SortableContext>
              </DndContext>
            </div>
          </div>

        </div>
      </div>

      <style jsx global>{`
        .custom-calendar-container .react-calendar {
          background: transparent;
          border: none;
          font-family: inherit;
        }
        .react-calendar__navigation button {
          color: var(--color-text-main);
          min-width: 44px;
        }
        .react-calendar__navigation button:enabled:hover {
          background-color: var(--color-border);
          border-radius: 8px;
        }
        .react-calendar__month-view__weekdays {
          color: var(--color-text-muted);
          font-weight: bold;
          text-transform: uppercase;
          font-size: 0.75em;
        }
        .react-calendar__tile {
          color: var(--color-text-main);
          padding: 0.75em 0.5em;
          border-radius: 8px;
        }
        .react-calendar__tile:enabled:hover {
          background-color: var(--color-border);
        }
        .react-calendar__tile--now {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
        }
        .react-calendar__tile--active {
          background: var(--color-accent) !important;
          color: white !important;
          font-weight: bold;
        }
      `}</style>
    </PageTransition>
  );
}
