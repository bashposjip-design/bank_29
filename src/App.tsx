import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Plus, Sun, Undo2 } from 'lucide-react';
import CountdownHeader from './components/CountdownHeader';
import FlexibleTaskForm from './components/FlexibleTaskForm';
import FocusTimer from './components/FocusTimer';
import StreakTracker from './components/StreakTracker';
import TaskRow from './components/TaskRow';
import {
  DayLog,
  FlexCategory,
  PersistedState,
  StudyTask,
  Subject,
  SUBJECTS,
  TIMER_PRESETS,
  TimerMode,
} from './types';
import { playCompletionChime } from './utils/audio';
import {
  formatShortDate,
  formatWeekday,
  getLocalDateKey,
  loadState,
  saveState,
} from './utils/storage';

type SubjectFilter = 'All' | Subject;

function formatTitleClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('All');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [deletedTask, setDeletedTask] = useState<{
    task: StudyTask;
    index: number;
  } | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  // Timer state (timestamp-driven to avoid background tab drift)
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const startedAtRef = useRef<number | null>(null);
  const baseElapsedRef = useRef(0);
  const completedRef = useRef(false);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync Tailwind v4 class-based dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  // Clear temporary notices after a calm delay
  useEffect(() => {
    if (!resetNotice) return;
    const t = window.setTimeout(() => setResetNotice(null), 5000);
    return () => window.clearTimeout(t);
  }, [resetNotice]);

  useEffect(() => {
    if (!sessionNotice) return;
    const t = window.setTimeout(() => setSessionNotice(null), 4500);
    return () => window.clearTimeout(t);
  }, [sessionNotice]);

  const addFocusMinutesToTask = useCallback(
    (taskId: string | null, minutes: number) => {
      if (!taskId || minutes <= 0) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, focusMinutes: t.focusMinutes + minutes } : t
        ),
      }));
    },
    []
  );

  const currentPreset = TIMER_PRESETS[state.timerMode];
  const isStopwatch = state.timerMode === 'stopwatch';
  const displaySeconds = isStopwatch
    ? elapsedSeconds
    : Math.max(0, currentPreset.seconds - elapsedSeconds);

  // Accurate timer tick
  useEffect(() => {
    if (!isRunning) return;
    startedAtRef.current = Date.now();
    baseElapsedRef.current = elapsedSeconds;
    completedRef.current = false;

    const tick = () => {
      if (startedAtRef.current === null) return;
      const delta = (Date.now() - startedAtRef.current) / 1000;
      const nextElapsed = baseElapsedRef.current + delta;

      if (!isStopwatch && nextElapsed >= currentPreset.seconds) {
        if (!completedRef.current) {
          completedRef.current = true;
          setElapsedSeconds(currentPreset.seconds);
          setIsRunning(false);
          if (state.soundEnabled) {
            playCompletionChime();
          }
          if (currentPreset.isFocus) {
            const mins = Math.round(currentPreset.seconds / 60);
            addFocusMinutesToTask(state.activeTaskId, mins);
            setSessionNotice(`Logged ${mins} min focus session.`);
          } else {
            setSessionNotice(`${currentPreset.label} complete.`);
          }
        }
        return;
      }

      setElapsedSeconds(Math.floor(nextElapsed));
    };

    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, state.timerMode, state.soundEnabled, state.activeTaskId]);

  // Reflect live timer in browser tab title when running
  useEffect(() => {
    if (isRunning) {
      document.title = `${formatTitleClock(displaySeconds)} · Bank Prep 2027`;
    } else {
      document.title = 'Bank Prep 2027 — Daily Study Tracker';
    }
  }, [isRunning, displaySeconds]);

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleToggleComplete = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleModeChange = (mode: TimerMode) => {
    setIsRunning(false);
    setElapsedSeconds(0);
    baseElapsedRef.current = 0;
    startedAtRef.current = null;
    setState((prev) => ({ ...prev, timerMode: mode }));
  };

  const handleToggleRun = () => {
    if (!isRunning && !isStopwatch && elapsedSeconds >= currentPreset.seconds) {
      setElapsedSeconds(0);
      baseElapsedRef.current = 0;
    }
    setIsRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setElapsedSeconds(0);
    baseElapsedRef.current = 0;
    startedAtRef.current = null;
  };

  const handleLogSession = () => {
    const mins = Math.floor(elapsedSeconds / 60);
    if (mins <= 0) return;
    addFocusMinutesToTask(state.activeTaskId, mins);
    setIsRunning(false);
    setElapsedSeconds(0);
    baseElapsedRef.current = 0;
    startedAtRef.current = null;
    setSessionNotice(`Logged ${mins} min to selected task.`);
  };

  const handleStartFocusOnTask = (taskId: string) => {
    if (state.activeTaskId === taskId) {
      if (!currentPreset.isFocus) {
        handleModeChange('focus25');
        setIsRunning(true);
      } else {
        handleToggleRun();
      }
      return;
    }

    setState((prev) => ({
      ...prev,
      activeTaskId: taskId,
      timerMode: TIMER_PRESETS[prev.timerMode].isFocus
        ? prev.timerMode
        : 'focus25',
    }));
    setElapsedSeconds(0);
    baseElapsedRef.current = 0;
    startedAtRef.current = null;
    setIsRunning(true);

    // Smoothly scroll timer into view on narrow mobile screens
    if (window.innerWidth < 1024) {
      document
        .getElementById('focus-timer')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAddFlexibleTask = (data: {
    title: string;
    category: FlexCategory;
    subject: Subject;
    timeSlot: string;
    durationLabel: string;
  }) => {
    const newTask: StudyTask = {
      id: `flex-${Date.now()}`,
      title: data.title,
      category: data.category,
      subject: data.subject,
      timeSlot: data.timeSlot,
      durationLabel: data.durationLabel,
      isFixedMorning: false,
      completed: false,
      focusMinutes: 0,
    };
    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, newTask],
      activeTaskId: prev.activeTaskId ?? newTask.id,
    }));
    setIsAddingTask(false);
  };

  const handleSaveEditTask = (
    taskId: string,
    data: {
      title: string;
      category: FlexCategory;
      subject: Subject;
      timeSlot: string;
      durationLabel: string;
    }
  ) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              title: data.title,
              category: data.category,
              subject: data.subject,
              timeSlot: data.timeSlot,
              durationLabel: data.durationLabel,
            }
          : t
      ),
    }));
    setEditingTaskId(null);
  };

  const handleDeleteTask = (taskId: string) => {
    const index = state.tasks.findIndex((t) => t.id === taskId);
    if (index === -1) return;
    const removed = state.tasks[index];
    setDeletedTask({ task: removed, index });
    setState((prev) => {
      const nextTasks = prev.tasks.filter((t) => t.id !== taskId);
      const nextActive =
        prev.activeTaskId === taskId
          ? nextTasks[0]?.id ?? null
          : prev.activeTaskId;
      return {
        ...prev,
        tasks: nextTasks,
        activeTaskId: nextActive,
      };
    });
    if (editingTaskId === taskId) setEditingTaskId(null);
    if (state.activeTaskId === taskId) {
      setIsRunning(false);
    }
  };

  const handleUndoDelete = () => {
    if (!deletedTask) return;
    setState((prev) => {
      const copy = [...prev.tasks];
      const safeIndex = Math.min(deletedTask.index, copy.length);
      copy.splice(safeIndex, 0, deletedTask.task);
      return { ...prev, tasks: copy };
    });
    setDeletedTask(null);
  };

  const handleResetDay = () => {
    const totalCount = state.tasks.length;
    const completedCount = state.tasks.filter((t) => t.completed).length;
    const completionPct =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const focusMinutes = state.tasks.reduce(
      (sum, t) => sum + t.focusMinutes,
      0
    );

    const today = new Date();
    const dateKey = getLocalDateKey(today);
    const entry: DayLog = {
      dateKey,
      label: formatShortDate(today),
      weekday: formatWeekday(today),
      completionPct,
      completedCount,
      totalCount,
      focusMinutes,
    };

    setState((prev) => {
      const filteredHistory = prev.history.filter(
        (item) => item.dateKey !== dateKey
      );
      const nextHistory = [...filteredHistory, entry].slice(-30);
      return {
        ...prev,
        history: nextHistory,
        tasks: prev.tasks.map((t) => ({
          ...t,
          completed: false,
          focusMinutes: 0,
        })),
      };
    });

    setIsRunning(false);
    setElapsedSeconds(0);
    baseElapsedRef.current = 0;
    startedAtRef.current = null;
    setResetNotice(
      `Logged ${completionPct}% for ${entry.label} and reset tasks for tomorrow.`
    );
  };

  // Derived metrics
  const totalCount = state.tasks.length;
  const completedCount = useMemo(
    () => state.tasks.filter((t) => t.completed).length,
    [state.tasks]
  );
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const totalFocusMinutes = useMemo(
    () => state.tasks.reduce((sum, t) => sum + t.focusMinutes, 0),
    [state.tasks]
  );

  const morningTasks = useMemo(
    () =>
      state.tasks.filter(
        (t) =>
          t.isFixedMorning &&
          (subjectFilter === 'All' || t.subject === subjectFilter)
      ),
    [state.tasks, subjectFilter]
  );

  const flexTasks = useMemo(
    () =>
      state.tasks.filter(
        (t) =>
          !t.isFixedMorning &&
          (subjectFilter === 'All' || t.subject === subjectFilter)
      ),
    [state.tasks, subjectFilter]
  );

  const allFlexCount = useMemo(
    () => state.tasks.filter((t) => !t.isFixedMorning).length,
    [state.tasks]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] dark:bg-[#0B1117] text-[#0F172A] dark:text-[#E6EDF5] transition-colors duration-200">
      {/* Top Bar Contract: Brand — Nav Links — Single Primary Toggle */}
      <header className="sticky top-0 z-20 bg-[#F6F8FA]/90 dark:bg-[#0B1117]/90 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#1E2B38]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-[17px] font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap shrink-0"
          >
            Bank Prep 2027
          </a>

          <nav
            aria-label="Page sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569] dark:text-[#9FB0C3]"
          >
            <a
              href="#schedule"
              className="hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Morning Batch
            </a>
            <a
              href="#flexible"
              className="hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Flexible Slots
            </a>
            <a
              href="#focus-timer"
              className="hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Focus Timer
            </a>
            <a
              href="#streak"
              className="hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Streak
            </a>
          </nav>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={
              state.theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#121A23] text-[#0F172A] dark:text-[#E6EDF5] hover:bg-[#F1F5F9] dark:hover:bg-[#1C2733] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            {state.theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                Light
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                Dark
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="top"
        className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8"
      >
        {/* 1. 6-Month Countdown & Daily Progress */}
        <CountdownHeader
          completedCount={completedCount}
          totalCount={totalCount}
          completionPct={completionPct}
          totalFocusMinutes={totalFocusMinutes}
          onResetDay={handleResetDay}
          resetNotice={resetNotice}
        />

        {/* Two-column workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left main column: Schedule & Flexible Tasks */}
          <div className="lg:col-span-8 space-y-8 min-w-0">
            {/* Subject Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter tasks by subject"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#E2E8F0]/70 dark:bg-[#121A23] border border-[#E2E8F0] dark:border-[#223040]"
              >
                {(['All', ...SUBJECTS] as SubjectFilter[]).map((sub) => {
                  const active = subjectFilter === sub;
                  return (
                    <button
                      key={sub}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSubjectFilter(sub)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-[#1E2B38] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                          : 'text-[#475569] dark:text-[#8DA0B5] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                      }`}
                    >
                      {sub}
                    </button>
                  );
                })}
              </div>

              {subjectFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSubjectFilter('All')}
                  className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Clear filter
                </button>
              )}
            </div>

            {/* 2. Fixed Daily Morning Schedule (Yes Officer Batch) */}
            <section
              id="schedule"
              aria-label="Fixed daily morning schedule"
              className="bg-white dark:bg-[#121A23] border border-[#E2E8F0] dark:border-[#223040] rounded-xl overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] dark:border-[#223040] flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    Morning schedule
                  </h2>
                  <p className="text-[13px] text-[#64748B] dark:text-[#8DA0B5]">
                    Yes Officer Batch · 5 hours fixed daily lectures
                  </p>
                </div>
                <span className="text-[13px] font-mono-tabular text-[#64748B] dark:text-[#8DA0B5]">
                  08:00 AM – 02:00 PM
                </span>
              </div>

              {morningTasks.length === 0 ? (
                <div className="px-6 py-8 text-sm text-[#64748B] dark:text-[#8DA0B5]">
                  No morning classes tagged {subjectFilter}.
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0] dark:divide-[#223040]">
                  {morningTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      isActiveFocus={state.activeTaskId === task.id}
                      isTimerRunning={isRunning}
                      onToggleComplete={handleToggleComplete}
                      onStartFocus={handleStartFocusOnTask}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* 3. Flexible Afternoon & Evening Slots */}
            <section
              id="flexible"
              aria-label="Flexible afternoon and evening slots"
              className="bg-white dark:bg-[#121A23] border border-[#E2E8F0] dark:border-[#223040] rounded-xl overflow-hidden"
            >
              <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] dark:border-[#223040] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    Afternoon &amp; evening slots
                  </h2>
                  <p className="text-[13px] text-[#64748B] dark:text-[#8DA0B5]">
                    Self-Practice · Mock Tests · GA/Current Affairs · Revision
                  </p>
                </div>

                {!isAddingTask && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTaskId(null);
                      setIsAddingTask(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] text-white dark:text-[#042F2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add Task
                  </button>
                )}
              </div>

              {deletedTask && (
                <div className="px-5 sm:px-6 py-2.5 bg-[#F1F5F9] dark:bg-[#16212D] border-b border-[#E2E8F0] dark:border-[#223040] flex items-center justify-between gap-4 text-[13px]">
                  <span className="text-[#475569] dark:text-[#9FB0C3] truncate">
                    Removed &ldquo;{deletedTask.task.title}&rdquo;
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={handleUndoDelete}
                      className="inline-flex items-center gap-1 font-medium text-[#0F766E] dark:text-[#2DD4BF] hover:underline underline-offset-4 cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Undo
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletedTask(null)}
                      className="text-xs text-[#64748B] dark:text-[#8DA0B5] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {isAddingTask && (
                <div className="border-b border-[#E2E8F0] dark:border-[#223040]">
                  <FlexibleTaskForm
                    onSave={handleAddFlexibleTask}
                    onCancel={() => setIsAddingTask(false)}
                  />
                </div>
              )}

              {flexTasks.length === 0 ? (
                <div className="px-6 py-10 text-center space-y-3">
                  <p className="text-sm text-[#64748B] dark:text-[#8DA0B5]">
                    {allFlexCount === 0
                      ? 'No afternoon or evening tasks added yet.'
                      : `No flexible tasks tagged ${subjectFilter}.`}
                  </p>
                  {allFlexCount === 0 && !isAddingTask && (
                    <button
                      type="button"
                      onClick={() => setIsAddingTask(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-[#0F172A] dark:text-[#E6EDF5] hover:bg-[#F1F5F9] dark:hover:bg-[#1E2B38] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add your first task
                    </button>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0] dark:divide-[#223040]">
                  {flexTasks.map((task) =>
                    editingTaskId === task.id ? (
                      <FlexibleTaskForm
                        key={task.id}
                        initialTask={task}
                        onSave={(data) => handleSaveEditTask(task.id, data)}
                        onCancel={() => setEditingTaskId(null)}
                      />
                    ) : (
                      <TaskRow
                        key={task.id}
                        task={task}
                        isActiveFocus={state.activeTaskId === task.id}
                        isTimerRunning={isRunning}
                        onToggleComplete={handleToggleComplete}
                        onStartFocus={handleStartFocusOnTask}
                        onEdit={(item) => {
                          setIsAddingTask(false);
                          setEditingTaskId(item.id);
                        }}
                        onDelete={handleDeleteTask}
                      />
                    )
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Right sticky column: Focus Timer & 7-Day Streak */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <FocusTimer
              mode={state.timerMode}
              onModeChange={handleModeChange}
              displaySeconds={displaySeconds}
              elapsedSeconds={elapsedSeconds}
              isRunning={isRunning}
              onToggleRun={handleToggleRun}
              onReset={handleResetTimer}
              onLogSession={handleLogSession}
              tasks={state.tasks}
              activeTaskId={state.activeTaskId}
              onSelectTask={(id) =>
                setState((prev) => ({ ...prev, activeTaskId: id }))
              }
              soundEnabled={state.soundEnabled}
              onToggleSound={() =>
                setState((prev) => ({
                  ...prev,
                  soundEnabled: !prev.soundEnabled,
                }))
              }
              sessionNotice={sessionNotice}
            />

            <StreakTracker
              history={state.history}
              todayCompletionPct={completionPct}
            />
          </aside>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2E8F0] dark:border-[#1E2B38] mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#64748B] dark:text-[#8DA0B5]">
          <span>January 1 – July 1, 2027 · 6-Month Bank Exam Preparation</span>
          <span>Progress saved locally in your browser</span>
        </div>
      </footer>
    </div>
  );
}
