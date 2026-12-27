export type Subject = 'English' | 'Quants' | 'Reasoning' | 'GA';

export type FlexCategory =
  | 'Self-Practice'
  | 'Mock Tests'
  | 'GA/Current Affairs'
  | 'Revision';

export type ThemeMode = 'light' | 'dark';

export type TimerMode =
  | 'focus25'
  | 'focus50'
  | 'short5'
  | 'long15'
  | 'stopwatch';

export interface StudyTask {
  id: string;
  title: string;
  timeSlot: string;
  durationLabel: string;
  subject: Subject;
  isFixedMorning: boolean;
  category?: FlexCategory;
  completed: boolean;
  focusMinutes: number;
}

export interface DayLog {
  dateKey: string; // YYYY-MM-DD
  label: string; // e.g. Dec 27
  weekday: string; // e.g. Sun
  completionPct: number;
  completedCount: number;
  totalCount: number;
  focusMinutes: number;
}

export interface PersistedState {
  theme: ThemeMode;
  tasks: StudyTask[];
  history: DayLog[];
  soundEnabled: boolean;
  activeTaskId: string | null;
  timerMode: TimerMode;
}

export const SUBJECTS: Subject[] = ['English', 'Quants', 'Reasoning', 'GA'];

export const FLEX_CATEGORIES: FlexCategory[] = [
  'Self-Practice',
  'Mock Tests',
  'GA/Current Affairs',
  'Revision',
];

export const SUBJECT_TEXT_CLASS: Record<Subject, string> = {
  English: 'text-[#0369A1] dark:text-[#7DD3FC]',
  Quants: 'text-[#B45309] dark:text-[#FCD34D]',
  Reasoning: 'text-[#6D28D9] dark:text-[#C4B5FD]',
  GA: 'text-[#047857] dark:text-[#6EE7B7]',
};

export const TIMER_PRESETS: Record<
  TimerMode,
  { label: string; shortLabel: string; seconds: number; isFocus: boolean }
> = {
  focus25: { label: 'Focus 25m', shortLabel: '25m', seconds: 25 * 60, isFocus: true },
  focus50: { label: 'Focus 50m', shortLabel: '50m', seconds: 50 * 60, isFocus: true },
  short5: { label: 'Short Break', shortLabel: '5m', seconds: 5 * 60, isFocus: false },
  long15: { label: 'Long Break', shortLabel: '15m', seconds: 15 * 60, isFocus: false },
  stopwatch: { label: 'Open Timer', shortLabel: 'Open', seconds: 0, isFocus: true },
};

export const JOURNEY_START = new Date(2027, 0, 1, 0, 0, 0); // Jan 1, 2027
export const JOURNEY_TARGET = new Date(2027, 6, 1, 0, 0, 0); // Jul 1, 2027
export const STREAK_THRESHOLD_PCT = 50;

export const FIXED_MORNING_TASKS: StudyTask[] = [
  {
    id: 'morning-editorial',
    title: 'Editorial Class by Nimisha Bansal',
    timeSlot: '08:00 AM – 09:00 AM',
    durationLabel: '1 hr',
    subject: 'English',
    isFixedMorning: true,
    completed: false,
    focusMinutes: 0,
  },
  {
    id: 'morning-quants',
    title: 'Quants Lecture by Ashish Arora',
    timeSlot: '09:30 AM – 11:30 AM',
    durationLabel: '2 hrs',
    subject: 'Quants',
    isFixedMorning: true,
    completed: false,
    focusMinutes: 0,
  },
  {
    id: 'morning-reasoning',
    title: 'Reasoning Class by Ankush Lamba',
    timeSlot: '12:00 PM – 02:00 PM',
    durationLabel: '2 hrs',
    subject: 'Reasoning',
    isFixedMorning: true,
    completed: false,
    focusMinutes: 0,
  },
];

export const DEFAULT_FLEX_TASKS: StudyTask[] = [
  {
    id: 'flex-practice-1',
    title: 'Data Interpretation & Arithmetic Drill (30 Qs)',
    timeSlot: '03:00 PM – 04:00 PM',
    durationLabel: '1 hr',
    subject: 'Quants',
    isFixedMorning: false,
    category: 'Self-Practice',
    completed: false,
    focusMinutes: 0,
  },
  {
    id: 'flex-mock-1',
    title: 'Prelims Mock Test & Detailed Analysis',
    timeSlot: '04:30 PM – 06:00 PM',
    durationLabel: '1.5 hrs',
    subject: 'Reasoning',
    isFixedMorning: false,
    category: 'Mock Tests',
    completed: false,
    focusMinutes: 0,
  },
  {
    id: 'flex-ga-1',
    title: 'Daily Current Affairs & Banking Awareness',
    timeSlot: '07:00 PM – 07:45 PM',
    durationLabel: '45 min',
    subject: 'GA',
    isFixedMorning: false,
    category: 'GA/Current Affairs',
    completed: false,
    focusMinutes: 0,
  },
  {
    id: 'flex-revision-1',
    title: 'Vocab, Idioms & Error Detection Notes',
    timeSlot: '08:30 PM – 09:30 PM',
    durationLabel: '1 hr',
    subject: 'English',
    isFixedMorning: false,
    category: 'Revision',
    completed: false,
    focusMinutes: 0,
  },
];
