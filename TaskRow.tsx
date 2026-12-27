import { Check, Pencil, Play, Trash2 } from 'lucide-react';
import { StudyTask, SUBJECT_TEXT_CLASS } from '../types';
import { formatDurationMinutes } from '../utils/storage';

interface TaskRowProps {
  task: StudyTask;
  isActiveFocus: boolean;
  isTimerRunning: boolean;
  onToggleComplete: (id: string) => void;
  onStartFocus: (id: string) => void;
  onEdit?: (task: StudyTask) => void;
  onDelete?: (id: string) => void;
}

export default function TaskRow({
  task,
  isActiveFocus,
  isTimerRunning,
  onToggleComplete,
  onStartFocus,
  onEdit,
  onDelete,
}: TaskRowProps) {
  return (
    <div
      className={`group flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 px-5 sm:px-6 py-4 transition-colors duration-150 ${
        isActiveFocus
          ? 'bg-[#0F766E]/[0.04] dark:bg-[#2DD4BF]/[0.06]'
          : 'hover:bg-[#F8FAFC] dark:hover:bg-[#16202B]'
      }`}
    >
      {/* Left: Checkbox + Title + Unboxed metadata */}
      <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
          onClick={() => onToggleComplete(task.id)}
          className="mt-0.5 sm:mt-0 w-10 h-10 -m-2 flex items-center justify-center shrink-0 rounded-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0F766E]"
        >
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors duration-150 ${
              task.completed
                ? 'bg-[#0F766E] dark:bg-[#2DD4BF] border-[#0F766E] dark:border-[#2DD4BF] text-white dark:text-[#042F2E]'
                : 'border-[#94A3B8] dark:border-[#475569] bg-transparent hover:border-[#0F766E] dark:hover:border-[#2DD4BF]'
            }`}
          >
            {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
          </span>
        </button>

        <div className="flex-1 min-w-0">
          <div
            className={`text-[15px] font-medium leading-snug transition-colors ${
              task.completed
                ? 'line-through text-[#94A3B8] dark:text-[#64748B]'
                : 'text-[#0F172A] dark:text-[#F1F5F9]'
            }`}
          >
            {task.title}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-[#64748B] dark:text-[#8DA0B5]">
            {task.timeSlot && (
              <>
                <span className="tabular-nums">{task.timeSlot}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="tabular-nums">{task.durationLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-medium ${SUBJECT_TEXT_CLASS[task.subject]}`}>
              {task.subject}
            </span>
            {task.category && (
              <>
                <span aria-hidden="true">·</span>
                <span>{task.category}</span>
              </>
            )}
            {task.focusMinutes > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-[#0F766E] dark:text-[#2DD4BF]">
                  {formatDurationMinutes(task.focusMinutes)} logged
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right: Functional controls */}
      <div className="flex items-center gap-1.5 pl-8 sm:pl-0 shrink-0">
        <button
          type="button"
          onClick={() => onStartFocus(task.id)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
            isActiveFocus && isTimerRunning
              ? 'bg-[#0F766E] dark:bg-[#2DD4BF] text-white dark:text-[#042F2E]'
              : isActiveFocus
                ? 'border border-[#0F766E]/40 dark:border-[#2DD4BF]/40 text-[#0F766E] dark:text-[#2DD4BF] bg-[#0F766E]/5 dark:bg-[#2DD4BF]/10'
                : 'text-[#475569] dark:text-[#9FB0C3] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#223040]'
          }`}
        >
          <Play className="w-3 h-3" aria-hidden="true" />
          {isActiveFocus && isTimerRunning ? 'Focusing' : isActiveFocus ? 'Selected' : 'Focus'}
        </button>

        {!task.isFixedMorning && onEdit && (
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#64748B] dark:text-[#8DA0B5] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#223040] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        {!task.isFixedMorning && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete "${task.title}"`}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#64748B] dark:text-[#8DA0B5] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] hover:bg-[#FEE2E2]/70 dark:hover:bg-[#7F1D1D]/30 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
