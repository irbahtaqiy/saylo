import { buildInitialSrsCards } from '../data/curriculum';
import type {
  DailyActivity,
  LearnerProfile,
  LessonProgress,
  MistakeEntry,
  SrsCard,
} from '../types/saylo';

export interface PersistedSnapshot {
  profile: LearnerProfile;
  lessonProgress: Record<string, LessonProgress>;
  srsCards: SrsCard[];
  mistakes: MistakeEntry[];
  dailyActivity: Record<string, DailyActivity>;
}

export interface SayloRepository {
  loadSnapshot(): Promise<PersistedSnapshot>;
  saveProfile(profile: LearnerProfile): Promise<void>;
  saveLessonProgress(progress: LessonProgress): Promise<void>;
  saveSrsCard(card: SrsCard): Promise<void>;
  logMistake(entry: MistakeEntry): Promise<void>;
  saveDailyActivity(activity: DailyActivity): Promise<void>;
  resetAll(): Promise<PersistedSnapshot>;
}

export function createDefaultProfile(nowMs = Date.now()): LearnerProfile {
  return {
    displayName: 'Learner',
    nativeLanguage: 'global',
    ageGroup: '18_35',
    goals: ['everyday'],
    dailyMinutes: 10,
    cefrLevel: 'A1',
    fontScale: 'standard',
    themeMode: 'light',
    reducedMotion: false,
    onboardingCompleted: false,
    totalXp: 0,
    currentStreak: 0,
    lastActiveDate: null,
    createdAt: nowMs,
    updatedAt: nowMs,
  };
}

export function createDefaultSnapshot(nowMs = Date.now()): PersistedSnapshot {
  return {
    profile: createDefaultProfile(nowMs),
    lessonProgress: {},
    srsCards: buildInitialSrsCards(nowMs),
    mistakes: [],
    dailyActivity: {},
  };
}

export function mergeSeededCards(existing: SrsCard[], nowMs: number): SrsCard[] {
  const byId = new Map(existing.map((c) => [c.cardId, c]));
  const seeded = buildInitialSrsCards(nowMs);
  for (const card of seeded) {
    if (!byId.has(card.cardId)) {
      byId.set(card.cardId, card);
    }
  }
  return Array.from(byId.values());
}
