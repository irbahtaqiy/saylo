import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

import { useSayloStore } from '../useSayloStore';
import { ISLAND_LANDMARKS } from '../../data/curriculum';
import { computeLandmarkVisualState } from '../../engine/isometric';

describe('End-to-End Saylo Store Flow', () => {
  beforeEach(async () => {
    await useSayloStore.getState().resetAllData();
  });

  it('completes onboarding, finishes a lesson, updates FSRS & landmark state, and reviews a card', async () => {
    const store = useSayloStore.getState();
    await store.completeOnboarding({
      displayName: 'Nadia',
      nativeLanguage: 'id',
      ageGroup: '18_35',
      goals: ['travel', 'everyday'],
      dailyMinutes: 10,
      cefrLevel: 'A1',
      fontScale: 'large',
    });

    expect(useSayloStore.getState().profile.onboardingCompleted).toBe(true);
    expect(useSayloStore.getState().profile.displayName).toBe('Nadia');
    expect(useSayloStore.getState().profile.fontScale).toBe('large');

    const cafe = ISLAND_LANDMARKS.find((l) => l.id === 'cafe')!;
    const lesson1 = cafe.lessons[0];

    // Record attempts for all challenges in lesson 1 (including a typo-accepted answer).
    for (const ch of lesson1.challenges) {
      await useSayloStore.getState().recordChallengeAttempt({
        lessonId: lesson1.id,
        challengeId: ch.id,
        cardIds: ch.cardIds,
        grammarTipId: ch.grammarTipId,
        userAnswer: ch.primaryAnswer,
        expectedAnswer: ch.primaryAnswer,
        telemetry: {
          correct: true,
          usedHint: false,
          hadTypo: ch.type === 'type_translate',
          responseTimeMs: 4200,
        },
      });
    }

    await useSayloStore.getState().completeLesson({
      lessonId: lesson1.id,
      unitId: cafe.id,
      accuracy: 1,
      xpReward: lesson1.xpReward,
      minutes: lesson1.estimatedMinutes,
    });

    const afterLesson = useSayloStore.getState();
    expect(afterLesson.profile.totalXp).toBe(lesson1.xpReward);
    expect(afterLesson.profile.currentStreak).toBe(1);
    expect(afterLesson.lessonProgress[lesson1.id]?.status).toBe('completed');

    const landmarkState = computeLandmarkVisualState(
      cafe,
      afterLesson.lessonProgress,
      afterLesson.srsCards,
      Date.now()
    );
    expect(landmarkState.state).toBe('building');
    expect(landmarkState.completedLessons).toBe(1);

    // Review one practiced card with FSRS Grade 3 (Good).
    const practicedCard = afterLesson.srsCards.find((c) => c.reps > 0)!;
    expect(practicedCard).toBeDefined();
    await useSayloStore.getState().reviewSrsCard(practicedCard.cardId, 3);

    const afterReview = useSayloStore.getState();
    expect(afterReview.profile.totalXp).toBe(lesson1.xpReward + 8);
    const updatedCard = afterReview.srsCards.find(
      (c) => c.cardId === practicedCard.cardId
    )!;
    expect(updatedCard.reps).toBe(practicedCard.reps + 1);
  });
});
