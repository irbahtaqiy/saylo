import type {
  DailyActivity,
  LearnerProfile,
  LessonProgress,
  MistakeEntry,
  SrsCard,
} from '../types/saylo';
import {
  createDefaultProfile,
  createDefaultSnapshot,
  mergeSeededCards,
  type PersistedSnapshot,
  type SayloRepository,
} from './types';

export { createDefaultProfile, type PersistedSnapshot, type SayloRepository } from './types';

const WEB_STORAGE_KEY = 'saylo.offline.v1';

class LocalStorageRepository implements SayloRepository {
  private memoryFallback: PersistedSnapshot | null = null;

  private read(): PersistedSnapshot {
    const nowMs = Date.now();
    if (typeof window === 'undefined' || !window.localStorage) {
      if (!this.memoryFallback) {
        this.memoryFallback = createDefaultSnapshot(nowMs);
      }
      return this.memoryFallback;
    }

    try {
      const raw = window.localStorage.getItem(WEB_STORAGE_KEY);
      if (!raw) {
        const fresh = createDefaultSnapshot(nowMs);
        this.write(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as Partial<PersistedSnapshot>;
      return {
        profile: { ...createDefaultProfile(nowMs), ...(parsed.profile ?? {}) },
        lessonProgress: parsed.lessonProgress ?? {},
        srsCards: mergeSeededCards(parsed.srsCards ?? [], nowMs),
        mistakes: parsed.mistakes ?? [],
        dailyActivity: parsed.dailyActivity ?? {},
      };
    } catch {
      const fresh = createDefaultSnapshot(nowMs);
      this.write(fresh);
      return fresh;
    }
  }

  private write(snapshot: PersistedSnapshot): void {
    this.memoryFallback = snapshot;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Private-mode storage quota falls back cleanly to memory.
      }
    }
  }

  async loadSnapshot(): Promise<PersistedSnapshot> {
    return this.read();
  }

  async saveProfile(profile: LearnerProfile): Promise<void> {
    const snap = this.read();
    snap.profile = profile;
    this.write(snap);
  }

  async saveLessonProgress(progress: LessonProgress): Promise<void> {
    const snap = this.read();
    snap.lessonProgress[progress.lessonId] = progress;
    this.write(snap);
  }

  async saveSrsCard(card: SrsCard): Promise<void> {
    const snap = this.read();
    const idx = snap.srsCards.findIndex((c) => c.cardId === card.cardId);
    if (idx >= 0) {
      snap.srsCards[idx] = card;
    } else {
      snap.srsCards.push(card);
    }
    this.write(snap);
  }

  async logMistake(entry: MistakeEntry): Promise<void> {
    const snap = this.read();
    snap.mistakes = [entry, ...snap.mistakes].slice(0, 100);
    this.write(snap);
  }

  async saveDailyActivity(activity: DailyActivity): Promise<void> {
    const snap = this.read();
    snap.dailyActivity[activity.activityDate] = activity;
    this.write(snap);
  }

  async resetAll(): Promise<PersistedSnapshot> {
    const fresh = createDefaultSnapshot(Date.now());
    this.write(fresh);
    return fresh;
  }
}

let singletonRepo: SayloRepository | null = null;

export function getSayloRepository(): SayloRepository {
  if (!singletonRepo) {
    singletonRepo = new LocalStorageRepository();
  }
  return singletonRepo;
}
