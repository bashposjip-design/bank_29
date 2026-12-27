import { Check, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { StudyTask, TIMER_PRESETS, TimerMode } from '../types';

interface FocusTimerProps {
  mode: TimerMode;
  onModeChange: (mode: TimerMode) => void;
  displaySeconds: number;
  elapsedSeconds: number;
  isRunning: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  onLogSession: () => void;
  tasks: StudyTask[];
  activeTaskId: string | null;
  onSelectTask: (id: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  sessionNotice: string | null;
}

const MODE_ORDER: TimerMode[] = [
  'focus25',
  'focus50',
  'short5',
  'long15',
  'stopwatch',
];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function FocusTimer({
  mode,
  onModeChange,
  displaySeconds,
  elapsedSeconds,
  isRunning,
  onToggleRun,
  onReset,
  onLogSession,
  tasks,
  activeTaskId,
  onSelectTask,
  soundEnabled,
  onToggleSound,
  sessionNotice,
}: FocusTimerProps) {
  const preset = TIMER_PRESETS[mode];
  const isStopwatch = mode === 'stopwatch';
  const progress = isStopwatch
    ? (elapsedSeconds % 3600) / 3600
    : preset.seconds > 0
      ? Math.min(1, Math.max(0, elapsedSeconds / preset.seconds))
      : 0;

  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const canLogMinutes = preset.isFocus && elapsedSeconds >= 60;
  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  return (
    <section
      id="focus-timer"
      aria-label="Focus timer"
      className="bg-white dark:bg-[#121A23] border border-[#E2E8F0] dark:border-[#223040] rounded-xl p-6"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          Focus timer
        </h2>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute timer chime' : 'Enable timer chime'}
          title={soundEnabled ? 'Chime enabled' : 'Chime muted'}
          className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#64748B] dark:text-[#8DA0B5] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1E2B38] transition-colors cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mode segmented selector */}
      <div
        role="group"
        aria-label="Timer duration presets"
        className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#0E151D] mb-6"
      >
        {MODE_ORDER.map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onModeChange(m)}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-white dark:bg-[#1D2835] text-[#0F172A] dark:text-[#F1F5F9] shadow-sm'
                  : 'text-[#64748B] dark:text-[#8DA0B5] hover:text-[#0F172A] dark:hover:text-[#E6EDF5]'
              }`}
            >
              {TIMER_PRESETS[m].shortLabel}
            </button>
          );
        })}
      </div>

      {/* Circular progress clock */}
      <div className="flex flex-col items-center justify-center my-2">
        <div className="relative w-44 h-44 flex items-center justify-center">
          <svg
            className="w-full h-full -rotate-90"
            viewBox="0 0 180 180"
            aria-hidden="true"
          >
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              strokeWidth="4"
              className="stroke-[#E2E8F0] dark:stroke-[#1E2B38]"
            />
            <circle
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-[stroke-dashoffset] duration-300 ease-linear ${
                preset.isFocus
                  ? 'stroke-[#0F766E] dark:stroke-[#2DD4BF]'
                  : 'stroke-[#64748B] dark:stroke-[#94A3B8]'
              }`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono-tabular text-4xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
              {formatClock(displaySeconds)}
            </span>
            <span className="mt-1 text-xs text-[#64748B] dark:text-[#8DA0B5]">
              {preset.label}
            </span>
          </div>
        </div>
      </div>

      {/* Active task binding */}
      <div className="mt-5">
        <label
          htmlFor="active-focus-task"
          className="block text-xs font-medium text-[#64748B] dark:text-[#8DA0B5] mb-1.5"
        >
          Tracking task
        </label>
        <select
          id="active-focus-task"
          value={activeTaskId ?? ''}
          onChange={(e) => onSelectTask(e.target.value)}
          className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0E151D] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 dark:focus:ring-[#2DD4BF]/40 focus:border-[#0F766E] dark:focus:border-[#2DD4BF] truncate"
        >
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.subject} — {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleRun}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] text-white dark:text-[#042F2E] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" aria-hidden="true" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4" aria-hidden="true" />
              {elapsedSeconds > 0 ? 'Resume' : 'Start'}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-[#475569] dark:text-[#9FB0C3] hover:bg-[#F1F5F9] dark:hover:bg-[#1E2B38] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {canLogMinutes && (
        <button
          type="button"
          onClick={onLogSession}
          className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#0F766E]/30 dark:border-[#2DD4BF]/30 text-[#0F766E] dark:text-[#2DD4BF] hover:bg-[#0F766E]/5 dark:hover:bg-[#2DD4BF]/10 transition-colors cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          Log {elapsedMinutes} min to task
        </button>
      )}

      {sessionNotice && (
        <p className="mt-3 text-xs text-center text-[#0F766E] dark:text-[#2DD4BF]">
          {sessionNotice}
        </p>
      )}
    </section>
  );
}
