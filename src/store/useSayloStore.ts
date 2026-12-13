import { create } from 'zustand';
import {
  createDefaultProfile,
  getSayloRepository,
  type PersistedSnapshot,
} from '../db/repository';
import {
  inferImplicitGrade,
  scheduleFsrsCard,
  type ReviewTelemetry,
} from '../engine/fsrs';
import type {
  DailyActivity,
  FsrsGrade,
  LearnerProfile,
  LessonProgress,
  MistakeEntry,
  SrsCard,
} from '../types/saylo';

function toLocalDateKey(nowMs: number): string {
  const d = new Date(nowMs);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function computeNextStreak(
  currentStreak: number,
  lastActiveDate: string | null,
  todayKey: string,
  nowMs: number
): number {
  if (lastActiveDate === todayKey) {
    return Math.max(1, currentStreak);
  }
  const yesterdayKey = toLocalDateKey(nowMs - 86_400_000);
  if (lastActiveDate === yesterdayKey) {
    return currentStreak + 1;
  }
  // Free Streak Freeze auto-protection: 1 missed day preserves continuity!
  const twoDaysAgoKey = toLocalDateKey(nowMs - 2 * 86_400_000);
  if (lastActiveDate === twoDaysAgoKey && currentStreak > 0) {
    return currentStreak + 1;
  }
  return 1;
}

interface SayloState {
  hydrated: boolean;
  hydrating: boolean;
  loadError: string | null;
  profile: LearnerProfile;
  lessonProgress: Record<string, LessonProgress>;
  srsCards: SrsCard[];
  mistakes: MistakeEntry[];
  dailyActivity: Record<string, DailyActivity>;

  hydrate: () => Promise<void>;
  updateProfile: (patch: Partial<LearnerProfile>) => Promise<void>;
  completeOnboarding: (patch: Partial<LearnerProfile>) => Promise<void>;
  recordChallengeAttempt: (params: {
    lessonId: string;
    challengeId: string;
    cardIds: string[];
    grammarTipId: string;
    userAnswer: string;
    expectedAnswer: string;
    telemetry: ReviewTelemetry;
  }) => Promise<void>;
  completeLesson: (params: {
    lessonId: string;
    unitId: string;
    accuracy: number;
    xpReward: number;
    minutes: number;
  }) => Promise<void>;
  reviewSrsCard: (cardId: string, grade: FsrsGrade) => Promise<void>;
  logPracticeActivity: (params: {
    minutes?: number;
    xp?: number;
    reviewsDelta?: number;
    repairStreak?: boolean;
  }) => Promise<void>;
  resolveMistake: (createdAt: number) => Promise<void>;
  resetAllData: () => Promise<void>;
}

function applySnapshot(snapshot: PersistedSnapshot) {
  return {
    hydrated: true,
    hydrating: false,
    loadError: null,
    profile: snapshot.profile,
    lessonProgress: snapshot.lessonProgress,
    srsCards: snapshot.srsCards,
    mistakes: snapshot.mistakes,
    dailyActivity: snapshot.dailyActivity,
  };
}

export const useSayloStore = create<SayloState>((set, get) => ({
  hydrated: false,
  hydrating: false,
  loadError: null,
  profile: createDefaultProfile(),
  lessonProgress: {},
  srsCards: [],
  mistakes: [],
  dailyActivity: {},

  hydrate: async () => {
    if (get().hydrated || get().hydrating) return;
    set({ hydrating: true, loadError: null });
    try {
      const repo = getSayloRepository();
      const snapshot = await repo.loadSnapshot();
      set(applySnapshot(snapshot));
    } catch (err) {
      set({
        hydrating: false,
        loadError:
          err instanceof Error
            ? err.message
            : 'Could not open local Saylo storage.',
      });
    }
  },

  updateProfile: async (patch) => {
    const nowMs = Date.now();
    const updated: LearnerProfile = {
      ...get().profile,
      ...patch,
      updatedAt: nowMs,
    };
    set({ profile: updated });
    await getSayloRepository().saveProfile(updated);
  },

  completeOnboarding: async (patch) => {
    const nowMs = Date.now();
    const updated: LearnerProfile = {
      ...get().profile,
      ...patch,
      onboardingCompleted: true,
      updatedAt: nowMs,
    };
    set({ profile: updated });
    await getSayloRepository().saveProfile(updated);
  },

  recordChallengeAttempt: async ({
    lessonId,
    challengeId,
    cardIds,
    grammarTipId,
    userAnswer,
    expectedAnswer,
    telemetry,
  }) => {
    const nowMs = Date.now();
    const repo = getSayloRepository();
    const grade = inferImplicitGrade(telemetry);

    const updatedCards = [...get().srsCards];
    for (const cardId of cardIds) {
      const idx = updatedCards.findIndex((c) => c.cardId === cardId);
      if (idx === -1) continue;
      const scheduled = scheduleFsrsCard(updatedCards[idx], grade, nowMs);
      updatedCards[idx] = scheduled.card;
      await repo.saveSrsCard(scheduled.card);
    }

    let nextMistakes = get().mistakes;
    if (!telemetry.correct) {
      const entry: MistakeEntry = {
        lessonId,
        challengeId,
        cardId: cardIds[0] ?? null,
        userAnswer,
        expectedAnswer,
        grammarTipId,
        createdAt: nowMs,
      };
      nextMistakes = [entry, ...nextMistakes].slice(0, 100);
      await repo.logMistake(entry);
    }

    set({ srsCards: updatedCards, mistakes: nextMistakes });
  },

  completeLesson: async ({ lessonId, unitId, accuracy, xpReward, minutes }) => {
    const nowMs = Date.now();
    const todayKey = toLocalDateKey(nowMs);
    const repo = getSayloRepository();

    const prev = get().lessonProgress[lessonId];
    const progress: LessonProgress = {
      lessonId,
      unitId,
      status: 'completed',
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
      attempts: (prev?.attempts ?? 0) + 1,
      completedAt: prev?.completedAt ?? nowMs,
      updatedAt: nowMs,
    };

    const profile = get().profile;
    const nextProfile: LearnerProfile = {
      ...profile,
      totalXp: profile.totalXp + xpReward,
      currentStreak: computeNextStreak(
        profile.currentStreak,
        profile.lastActiveDate,
        todayKey,
        nowMs
      ),
      lastActiveDate: todayKey,
      updatedAt: nowMs,
    };

    const existingActivity = get().dailyActivity[todayKey];
    const activity: DailyActivity = {
      activityDate: todayKey,
      minutesStudied: (existingActivity?.minutesStudied ?? 0) + minutes,
      lessonsCompleted: (existingActivity?.lessonsCompleted ?? 0) + 1,
      reviewsCompleted: existingActivity?.reviewsCompleted ?? 0,
      xpEarned: (existingActivity?.xpEarned ?? 0) + xpReward,
    };

    set({
      profile: nextProfile,
      lessonProgress: { ...get().lessonProgress, [lessonId]: progress },
      dailyActivity: { ...get().dailyActivity, [todayKey]: activity },
    });

    await Promise.all([
      repo.saveLessonProgress(progress),
      repo.saveProfile(nextProfile),
      repo.saveDailyActivity(activity),
    ]);
  },

  reviewSrsCard: async (cardId, grade) => {
    const nowMs = Date.now();
    const todayKey = toLocalDateKey(nowMs);
    const repo = getSayloRepository();

    const cards = [...get().srsCards];
    const idx = cards.findIndex((c) => c.cardId === cardId);
    if (idx === -1) return;

    const scheduled = scheduleFsrsCard(cards[idx], grade, nowMs);
    cards[idx] = scheduled.card;

    const xpEarned = grade >= 3 ? 8 : 4;
    const profile = get().profile;
    const nextProfile: LearnerProfile = {
      ...profile,
      totalXp: profile.totalXp + xpEarned,
      currentStreak: computeNextStreak(
        profile.currentStreak,
        profile.lastActiveDate,
        todayKey,
        nowMs
      ),
      lastActiveDate: todayKey,
      updatedAt: nowMs,
    };

    const existingActivity = get().dailyActivity[todayKey];
    const activity: DailyActivity = {
      activityDate: todayKey,
      minutesStudied: (existingActivity?.minutesStudied ?? 0) + 1,
      lessonsCompleted: existingActivity?.lessonsCompleted ?? 0,
      reviewsCompleted: (existingActivity?.reviewsCompleted ?? 0) + 1,
      xpEarned: (existingActivity?.xpEarned ?? 0) + xpEarned,
    };

    set({
      srsCards: cards,
      profile: nextProfile,
      dailyActivity: { ...get().dailyActivity, [todayKey]: activity },
    });

    await Promise.all([
      repo.saveSrsCard(scheduled.card),
      repo.saveProfile(nextProfile),
      repo.saveDailyActivity(activity),
    ]);
  },

  logPracticeActivity: async ({
    minutes = 1,
    xp = 15,
    reviewsDelta = 1,
    repairStreak = false,
  }) => {
    const nowMs = Date.now();
    const todayKey = toLocalDateKey(nowMs);
    const repo = getSayloRepository();

    const profile = get().profile;
    const nextStreak = repairStreak
      ? Math.max(1, profile.currentStreak + (profile.lastActiveDate === todayKey ? 0 : 1))
      : computeNextStreak(profile.currentStreak, profile.lastActiveDate, todayKey, nowMs);

    const nextProfile: LearnerProfile = {
      ...profile,
      totalXp: profile.totalXp + xp,
      currentStreak: nextStreak,
      lastActiveDate: todayKey,
      updatedAt: nowMs,
    };

    const existingActivity = get().dailyActivity[todayKey];
    const activity: DailyActivity = {
      activityDate: todayKey,
      minutesStudied: (existingActivity?.minutesStudied ?? 0) + minutes,
      lessonsCompleted: existingActivity?.lessonsCompleted ?? 0,
      reviewsCompleted: (existingActivity?.reviewsCompleted ?? 0) + reviewsDelta,
      xpEarned: (existingActivity?.xpEarned ?? 0) + xp,
    };

    set({
      profile: nextProfile,
      dailyActivity: { ...get().dailyActivity, [todayKey]: activity },
    });

    await Promise.all([
      repo.saveProfile(nextProfile),
      repo.saveDailyActivity(activity),
    ]);
  },

  resolveMistake: async (createdAt) => {
    const remaining = get().mistakes.filter((m) => m.createdAt !== createdAt);
    set({ mistakes: remaining });
    await get().logPracticeActivity({ minutes: 1, xp: 15, reviewsDelta: 1 });
  },

  resetAllData: async () => {
    const snapshot = await getSayloRepository().resetAll();
    set(applySnapshot(snapshot));
  },
}));
