import { FormEvent, useState } from 'react';
import {
  FLEX_CATEGORIES,
  FlexCategory,
  StudyTask,
  Subject,
  SUBJECTS,
} from '../types';

interface FlexibleTaskFormProps {
  initialTask?: StudyTask;
  onSave: (data: {
    title: string;
    category: FlexCategory;
    subject: Subject;
    timeSlot: string;
    durationLabel: string;
  }) => void;
  onCancel: () => void;
}

export default function FlexibleTaskForm({
  initialTask,
  onSave,
  onCancel,
}: FlexibleTaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [category, setCategory] = useState<FlexCategory>(
    initialTask?.category ?? 'Self-Practice'
  );
  const [subject, setSubject] = useState<Subject>(
    initialTask?.subject ?? 'Quants'
  );
  const [timeSlot, setTimeSlot] = useState(initialTask?.timeSlot ?? '');
  const [durationLabel, setDurationLabel] = useState(
    initialTask?.durationLabel ?? '1 hr'
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task name.');
      return;
    }
    setError(null);
    onSave({
      title: trimmed,
      category,
      subject,
      timeSlot: timeSlot.trim(),
      durationLabel: durationLabel.trim() || '1 hr',
    });
  };

  const inputBase =
    'w-full px-3.5 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0E151D] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#5B6E82] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 dark:focus:ring-[#2DD4BF]/40 focus:border-[#0F766E] dark:focus:border-[#2DD4BF]';

  return (
    <form
      onSubmit={handleSubmit}
      className="px-5 sm:px-6 py-5 bg-[#F8FAFC] dark:bg-[#0F1720] space-y-4"
    >
      <div>
        <label
          htmlFor={initialTask ? `edit-title-${initialTask.id}` : 'new-task-title'}
          className="block text-xs font-medium text-[#475569] dark:text-[#9FB0C3] mb-1.5"
        >
          Task description
        </label>
        <input
          id={initialTask ? `edit-title-${initialTask.id}` : 'new-task-title'}
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError(null);
          }}
          placeholder="e.g., Sectional Mock Test — Quants"
          className={inputBase}
          autoFocus
        />
        {error && (
          <p className="mt-1.5 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
            {error}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div>
          <label
            htmlFor={initialTask ? `edit-cat-${initialTask.id}` : 'new-task-cat'}
            className="block text-xs font-medium text-[#475569] dark:text-[#9FB0C3] mb-1.5"
          >
            Slot type
          </label>
          <select
            id={initialTask ? `edit-cat-${initialTask.id}` : 'new-task-cat'}
            value={category}
            onChange={(e) => setCategory(e.target.value as FlexCategory)}
            className={inputBase}
          >
            {FLEX_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={initialTask ? `edit-sub-${initialTask.id}` : 'new-task-sub'}
            className="block text-xs font-medium text-[#475569] dark:text-[#9FB0C3] mb-1.5"
          >
            Subject
          </label>
          <select
            id={initialTask ? `edit-sub-${initialTask.id}` : 'new-task-sub'}
            value={subject}
            onChange={(e) => setSubject(e.target.value as Subject)}
            className={inputBase}
          >
            {SUBJECTS.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={initialTask ? `edit-time-${initialTask.id}` : 'new-task-time'}
            className="block text-xs font-medium text-[#475569] dark:text-[#9FB0C3] mb-1.5"
          >
            Time slot (optional)
          </label>
          <input
            id={initialTask ? `edit-time-${initialTask.id}` : 'new-task-time'}
            type="text"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            placeholder="06:00 PM – 07:00 PM"
            className={inputBase}
          />
        </div>

        <div>
          <label
            htmlFor={initialTask ? `edit-dur-${initialTask.id}` : 'new-task-dur'}
            className="block text-xs font-medium text-[#475569] dark:text-[#9FB0C3] mb-1.5"
          >
            Duration
          </label>
          <input
            id={initialTask ? `edit-dur-${initialTask.id}` : 'new-task-dur'}
            type="text"
            value={durationLabel}
            onChange={(e) => setDurationLabel(e.target.value)}
            placeholder="1 hr"
            className={inputBase}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E2B38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0F766E] hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:hover:bg-[#5EEAD4] text-white dark:text-[#042F2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {initialTask ? 'Save Changes' : 'Add Task'}
        </button>
      </div>
    </form>
  );
}
