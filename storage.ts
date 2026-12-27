import {
  DayLog,
  DEFAULT_FLEX_TASKS,
  FIXED_MORNING_TASKS,
  PersistedState,
  STREAK_THRESHOLD_PCT,
  StudyTask,
  ThemeMode,
} from '../types';

export const STORAGE_KEY = 'bank_prep_2027_v1';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatWeekday(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatDurationMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0m';
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

export function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function createDefaultState(): PersistedState {
  return {
    theme: getInitialTheme(),
    tasks: [...FIXED_MORNING_TASKS, ...DEFAULT_FLEX_TASKS],
    history: [],
    soundEnabled: true,
    activeTaskId: FIXED_MORNING_TASKS[0].id,
    timerMode: 'focus25',
  };
}

function ensureFixedMorningTasks(tasks: StudyTask[]): StudyTask[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const morning = FIXED_MORNING_TASKS.map((fixed) => {
    const saved = byId.get(fixed.id);
    if (!saved) return fixed;
    return {
      ...fixed,
      completed: Boolean(saved.completed),
      focusMinutes: typeof saved.focusMinutes === 'number' && saved.focusMinutes >= 0 ? saved.focusMinutes : 0,
    };
  });
  const flexible = tasks
    .filter((t) => !t.isFixedMorning && !FIXED_MORNING_TASKS.some((f) => f.id === t.id))
    .map((t) => ({
      ...t,
      completed: Boolean(t.completed),
      focusMinutes: typeof t.focusMinutes === 'number' && t.focusMinutes >= 0 ? t.focusMinutes : 0,
    }));
  return [...morning, ...flexible];
}

export function loadState(): PersistedState {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const tasks = Array.isArray(parsed.tasks)
      ? ensureFixedMorningTasks(parsed.tasks)
      : [...FIXED_MORNING_TASKS, ...DEFAULT_FLEX_TASKS];
    const history = Array.isArray(parsed.history) ? parsed.history.slice(-30) : [];
    const theme: ThemeMode =
      parsed.theme === 'dark' || parsed.theme === 'light'
        ? parsed.theme
        : getInitialTheme();
    const soundEnabled =
      typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;
    const validModes = ['focus25', 'focus50', 'short5', 'long15', 'stopwatch'];
    const timerMode = validModes.includes(parsed.timerMode ?? '')
      ? parsed.timerMode!
      : 'focus25';
    const activeTaskId =
      parsed.activeTaskId && tasks.some((t) => t.id === parsed.activeTaskId)
        ? parsed.activeTaskId
        : tasks[0]?.id ?? null;

    return {
      theme,
      tasks,
      history,
      soundEnabled,
      activeTaskId,
      timerMode,
    };
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: PersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode write failures
  }
}

export function computeStreak(history: DayLog[]): number {
  if (history.length === 0) return 0;
  // Sort descending by dateKey
  const sorted = [...history].sort((a, b) =>
    b.dateKey.localeCompare(a.dateKey)
  );
  let streak = 0;
  let expectedDate: Date | null = null;

  for (const entry of sorted) {
    if (entry.completionPct < STREAK_THRESHOLD_PCT) {
      break;
    }
    const [y, m, d] = entry.dateKey.split('-').map(Number);
    const entryDate = new Date(y, m - 1, d);

    if (expectedDate === null) {
      streak = 1;
      expectedDate = new Date(entryDate);
      expectedDate.setDate(expectedDate.getDate() - 1);
    } else {
      const diffMs = Math.abs(entryDate.getTime() - expectedDate.getTime());
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays === 0) {
        streak += 1;
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        break;
      }
    }
  }
  return streak;
}
