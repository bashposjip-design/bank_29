import { DayLog, STREAK_THRESHOLD_PCT } from '../types';
import {
  computeStreak,
  formatDurationMinutes,
  formatWeekday,
  getLocalDateKey,
} from '../utils/storage';

interface StreakTrackerProps {
  history: DayLog[];
  todayCompletionPct: number;
}

interface ChartSlot {
  key: string;
  weekday: string;
  label: string;
  pct: number;
  logged: boolean;
  isToday: boolean;
  focusMinutes: number;
}

function buildSevenDaySlots(
  history: DayLog[],
  todayCompletionPct: number
): ChartSlot[] {
  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const byDate = new Map(history.map((entry) => [entry.dateKey, entry]));

  const slots: ChartSlot[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = getLocalDateKey(d);
    const entry = byDate.get(key);
    const isToday = key === todayKey;
    const label = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    if (entry) {
      slots.push({
        key,
        weekday: formatWeekday(d).slice(0, 3),
        label,
        pct: entry.completionPct,
        logged: true,
        isToday,
        focusMinutes: entry.focusMinutes,
      });
    } else if (isToday) {
      slots.push({
        key,
        weekday: 'Now',
        label,
        pct: todayCompletionPct,
        logged: false,
        isToday: true,
        focusMinutes: 0,
      });
    } else {
      slots.push({
        key,
        weekday: formatWeekday(d).slice(0, 3),
        label,
        pct: 0,
        logged: false,
        isToday: false,
        focusMinutes: 0,
      });
    }
  }
  return slots;
}

export default function StreakTracker({
  history,
  todayCompletionPct,
}: StreakTrackerProps) {
  const streak = computeStreak(history);
  const slots = buildSevenDaySlots(history, todayCompletionPct);
  const loggedSlots = history.slice(-7);
  const avgPct =
    loggedSlots.length > 0
      ? Math.round(
          loggedSlots.reduce((sum, item) => sum + item.completionPct, 0) /
            loggedSlots.length
        )
      : null;
  const totalLoggedFocus = loggedSlots.reduce(
    (sum, item) => sum + item.focusMinutes,
    0
  );

  return (
    <section
      id="streak"
      aria-label="7-day consistency streak tracker"
      className="bg-white dark:bg-[#121A23] border border-[#E2E8F0] dark:border-[#223040] rounded-xl p-6"
    >
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          7-day consistency
        </h2>
        <div className="text-right">
          <span className="font-mono-tabular text-2xl font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            {streak}
          </span>
          <span className="ml-1.5 text-xs text-[#64748B] dark:text-[#8DA0B5]">
            {streak === 1 ? 'day streak' : 'day streak'}
          </span>
        </div>
      </div>

      {/* 7-day bar chart */}
      <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4 pb-2 border-b border-[#E2E8F0] dark:border-[#223040]">
        {slots.map((slot) => {
          const heightPct = slot.pct > 0 ? Math.max(8, slot.pct) : 0;
          const metStreak = slot.logged && slot.pct >= STREAK_THRESHOLD_PCT;
          return (
            <div
              key={slot.key}
              className="flex flex-col items-center h-full justify-end gap-1.5"
              title={`${slot.label}: ${slot.logged ? `${slot.pct}% logged` : slot.isToday ? `${slot.pct}% live today` : 'Not logged'}`}
            >
              <span className="font-mono-tabular text-[11px] text-[#64748B] dark:text-[#8DA0B5] leading-none">
                {slot.logged || (slot.isToday && slot.pct > 0)
                  ? `${slot.pct}%`
                  : '–'}
              </span>
              <div className="w-full flex-1 flex items-end justify-center max-w-[26px]">
                <div className="w-full h-full rounded-sm bg-[#F1F5F9] dark:bg-[#1A2531] flex items-end overflow-hidden">
                  {heightPct > 0 && (
                    <div
                      className={`w-full rounded-sm transition-transform duration-300 ease-out origin-bottom ${
                        slot.logged
                          ? metStreak
                            ? 'bg-[#0F766E] dark:bg-[#2DD4BF]'
                            : 'bg-[#94A3B8] dark:bg-[#64748B]'
                          : 'bg-[#0F766E]/40 dark:bg-[#2DD4BF]/40 border border-dashed border-[#0F766E] dark:border-[#2DD4BF]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  )}
                </div>
              </div>
              <span
                className={`text-[11px] leading-none ${
                  slot.isToday
                    ? 'font-semibold text-[#0F172A] dark:text-[#F1F5F9]'
                    : 'text-[#64748B] dark:text-[#8DA0B5]'
                }`}
              >
                {slot.weekday}
              </span>
            </div>
          );
        })}
      </div>

      {/* Summary metrics (unboxed row) */}
      <div className="mt-4 flex items-center justify-between text-[13px] text-[#475569] dark:text-[#9FB0C3]">
        <div>
          <span className="text-[#64748B] dark:text-[#8DA0B5]">Avg: </span>
          <span className="font-mono-tabular font-medium text-[#0F172A] dark:text-[#F1F5F9]">
            {avgPct !== null ? `${avgPct}%` : '—'}
          </span>
        </div>
        <div>
          <span className="text-[#64748B] dark:text-[#8DA0B5]">Logged: </span>
          <span className="font-mono-tabular font-medium text-[#0F172A] dark:text-[#F1F5F9]">
            {formatDurationMinutes(totalLoggedFocus)}
          </span>
        </div>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-[#64748B] dark:text-[#8DA0B5]">
        {history.length === 0
          ? `Click "Reset Day" at the end of study hours to log your score. Days at ${STREAK_THRESHOLD_PCT}% or higher extend your streak.`
          : `Recent ${history.slice(-7).length} logged ${history.slice(-7).length === 1 ? 'day' : 'days'} shown. Days at ${STREAK_THRESHOLD_PCT}% or higher count toward your streak.`}
      </p>
    </section>
  );
}
