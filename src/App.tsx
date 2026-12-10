import { useEffect, useState } from 'react';
import {
  BarChart3, BookOpen, CalendarDays, CheckSquare, Dumbbell, Gem, HelpCircle, PawPrint, Settings as SettingsIcon, ShoppingBag, Swords, Target, Timer, User,
} from 'lucide-react';
import { useGame } from './store/store';
import { CLASSES, levelProgress, xpToNext } from './game/constants';
import type { TaskType } from './store/types';
import { Bar } from './components/Common';
import { CharacterView } from './components/CharacterView';
import { GymView } from './components/GymView';
import { PetsView } from './components/PetsView';
import { SettingsView } from './components/SettingsView';
import { ShopView } from './components/ShopView';
import { StatsView } from './components/StatsView';
import { DailiesView, HabitsView, QuickAdd, RewardsView, TodosView } from './components/TaskViews';
import { AdventureView } from './components/AdventureView';
import { CalendarView } from './components/CalendarView';
import { FocusView } from './components/FocusView';
import { JournalView } from './components/JournalView';
import { GoalsView } from './components/GoalsView';
import { HelpModal } from './components/HelpModal';
import { Onboarding } from './components/Onboarding';
import { DailyChallengeCard } from './components/ChallengeCard';
import { Overlays } from './components/Overlays';
import { titleById } from './game/titles';
import { challengeFor } from './game/challenge';
import { isScheduled, today } from './utils/date';
import { maybeDailyReminder } from './utils/notify';

type ViewId = 'tasks' | 'character' | 'adventure' | 'focus' | 'calendar' | 'journal' | 'goals' | 'shop' | 'pets' | 'gym' | 'stats' | 'settings';

const NAV: { id: ViewId; label: string; icon: typeof CheckSquare }[] = [
  { id: 'tasks', label: 'Tareas', icon: CheckSquare },
  { id: 'character', label: 'Personaje', icon: User },
  { id: 'adventure', label: 'Aventura', icon: Swords },
  { id: 'focus', label: 'Enfoque', icon: Timer },
  { id: 'calendar', label: 'Calendario', icon: CalendarDays },
  { id: 'journal', label: 'Diario', icon: BookOpen },
  { id: 'goals', label: 'Metas', icon: Target },
  { id: 'shop', label: 'Tienda', icon: ShoppingBag },
  { id: 'pets', label: 'Mascotas', icon: PawPrint },
  { id: 'gym', label: 'Gimnasio', icon: Dumbbell },
  { id: 'stats', label: 'Estadísticas', icon: BarChart3 },
  { id: 'settings', label: 'Ajustes', icon: SettingsIcon },
];

const TABS: { id: TaskType; label: string; icon: string }[] = [
  { id: 'habit', label: 'Hábitos', icon: '🔁' },
  { id: 'daily', label: 'Diarias', icon: '📆' },
  { id: 'todo', label: 'Pendientes', icon: '✅' },
  { id: 'reward', label: 'Recompensas', icon: '🎁' },
];

const TITLES: Record<ViewId, { title: string; sub: string }> = {
  tasks: { title: 'Tus tareas', sub: 'Pequeñas acciones, grandes recompensas. Completa tareas para subir de nivel.' },
  character: { title: 'Tu personaje', sub: 'Equípate, elige una clase y usa tus habilidades para ayudarte en el día a día.' },
  adventure: { title: 'Aventura', sub: 'Cada tarea que completas debilita a un jefe. Derrótalos todos y desafía al vacío.' },
  focus: { title: 'Enfoque', sub: 'Trabaja en bloques de tiempo y convierte cada minuto en experiencia.' },
  calendar: { title: 'Calendario', sub: 'Tu historial día a día: tareas, gimnasio, combate y recompensas.' },
  journal: { title: 'Diario', sub: 'Reflexiona sobre tu día, registra tu ánimo y observa cómo evoluciona tu bienestar.' },
  goals: { title: 'Metas', sub: 'Define objetivos a largo plazo y deja que tu actividad diaria los vaya cumpliendo.' },
  shop: { title: 'Tienda', sub: 'Gasta tu oro y tus gemas en equipo, huevos, pociones y comida.' },
  pets: { title: 'Mascotas y monturas', sub: 'Incuba, alimenta y cabalga a tus compañeros.' },
  gym: { title: 'Gimnasio', sub: 'Entrena, refuerza tus zonas débiles y haz crecer cada músculo.' },
  stats: { title: 'Estadísticas', sub: 'Mira tu progreso, misiones y logros.' },
  settings: { title: 'Ajustes', sub: 'Personaliza la experiencia y protege tus datos.' },
};

