export type ThemeMode = 'light' | 'dark';

export type ActiveTab = 'learn' | 'library' | 'cheatsheet' | 'settings';

export interface BaytExample {
  category: 'ഖുർആൻ' | 'അൽഫിയ' | 'നിത്യജീവിതം';
  arabic: string;
  malayalam: string;
  highlight?: string;
}

export interface BaytEntry {
  id: string;
  number: number;
  unitId: string;
  unitTitleAr: string;
  unitTitleMl: string;
  hemistich1: string; // الشطر الأول
  hemistich2: string; // الشطر الثاني
  translationMl: string;
  grammarNoteMl: string;
  keyWords: { ar: string; ml: string }[];
  audioStart?: number;
  audioEnd?: number;
}

export interface MicroLearnQuestion {
  id: string;
  type: 'micro_learn';
  titleMl: string;
  bayts: {
    hemistich1: string;
    hemistich2: string;
    number?: number;
    audioStart?: number;
    audioEnd?: number;
  }[];
  meaningMl: string;
  ruleMl: string;
  examples: BaytExample[];
}

export interface WordBankQuestion {
  id: string;
  type: 'word_bank';
  promptMl: string;
  hintMl: string;
  correctWords: string[]; // ordered Arabic tokens of the hemistich or bayt
  distractors?: string[]; // optional extra Arabic tokens
  fullBaytArabic: string;
  explanationMl: string;
}

export interface ExampleDetectiveOption {
  id: string;
  arabic: string;
  meaningMl: string;
  isCorrect: boolean;
  reasonMl: string; // why this specific option is right or wrong
}

export interface ExampleDetectiveQuestion {
  id: string;
  type: 'example_detective';
  ruleLabelAr: string;
  promptMl: string;
  options: ExampleDetectiveOption[];
}

export interface SpotFixToken {
  text: string;
  isWrong?: boolean;
  correctedText?: string;
}

export interface SpotFixQuestion {
  id: string;
  type: 'spot_fix';
  promptMl: string;
  hintMl: string;
  tokens: SpotFixToken[];
  correctedFullSentence: string;
  irabExplanationMl: string;
}

export interface PairMatchItem {
  id: string;
  arabic: string;
  matchMl: string;
}

export interface PairMatchQuestion {
  id: string;
  type: 'pair_match';
  promptMl: string;
  pairs: PairMatchItem[]; // 4 pairs
  summaryMl: string;
}

export interface FillBlankOption {
  id: string;
  arabic: string;
  sublabelMl?: string;
  isCorrect: boolean;
}

export interface FillBlankQuestion {
  id: string;
  type: 'fill_blank';
  promptMl: string;
  sentenceBefore: string;
  sentenceAfter: string;
  secondHemistich?: string;
  options: FillBlankOption[];
  explanationMl: string;
}

export type LessonQuestion =
  | MicroLearnQuestion
  | WordBankQuestion
  | ExampleDetectiveQuestion
  | SpotFixQuestion
  | PairMatchQuestion
  | FillBlankQuestion;

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  titleAr: string;
  titleMl: string;
  baytRangeLabel: string;
  xpReward: number;
  isBoss?: boolean;
  questions: LessonQuestion[];
}

export interface UnitSummaryPoint {
  headingAr: string;
  headingMl: string;
  explanationMl: string;
  examples: { ar: string; ml: string }[];
}

export interface Unit {
  id: string;
  order: number;
  titleAr: string;
  titleMl: string;
  subtitleMl: string;
  baytRange: string;
  accentColor: 'emerald' | 'teal' | 'amber';
  summaryIntroMl: string;
  summaryPoints: UnitSummaryPoint[];
  lessons: Lesson[];
  customMp3Url?: string;
}

export interface UpcomingUnitPreview {
  id: string;
  order: number;
  titleAr: string;
  titleMl: string;
  descriptionMl: string;
  sampleBayt1: string;
  sampleBayt2: string;
  sampleMeaningMl: string;
  customMp3Url?: string;
}

export interface MistakeRecord {
  questionId: string;
  lessonId: string;
  unitId: string;
  promptPreview: string;
  timestamp: number;
}

export interface UserProgress {
  xp: number;
  streak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  hearts: number;
  lastHeartLossTime: number | null;
  completedLessons: string[];
  lessonBestAccuracy: Record<string, number>;
  mistakes: MistakeRecord[];
  soundEnabled: boolean;
  unlockAllMode: boolean;
  theme: ThemeMode;
}
