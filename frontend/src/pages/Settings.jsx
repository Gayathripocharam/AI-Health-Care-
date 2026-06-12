import PageTransition from '../components/PageTransition';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, MonitorPlay, AlertTriangle, Check } from 'lucide-react';

export default function Settings() {
  const { theme, setTheme } = useTheme();

  const themes = [
    { id: 'theme-minimal', name: 'Minimal', icon: Sun, desc: 'Clean, light, and distraction-free.' },
    { id: 'theme-nightowl', name: 'Night Owl', icon: Moon, desc: 'Dark and focused. (Default)' },
    { id: 'theme-gamer', name: 'Gamer', icon: MonitorPlay, desc: 'High contrast with neon accents.' },
    { id: 'theme-exam', name: 'Exam Mode', icon: AlertTriangle, desc: 'Urgent red accents for high stakes.' },
  ];

  return (
    <PageTransition>
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-bold text-[var(--color-text-main)] mb-2">Settings</h1>
            <p className="text-[var(--color-text-muted)]">Personalize your student persona and preferences.</p>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-3xl max-w-4xl">
          <div className="space-y-8">
            
            <section>
              <h3 className="text-xl font-bold mb-6 text-[var(--color-accent)]">Student Persona Theme</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {themes.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={`flex items-start gap-4 p-4 rounded-xl border text-left transition-all ${
                      theme === t.id 
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/10 shadow-[0_0_15px_var(--color-accent)]/20' 
                        : 'border-[var(--color-border)] hover:border-[var(--color-accent)]/50 hover:bg-[var(--color-surface)]/80'
                    }`}
                  >
                    <div className={`p-3 rounded-lg ${theme === t.id ? 'bg-[var(--color-accent)] text-white' : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'}`}>
                      <t.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-[var(--color-text-main)] flex items-center gap-2">
                        {t.name}
                        {theme === t.id && <Check className="w-4 h-4 text-[var(--color-accent)]" />}
                      </h4>
                      <p className="text-sm text-[var(--color-text-muted)] mt-1">{t.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
             
            <section>
               <h3 className="text-xl font-bold mb-6 text-[var(--color-accent)]">Account Settings</h3>
               <div className="space-y-4 max-w-lg text-[var(--color-text-main)]">
                 <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                   <span>Email Notifications</span>
                   <input type="checkbox" className="w-5 h-5 accent-[var(--color-accent)] cursor-pointer" defaultChecked />
                 </div>
                 <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
                   <span>Default Focus Duration</span>
                   <select className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-1 text-sm outline-none focus:border-[var(--color-accent)]">
                     <option value="25">25 minutes</option>
                     <option value="50">50 minutes</option>
                   </select>
                 </div>
               </div>
            </section>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