export default function App() {
  const [view, setView] = useState<ViewId>('tasks');
  const [tab, setTab] = useState<TaskType>('habit');
  const [helpOpen, setHelpOpen] = useState(false);
  const profile = useGame((s) => s.profile);
  const tasks = useGame((s) => s.tasks);
  const theme = useGame((s) => s.settings.theme);
  const density = useGame((s) => s.settings.density);
  const vacation = useGame((s) => s.settings.vacation);
  const animations = useGame((s) => s.settings.animations);
  const runCron = useGame((s) => s.runCron);

  useEffect(() => { runCron(); }, [runCron]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.dataset.animations = animations ? 'on' : 'off'; }, [animations]);

  useEffect(() => {
    const map: Record<string, ViewId> = {
      '1': 'tasks', '2': 'character', '3': 'adventure', '4': 'focus', '5': 'calendar',
      '6': 'shop', '7': 'pets', '8': 'gym', '9': 'stats', '0': 'settings', d: 'journal', g: 'goals',
    };
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = Boolean(target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      if (e.key === '?' && !typing) {
        e.preventDefault();
        setHelpOpen((open) => !open);
        return;
      }
      if (e.key === 'Escape') {
        setHelpOpen(false);
        return;
      }
      if (!e.altKey || typing) return;
      const key = e.key.toLowerCase();
      if (key === 'n') {
        e.preventDefault();
        setView('tasks');
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
          document.querySelector<HTMLInputElement>('.quick-add input')?.focus();
        }));
        return;
      }
      const next = map[key];
      if (next) {
        e.preventDefault();
        setView(next);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const check = () => {
      const s = useGame.getState();
      const key = today(s.settings.cronHour);
      const pending = s.tasks.filter((t) => t.type === 'daily' && !t.archived && isScheduled(t, key) && !t.completedDates.includes(key)).length;
      maybeDailyReminder(s.settings, pending, challengeFor(key).title, key);
    };
    check();
    const id = window.setInterval(check, 60000);
    return () => window.clearInterval(id);
  }, []);

  const active = tasks.filter((t) => !t.archived && (t.type === 'todo' ? !t.completed : true)).length;
  const meta = TITLES[view];

  return (
    <div className="app" data-density={density}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">H</div>
          <div>
            <div className="brand-name">HABIT</div>
            <div className="brand-sub">Gamifica tu vida</div>
          </div>
        </div>
        <nav className="nav">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} onClick={() => setView(id)}
              aria-label={label} title={label} aria-current={view === id ? 'page' : undefined}>
              <Icon size={16} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="side-hero">
          <div className="side-hero-label">Nivel {profile.level} · {CLASSES[profile.class].name}</div>
          <div className="side-hero-name">{profile.name}</div>
          {profile.title && <div className="side-hero-title">{titleById(profile.title)?.icon} {titleById(profile.title)?.name}</div>}
          <Bar value={profile.xp} max={xpToNext(profile.level)} color="var(--accent-2)" label="XP" right={`${levelProgress(profile.level, profile.xp)}%`} />
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-title">{meta.title}</span>
            <span className="muted">Nivel {profile.level}</span>
          </div>
          <div className="topbar-right">
            <button className="btn icon" title="Ayuda y atajos (?)" aria-label="Ayuda y atajos" onClick={() => setHelpOpen(true)}>
              <HelpCircle size={15} />
            </button>
            {vacation && <div className="resource vacation"><span>🌴</span><span className="resource-label">Descanso</span></div>}
            <div className="resource"><span>🪙</span><span className="resource-label">Oro</span><span className="resource-value">{profile.gold}</span></div>
            <div className="resource"><Gem size={13} /><span className="resource-label">Gemas</span><span className="resource-value">{profile.gems}</span></div>
            <div className="resource"><span>❤️</span><span className="resource-label">Vida</span><span className="resource-value">{profile.hp}/{profile.maxHp}</span></div>
            <div className="resource"><span>💧</span><span className="resource-label">Mana</span><span className="resource-value">{profile.mana}/{profile.maxMana}</span></div>
            <div className="resource"><span>⚡</span><span className="resource-label">Combo</span><span className="resource-value">{profile.combo}</span></div>
          </div>
        </header>

        <main className="content">
          <div className="view-head">
            <div><h1>{meta.title}</h1><p>{meta.sub}</p></div>
            {view === 'tasks' && <span className="muted">{active} tareas activas</span>}
          </div>

          {view === 'tasks' && (
            <>
              <DailyChallengeCard />
              <QuickAdd />
              <div className="tabs">
                {TABS.map((t) => (
                  <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                    <span>{t.icon}</span>{t.label}
                  </button>
                ))}
              </div>
              {tab === 'habit' && <HabitsView />}
              {tab === 'daily' && <DailiesView />}
              {tab === 'todo' && <TodosView />}
              {tab === 'reward' && <RewardsView />}
            </>
          )}
          {view === 'character' && <CharacterView />}
          {view === 'adventure' && <AdventureView />}
          {view === 'focus' && <FocusView />}
          {view === 'calendar' && <CalendarView />}
          {view === 'journal' && <JournalView />}
          {view === 'goals' && <GoalsView />}
          {view === 'shop' && <ShopView />}
          {view === 'pets' && <PetsView />}
          {view === 'gym' && <GymView />}
          {view === 'stats' && <StatsView />}
          {view === 'settings' && <SettingsView />}
        </main>
      </div>
      <Overlays />
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      <Onboarding />
    </div>
  );
}
