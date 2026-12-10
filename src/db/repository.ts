import type {
  DailyActivity,
  LearnerProfile,
  LessonProgress,
  MistakeEntry,
  SrsCard,
} from '../types/saylo';
import { DATABASE_VERSION, MIGRATION_V1_SQL } from './schema';
import {
  createDefaultProfile,
  createDefaultSnapshot,
  mergeSeededCards,
  type PersistedSnapshot,
  type SayloRepository,
} from './types';

export { createDefaultProfile, type PersistedSnapshot, type SayloRepository } from './types';

class MemoryRepository implements SayloRepository {
  private snap: PersistedSnapshot = createDefaultSnapshot(Date.now());

  async loadSnapshot(): Promise<PersistedSnapshot> {
    return this.snap;
  }

  async saveProfile(profile: LearnerProfile): Promise<void> {
    this.snap.profile = profile;
  }

  async saveLessonProgress(progress: LessonProgress): Promise<void> {
    this.snap.lessonProgress[progress.lessonId] = progress;
  }

  async saveSrsCard(card: SrsCard): Promise<void> {
    const idx = this.snap.srsCards.findIndex((c) => c.cardId === card.cardId);
    if (idx >= 0) this.snap.srsCards[idx] = card;
    else this.snap.srsCards.push(card);
  }

  async logMistake(entry: MistakeEntry): Promise<void> {
    this.snap.mistakes = [entry, ...this.snap.mistakes].slice(0, 100);
  }

  async saveDailyActivity(activity: DailyActivity): Promise<void> {
    this.snap.dailyActivity[activity.activityDate] = activity;
  }

  async resetAll(): Promise<PersistedSnapshot> {
    this.snap = createDefaultSnapshot(Date.now());
    return this.snap;
  }
}

class NativeSqliteRepository implements SayloRepository {
  private dbPromise: Promise<import('expo-sqlite').SQLiteDatabase> | null = null;

