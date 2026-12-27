import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { JOURNEY_START, JOURNEY_TARGET } from '../types';
import { formatDurationMinutes } from '../utils/storage';

interface CountdownHeaderProps {
  completedCount: number;
  totalCount: number;
  completionPct: number;
  totalFocusMinutes: number;
  onResetDay: () => void;
  resetNotice: string | null;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

function getTimeRemaining(now: Date): TimeRemaining {
  const diff = JOURNEY_TARGET.getTime() - now.getTime();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, reached: false };
}

function getJourneyStatus(now: Date): string {
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startMidnight = JOURNEY_START.getTime();
  const targetMidnight = JOURNEY_TARGET.getTime();

  if (todayMidnight < startMidnight) {
    const daysUntilStart = Math.ceil(
      (startMidnight - todayMidnight) / (1000 * 60 * 60 * 24)
    );
    return `Starts Jan 1, 2027 (in ${daysUntilStart} ${daysUntilStart === 1 ? 'day' : 'days'})`;
  }
  if (todayMidnight < targetMidnight) {
    const totalDays = Math.round(
      (targetMidnight - startMidnight) / (1000 * 60 * 60 * 24)
    );
    const currentDay =
      Math.floor((todayMidnight - startMidnight) / (1000 * 60 * 60 * 24)) + 1;
    return `Day ${currentDay} of ${totalDays}`;
  }
  return '6-month target date reached';
}

export default function CountdownHeader({
  completedCount,
  totalCount,
  completionPct,
  totalFocusMinutes,
  onResetDay,
  resetNotice,
}: CountdownHeaderProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const remaining = getTimeRemaining(now);
  const journeyStatus = getJourneyStatus(now);
  const todayLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleConfirmReset = () => {
    onResetDay();
    setConfirmingReset(false);
  };

  return (
    <section
      aria-label="6-month countdown and daily progress"
      className="bg-white dark:bg-[#121A23] border border-[#E2E8F0] dark:border-[#223040] rounded-xl p-6 sm:p-8"
    >
      {/* Top row: Date + Journey context on left, Countdown on right */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#64748B] dark:text-[#8DA0B5]">
            <span>{todayLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{journeyStatus}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] [text-wrap:balance]">
            Daily study tracker
          </h1>
          <p className="text-[15px] leading-relaxed text-[#475569] dark:text-[#9FB0C3]">
            Six-month preparation plan toward July 1, 2027. Complete your fixed
            morning batch and flexible practice slots consistently.
          </p>
        </div>

        {/* Countdown readout */}
        <div className="shrink-0">
          <div className="text-[12px] font-medium text-[#64748B] dark:text-[#8DA0B5] mb-2">
            Countdown to July 1, 2027
          </div>
          {remaining.reached ? (
            <div className="font-display text-xl font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              July 1, 2027 reached
            </div>
          ) : (
            <div className="flex items-baseline gap-4 sm:gap-5 font-mono-tabular">
              <div>
                <span className="text-3xl sm:text-[34px] font-semibold leading-none text-[#0F172A] dark:text-[#F1F5F9]">
                  {remaining.days}
                </span>
                <span className="ml-1 text-xs text-[#64748B] dark:text-[#8DA0B5]">
                  d
                </span>
              </div>
              <div>
                <span className="text-3xl sm:text-[34px] font-semibold leading-none text-[#0F172A] dark:text-[#F1F5F9]">
                  {String(remaining.hours).padStart(2, '0')}
                </span>
                <span className="ml-1 text-xs text-[#64748B] dark:text-[#8DA0B5]">
                  h
                </span>
              </div>
              <div>
                <span className="text-3xl sm:text-[34px] font-semibold leading-none text-[#0F172A] dark:text-[#F1F5F9]">
                  {String(remaining.minutes).padStart(2, '0')}
                </span>
                <span className="ml-1 text-xs text-[#64748B] dark:text-[#8DA0B5]">
                  m
                </span>
              </div>
              <div>
                <span className="text-3xl sm:text-[34px] font-semibold leading-none text-[#0F766E] dark:text-[#2DD4BF]">
                  {String(remaining.seconds).padStart(2, '0')}
                </span>
                <span className="ml-1 text-xs text-[#64748B] dark:text-[#8DA0B5]">
                  s
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Divider */}
      <hr className="my-6 border-[#E2E8F0] dark:border-[#223040]" />

      {/* Bottom row: Progress bar + Reset Day control */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-2.5">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono-tabular text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {completionPct}%
              </span>
              <span className="text-sm text-[#475569] dark:text-[#9FB0C3]">
                daily completion
              </span>
            </div>
            <div className="flex items-center gap-2 text-[13px] text-[#64748B] dark:text-[#8DA0B5] tabular-nums">
              <span>
                {completedCount} of {totalCount} tasks done
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatDurationMinutes(totalFocusMinutes)} focused</span>
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily task completion percentage"
            className="h-2 w-full rounded-full bg-[#E2E8F0] dark:bg-[#1E2B38] overflow-hidden"
          >
            <div
              className="h-full w-full origin-left rounded-full bg-[#0F766E] dark:bg-[#2DD4BF] transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${completionPct / 100})` }}
            />
          </div>

          {resetNotice && (
            <p className="mt-2.5 text-[13px] text-[#0F766E] dark:text-[#2DD4BF]">
              {resetNotice}
            </p>
          )}
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {confirmingReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#475569] dark:text-[#9FB0C3] whitespace-nowrap">
                Log {completionPct}% &amp; reset?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] text-white dark:text-[#042F2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E2B38] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#18222D] text-[#0F172A] dark:text-[#E6EDF5] hover:bg-[#F1F5F9] dark:hover:bg-[#223040] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Day
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
