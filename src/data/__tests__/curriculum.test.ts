import { describe, expect, it } from 'vitest';
import {
  INITIAL_SRS_CARDS,
  ISLAND_LANDMARKS,
  PLACEMENT_QUESTIONS,
} from '../curriculum';
import { GRAMMAR_TIPS } from '../grammarTips';
import { LIVE_SCENES } from '../scenes';
import {
  COURSE_PHASES,
  getStepsForPhase,
  isPhaseUnlocked,
  isStepUnlocked,
  MASTERY_STEPS,
} from '../masteryPath';
import { SPEAK_SHADOW_DRILLS, SPEAK_VOICE_PROMPTS } from '../speakDrills';

describe('Curriculum, Live Scenes & Grammar Integrity', () => {
  it('links every challenge to valid grammar tips and SRS cards', () => {
    const validCardIds = new Set(INITIAL_SRS_CARDS.map((c) => c.cardId));
    const validTipIds = new Set(Object.keys(GRAMMAR_TIPS));

    expect(ISLAND_LANDMARKS.length).toBe(5);
    let totalLessons = 0;
    let totalChallenges = 0;

    for (const landmark of ISLAND_LANDMARKS) {
      expect(landmark.lessons.length).toBeGreaterThanOrEqual(3);
      for (const lesson of landmark.lessons) {
        totalLessons++;
        expect(lesson.unitId).toBe(landmark.id);
        expect(lesson.challenges.length).toBeGreaterThanOrEqual(2);
        for (const ch of lesson.challenges) {
          totalChallenges++;
          expect(validTipIds.has(ch.grammarTipId)).toBe(true);
          for (const cid of ch.cardIds) {
            expect(validCardIds.has(cid)).toBe(true);
          }
          if (ch.type === 'listen_choose') {
            expect(ch.options).toContain(ch.primaryAnswer);
          }
          if (ch.type === 'match_pairs') {
            expect((ch.pairs ?? []).length).toBeGreaterThanOrEqual(3);
          }
        }
      }
    }

    expect(totalLessons).toBe(15);
    expect(totalChallenges).toBeGreaterThanOrEqual(40);
  });

  it('provides valid placement questions with answer included in options', () => {
    expect(PLACEMENT_QUESTIONS).toHaveLength(3);
    for (const q of PLACEMENT_QUESTIONS) {
      expect(q.options).toContain(q.correctAnswer);
    }
  });

  it('links every Live Scene dialogue turn to valid grammar tips and SRS cards', () => {
    const validCardIds = new Set(INITIAL_SRS_CARDS.map((c) => c.cardId));
    const validTipIds = new Set(Object.keys(GRAMMAR_TIPS));

    expect(LIVE_SCENES).toHaveLength(7);
    for (const scene of LIVE_SCENES) {
      expect(scene.turns).toHaveLength(3);
      for (const turn of scene.turns) {
        expect(validTipIds.has(turn.grammarTipId)).toBe(true);
        for (const cid of turn.cardIds) {
          expect(validCardIds.has(cid)).toBe(true);
        }
      }
    }
  });

  it('links every Step-by-Step Mastery milestone to valid grammar tips and cards', () => {
    const validCardIds = new Set(INITIAL_SRS_CARDS.map((c) => c.cardId));
    const validTipIds = new Set(Object.keys(GRAMMAR_TIPS));

    expect(COURSE_PHASES.length).toBe(6);
    expect(MASTERY_STEPS.length).toBe(76);
    expect(getStepsForPhase(1).length).toBe(16);
    expect(INITIAL_SRS_CARDS.length).toBe(50);
    expect(Object.keys(GRAMMAR_TIPS).length).toBe(25);
    expect(SPEAK_SHADOW_DRILLS.length).toBe(15);
    expect(SPEAK_VOICE_PROMPTS.length).toBe(5);
    for (const st of MASTERY_STEPS) {
      expect(validTipIds.has(st.grammarTipId)).toBe(true);
      expect(st.practiceItems.length).toBeGreaterThanOrEqual(2);
      for (const item of st.practiceItems) {
        for (const cid of item.cardIds) {
          expect(validCardIds.has(cid)).toBe(true);
        }
      }
    }

    // Sequential locked progression check (Phase 1 Step 1 unlocked, Step 2 locked until Step 1 done)
    const p1Steps = getStepsForPhase(1);
    expect(isPhaseUnlocked(1, {}, 'A1')).toBe(true);
    expect(isPhaseUnlocked(2, {}, 'A1')).toBe(false);
    expect(isStepUnlocked(p1Steps[0], {}, 'A1')).toBe(true);
    expect(isStepUnlocked(p1Steps[1], {}, 'A1')).toBe(false);
    const afterStep1 = {
      [p1Steps[0].id]: {
        lessonId: p1Steps[0].id,
        unitId: p1Steps[0].unitId,
        status: 'completed' as const,
        bestAccuracy: 1,
        attempts: 1,
        completedAt: 1,
        updatedAt: 1,
      },
    };
    expect(isStepUnlocked(p1Steps[1], afterStep1, 'A1')).toBe(true);
  });
});