  private async getDb(): Promise<import('expo-sqlite').SQLiteDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = (async () => {
        const SQLite = await import('expo-sqlite');
        const db = await SQLite.openDatabaseAsync('saylo.db');
        const row = await db.getFirstAsync<{ user_version: number }>(
          'PRAGMA user_version;'
        );
        const currentVersion = row?.user_version ?? 0;

        if (currentVersion < DATABASE_VERSION) {
          await db.execAsync(MIGRATION_V1_SQL);
          await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION};`);
        }
        return db;
      })();
    }
    return this.dbPromise;
  }

  async loadSnapshot(): Promise<PersistedSnapshot> {
    const db = await this.getDb();
    const nowMs = Date.now();

    const profileRow = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM learner_profile WHERE id = 1;'
    );

    let profile: LearnerProfile;
    if (!profileRow) {
      profile = createDefaultProfile(nowMs);
      await this.saveProfile(profile);
    } else {
      profile = {
        displayName: String(profileRow.display_name ?? 'Learner'),
        nativeLanguage: profileRow.native_language as LearnerProfile['nativeLanguage'],
        ageGroup: profileRow.age_group as LearnerProfile['ageGroup'],
        goals: JSON.parse(String(profileRow.goals_json ?? '["everyday"]')),
        dailyMinutes: Number(profileRow.daily_minutes ?? 10) as 5 | 10 | 20,
        cefrLevel: profileRow.cefr_level as LearnerProfile['cefrLevel'],
        fontScale: profileRow.font_scale as LearnerProfile['fontScale'],
        themeMode: (profileRow.theme_mode ?? 'light') as LearnerProfile['themeMode'],
        reducedMotion: Boolean(profileRow.reduced_motion),
        onboardingCompleted: Boolean(profileRow.onboarding_completed),
        totalXp: Number(profileRow.total_xp ?? 0),
        currentStreak: Number(profileRow.current_streak ?? 0),
        lastActiveDate: profileRow.last_active_date
          ? String(profileRow.last_active_date)
          : null,
        createdAt: Number(profileRow.created_at ?? nowMs),
        updatedAt: Number(profileRow.updated_at ?? nowMs),
      };
    }

    const progressRows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM lesson_progress;'
    );
    const lessonProgress: Record<string, LessonProgress> = {};
    for (const r of progressRows) {
      const id = String(r.lesson_id);
      lessonProgress[id] = {
        lessonId: id,
        unitId: String(r.unit_id),
        status: r.status as LessonProgress['status'],
        bestAccuracy: Number(r.best_accuracy ?? 0),
        attempts: Number(r.attempts ?? 0),
        completedAt: r.completed_at ? Number(r.completed_at) : null,
        updatedAt: Number(r.updated_at ?? nowMs),
      };
    }

    const cardRows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM srs_cards;'
    );
    const existingCards: SrsCard[] = cardRows.map((r) => ({
      cardId: String(r.card_id),
      unitId: String(r.unit_id),
      term: String(r.term),
      meaning: String(r.meaning),
      exampleSentence: String(r.example_sentence),
      phonetic: r.phonetic ? String(r.phonetic) : undefined,
      grammarTag: String(r.grammar_tag),
      difficulty: Number(r.difficulty ?? 5.0),
      stability: Number(r.stability ?? 0.4),
      reps: Number(r.reps ?? 0),
      lapses: Number(r.lapses ?? 0),
      state: r.state as SrsCard['state'],
      lastReviewedAt: r.last_reviewed_at ? Number(r.last_reviewed_at) : null,
      dueAt: Number(r.due_at ?? nowMs),
    }));

    const srsCards = mergeSeededCards(existingCards, nowMs);
    if (existingCards.length < srsCards.length) {
      for (const card of srsCards) {
        await this.saveSrsCard(card);
      }
    }

    const mistakeRows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM mistake_log ORDER BY created_at DESC LIMIT 100;'
    );
    const mistakes: MistakeEntry[] = mistakeRows.map((r) => ({
      id: Number(r.id),
      lessonId: String(r.lesson_id),
      challengeId: String(r.challenge_id),
      cardId: r.card_id ? String(r.card_id) : null,
      userAnswer: String(r.user_answer),
      expectedAnswer: String(r.expected_answer),
      grammarTipId: r.grammar_tip_id ? String(r.grammar_tip_id) : null,
      createdAt: Number(r.created_at ?? nowMs),
    }));

    const activityRows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM daily_activity;'
    );
    const dailyActivity: Record<string, DailyActivity> = {};
    for (const r of activityRows) {
      const date = String(r.activity_date);
      dailyActivity[date] = {
        activityDate: date,
        minutesStudied: Number(r.minutes_studied ?? 0),
        lessonsCompleted: Number(r.lessons_completed ?? 0),
        reviewsCompleted: Number(r.reviews_completed ?? 0),
        xpEarned: Number(r.xp_earned ?? 0),
      };
    }

    return { profile, lessonProgress, srsCards, mistakes, dailyActivity };
  }

  async saveProfile(profile: LearnerProfile): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT OR REPLACE INTO learner_profile (
        id, display_name, native_language, age_group, goals_json, daily_minutes,
        cefr_level, font_scale, theme_mode, reduced_motion, onboarding_completed,
        total_xp, current_streak, last_active_date, created_at, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        profile.displayName,
        profile.nativeLanguage,
        profile.ageGroup,
        JSON.stringify(profile.goals),
        profile.dailyMinutes,
        profile.cefrLevel,
        profile.fontScale,
        profile.themeMode,
        profile.reducedMotion ? 1 : 0,
        profile.onboardingCompleted ? 1 : 0,
        profile.totalXp,
        profile.currentStreak,
        profile.lastActiveDate,
        profile.createdAt,
        profile.updatedAt,
      ]
    );
  }

  async saveLessonProgress(progress: LessonProgress): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT OR REPLACE INTO lesson_progress (
        lesson_id, unit_id, status, best_accuracy, attempts, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        progress.lessonId,
        progress.unitId,
        progress.status,
        progress.bestAccuracy,
        progress.attempts,
        progress.completedAt,
        progress.updatedAt,
      ]
    );
  }

  async saveSrsCard(card: SrsCard): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT OR REPLACE INTO srs_cards (
        card_id, unit_id, term, meaning, example_sentence, phonetic, grammar_tag,
        difficulty, stability, reps, lapses, state, last_reviewed_at, due_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        card.cardId,
        card.unitId,
        card.term,
        card.meaning,
        card.exampleSentence,
        card.phonetic ?? null,
        card.grammarTag,
        card.difficulty,
        card.stability,
        card.reps,
        card.lapses,
        card.state,
        card.lastReviewedAt,
        card.dueAt,
      ]
    );
  }

  async logMistake(entry: MistakeEntry): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO mistake_log (
        lesson_id, challenge_id, card_id, user_answer, expected_answer, grammar_tip_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        entry.lessonId,
        entry.challengeId,
        entry.cardId,
        entry.userAnswer,
        entry.expectedAnswer,
        entry.grammarTipId,
        entry.createdAt,
      ]
    );
  }

  async saveDailyActivity(activity: DailyActivity): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT OR REPLACE INTO daily_activity (
        activity_date, minutes_studied, lessons_completed, reviews_completed, xp_earned
      ) VALUES (?, ?, ?, ?, ?);`,
      [
        activity.activityDate,
        activity.minutesStudied,
        activity.lessonsCompleted,
        activity.reviewsCompleted,
        activity.xpEarned,
      ]
    );
  }

  async resetAll(): Promise<PersistedSnapshot> {
    const db = await this.getDb();
    await db.execAsync(`
      DELETE FROM learner_profile;
      DELETE FROM lesson_progress;
      DELETE FROM srs_cards;
      DELETE FROM mistake_log;
      DELETE FROM daily_activity;
    `);
    return this.loadSnapshot();
  }
}

let singletonRepo: SayloRepository | null = null;

export function getSayloRepository(): SayloRepository {
  if (!singletonRepo) {
    // Use in-memory repository in Vitest/Node unit tests where native SQLite is absent.
    const isTestEnv =
      typeof process !== 'undefined' && Boolean(process.env?.VITEST);
    singletonRepo = isTestEnv
      ? new MemoryRepository()
      : new NativeSqliteRepository();
  }
  return singletonRepo;
}
