export type NativeLanguage = 'id' | 'ja' | 'es' | 'pt' | 'vi' | 'global';
export type AgeGroup = 'under_18' | '18_35' | '36_55' | '55_plus';
export type LearningGoal = 'everyday' | 'travel' | 'career' | 'school' | 'media';
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type FontScale = 'standard' | 'large' | 'extra_large';
export type ThemeMode = 'light' | 'dark';

export interface LearnerProfile {
  displayName: string;
  nativeLanguage: NativeLanguage;
  ageGroup: AgeGroup;
  goals: LearningGoal[];
  dailyMinutes: 5 | 10 | 20;
  cefrLevel: CefrLevel;
  fontScale: FontScale;
  themeMode: ThemeMode;
  reducedMotion: boolean;
  onboardingCompleted: boolean;
  totalXp: number;
  currentStreak: number;
  lastActiveDate: string | null;
  createdAt: number;
  updatedAt: number;
}

export type SrsState = 'new' | 'learning' | 'review' | 'relearning';
export type FsrsGrade = 1 | 2 | 3 | 4;

export interface SrsCard {
  cardId: string;
  unitId: string;
  term: string;
  meaning: string;
  exampleSentence: string;
  phonetic?: string;
  grammarTag: string;
  difficulty: number;
  stability: number;
  reps: number;
  lapses: number;
  state: SrsState;
  lastReviewedAt: number | null;
  dueAt: number;
}

export interface LessonProgress {
  lessonId: string;
  unitId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  bestAccuracy: number;
  attempts: number;
  completedAt: number | null;
  updatedAt: number;
}

export interface MistakeEntry {
  id?: number;
  lessonId: string;
  challengeId: string;
  cardId: string | null;
  userAnswer: string;
  expectedAnswer: string;
  grammarTipId: string | null;
  createdAt: number;
}

export interface DailyActivity {
  activityDate: string;
  minutesStudied: number;
  lessonsCompleted: number;
  reviewsCompleted: number;
  xpEarned: number;
}

export type LandmarkVisualState = 'locked' | 'building' | 'lit' | 'dimmed';

export type ExerciseType =
  | 'word_bank'
  | 'listen_choose'
  | 'type_translate'
  | 'match_pairs'
  | 'shadow_speak';

export interface MatchPair {
  id: string;
  english: string;
  meaning: string;
}

export interface Challenge {
  id: string;
  type: ExerciseType;
  prompt: string;
  hint?: string;
  spokenText?: string;
  primaryAnswer: string;
  acceptedVariants?: string[];
  wordBank?: string[];
  options?: string[];
  pairs?: MatchPair[];
  strictContractions?: boolean;
  grammarTipId: string;
  cardIds: string[];
}

export interface Lesson {
  id: string;
  unitId: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  xpReward: number;
  challenges: Challenge[];
}

export interface IslandLandmark {
  id: string;
  name: string;
  subtitle: string;
  cefr: CefrLevel;
  gridCol: number;
  gridRow: number;
  goalTags: LearningGoal[];
  buildingType: 'cafe' | 'plaza' | 'airport' | 'studio' | 'cinema';
  lessons: Lesson[];
}

export interface GrammarTip {
  id: string;
  title: string;
  pattern: string;
  coreRule: string;
  correctExample: string;
  wrongExample: string;
  l1Notes: Partial<Record<NativeLanguage, string>>;
}
