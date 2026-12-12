import type {
  AgeGroup,
  CefrLevel,
  FontScale,
  IslandLandmark,
  LearnerProfile,
  LearningGoal,
  SrsCard,
} from '../types/saylo';
import { isCardDue } from './fsrs';

const CEFR_RANK: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
};

export interface CompanionToneProfile {
  greeting: (name: string) => string;
  encouragement: string;
  reviewPrompt: string;
}

export function recommendFontScaleForAge(ageGroup: AgeGroup): FontScale {
  if (ageGroup === '55_plus') return 'large';
  return 'standard';
}

export function resolveCefrFromPlacement(correctCount: number): CefrLevel {
  if (correctCount >= 3) return 'B1';
  if (correctCount === 2) return 'A2';
  return 'A1';
}

export function getCompanionTone(ageGroup: AgeGroup): CompanionToneProfile {
  switch (ageGroup) {
    case 'under_18':
      return {
        greeting: (name) => `Hey ${name}, ready to light up your island?`,
        encouragement: 'Nice move. One more step and this landmark glows.',
        reviewPrompt: 'A few words on my aura are fading. Quick refresh?',
      };
    case '55_plus':
      return {
        greeting: (name) => `Welcome back, ${name}. Take it at your own pace.`,
        encouragement: 'Steady progress. Clear, calm repetition builds lasting memory.',
        reviewPrompt: 'Some phrases are ready for a gentle review today.',
      };
    case '36_55':
      return {
        greeting: (name) => `Good to see you, ${name}. Ready for today's focus?`,
        encouragement: 'Solid work. You are turning passive phrases into active speech.',
        reviewPrompt: 'Review a few fading phrases to keep your landmarks bright.',
      };
    default:
      return {
        greeting: (name) => `Welcome back, ${name}. Let's build today's flow.`,
        encouragement: 'Clean answer. That phrase just locked into your memory.',
        reviewPrompt: 'Some words are starting to fade. Tap to sharpen them.',
      };
  }
}

// Content-based recommender scoring landmarks by user goals, CEFR fit, and live FSRS due count.
export function rankLandmarksForLearner(
  landmarks: IslandLandmark[],
  profile: Pick<LearnerProfile, 'goals' | 'cefrLevel'>,
  cards: SrsCard[],
  nowMs: number
): IslandLandmark[] {
  const userRank = CEFR_RANK[profile.cefrLevel];
  const goalSet = new Set<LearningGoal>(profile.goals);

  const scored = landmarks.map((landmark, originalIndex) => {
    const goalOverlap = landmark.goalTags.filter((tag) => goalSet.has(tag)).length;
    const cefrDistance = Math.abs(CEFR_RANK[landmark.cefr] - userRank);
    const dueCount = cards.filter(
      (c) => c.unitId === landmark.id && isCardDue(c, nowMs)
    ).length;

    const score =
      goalOverlap * 3.0 +
      (dueCount > 0 ? 2.5 : 0) +
      Math.max(0, 2 - cefrDistance) * 1.5 -
      originalIndex * 0.05;

    return { landmark, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.landmark);
}

export function getSloEvolutionStage(masteredWordCount: number): {
  stage: 1 | 2 | 3 | 4;
  label: string;
  nextThreshold: number | null;
} {
  if (masteredWordCount >= 40) {
    return { stage: 4, label: 'Fluent', nextThreshold: null };
  }
  if (masteredWordCount >= 24) {
    return { stage: 3, label: 'Explorer', nextThreshold: 40 };
  }
  if (masteredWordCount >= 10) {
    return { stage: 2, label: 'Sprout', nextThreshold: 24 };
  }
  return { stage: 1, label: 'Seed', nextThreshold: 10 };
}

export interface LearnerReadinessSummary {
  overallPercent: number;
  milestoneRatio: number;
  sceneRatio: number;
  vocabRatio: number;
  tierLabel: 'Getting Started' | 'Building Flow' | 'Confident Speaker' | 'Ready Worldwide';
}

// Weighted offline readiness score blending step milestones (50%), live scenes (30%), and practiced Vault cards (20%).
export function computeLearnerReadiness(params: {
  completedMilestones: number;
  totalMilestones: number;
  completedScenes: number;
  totalScenes: number;
  practicedCards: number;
  totalCards: number;
}): LearnerReadinessSummary {
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  const milestoneRatio =
    params.totalMilestones > 0 ? clamp(params.completedMilestones / params.totalMilestones) : 0;
  const sceneRatio =
    params.totalScenes > 0 ? clamp(params.completedScenes / params.totalScenes) : 0;
  const vocabRatio =
    params.totalCards > 0 ? clamp(params.practicedCards / params.totalCards) : 0;

  const overallPercent = Math.round((milestoneRatio * 0.5 + sceneRatio * 0.3 + vocabRatio * 0.2) * 100);

  const tierLabel =
    overallPercent >= 80
      ? 'Ready Worldwide'
      : overallPercent >= 50
      ? 'Confident Speaker'
      : overallPercent >= 20
      ? 'Building Flow'
      : 'Getting Started';

  return {
    overallPercent,
    milestoneRatio,
    sceneRatio,
    vocabRatio,
    tierLabel,
  };
}
