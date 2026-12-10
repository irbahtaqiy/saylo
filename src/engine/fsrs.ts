import type { FsrsGrade, SrsCard } from '../types/saylo';

const MS_PER_DAY = 86_400_000;
const MIN_DIFFICULTY = 1.0;
const MAX_DIFFICULTY = 10.0;
const MIN_STABILITY = 0.1;

// Default FSRS-5 inspired weights calibrated for 90% target retention.
const W = {
  initStability: [0.4, 1.1, 2.8, 6.2] as const,
  d0Base: 4.93,
  d0Step: 0.94,
  dDelta: 0.86,
  meanReversionWeight: 0.08,
  recallGrowth: 1.45,
  stabilityDecayAlpha: 0.15,
  hardPenalty: 0.65,
  easyBonus: 1.32,
  lapseMultiplier: 0.35,
  lapseDifficultyExp: 0.25,
  lapseStabilityExp: 0.2,
  // FSRS-4.5/5 forgetting curve parameters so R(S, S) === 0.90 exactly.
  decay: -0.5,
  factor: 19 / 81,
};

export interface ReviewTelemetry {
  correct: boolean;
  usedHint: boolean;
  hadTypo: boolean;
  responseTimeMs: number;
}

export interface FsrsScheduleResult {
  card: SrsCard;
  intervalDays: number;
  retrievabilityBefore: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeRetrievability(elapsedDays: number, stability: number): number {
  if (elapsedDays <= 0) return 1;
  const safeS = Math.max(MIN_STABILITY, stability);
  return Math.pow(1 + (W.factor * elapsedDays) / safeS, W.decay);
}

export function computeIntervalDays(stability: number, targetRetention = 0.9): number {
  const safeR = clamp(targetRetention, 0.5, 0.99);
  const raw = (stability / W.factor) * (Math.pow(safeR, 1 / W.decay) - 1);
  return Math.max(1, Math.round(raw));
}

export function inferImplicitGrade(telemetry: ReviewTelemetry): FsrsGrade {
  if (!telemetry.correct) return 1;
  if (telemetry.usedHint || telemetry.hadTypo || telemetry.responseTimeMs > 12_000) {
    return 2;
  }
  if (telemetry.responseTimeMs < 3_500) {
    return 4;
  }
  return 3;
}

function initialDifficulty(grade: FsrsGrade): number {
  return clamp(W.d0Base - (grade - 3) * W.d0Step, MIN_DIFFICULTY, MAX_DIFFICULTY);
}

function nextDifficulty(currentD: number, grade: FsrsGrade): number {
  const delta = -W.dDelta * (grade - 3);
  const shifted = currentD + delta;
  const meanReverted =
    W.meanReversionWeight * initialDifficulty(3) +
    (1 - W.meanReversionWeight) * shifted;
  return clamp(Number(meanReverted.toFixed(4)), MIN_DIFFICULTY, MAX_DIFFICULTY);
}

function nextRecallStability(
  difficulty: number,
  stability: number,
  retrievability: number,
  grade: FsrsGrade
): number {
  const gradeModifier =
    grade === 2 ? W.hardPenalty : grade === 4 ? W.easyBonus : 1.0;
  const difficultyFactor = Math.max(1, 11 - difficulty);
  const spacingGain = Math.exp(W.recallGrowth * (1 - retrievability)) - 1;
  const diminishing = Math.pow(Math.max(MIN_STABILITY, stability), -W.stabilityDecayAlpha);

  const multiplier =
    1 + 0.25 * difficultyFactor * diminishing * Math.max(0.2, spacingGain) * gradeModifier;
  return Math.max(MIN_STABILITY, Number((stability * multiplier).toFixed(4)));
}

function nextLapseStability(
  difficulty: number,
  stability: number,
  retrievability: number
): number {
  const safeS = Math.max(MIN_STABILITY, stability);
  const dropped =
    W.lapseMultiplier *
    Math.pow(difficulty, -W.lapseDifficultyExp) *
    (Math.pow(safeS + 1, W.lapseStabilityExp) - 1) *
    Math.exp(0.8 * (1 - retrievability));
  return clamp(Number(dropped.toFixed(4)), MIN_STABILITY, safeS);
}

export function scheduleFsrsCard(
  card: SrsCard,
  grade: FsrsGrade,
  nowMs: number,
  targetRetention = 0.9
): FsrsScheduleResult {
  const isFirstReview = card.reps === 0 || card.lastReviewedAt === null;

  if (isFirstReview) {
    const stability = W.initStability[grade - 1];
    const difficulty = initialDifficulty(grade);
    const intervalDays = grade === 1 ? 0 : computeIntervalDays(stability, targetRetention);
    const dueAt =
      grade === 1 ? nowMs + 10 * 60_000 : nowMs + intervalDays * MS_PER_DAY;

    return {
      card: {
        ...card,
        difficulty,
        stability,
        reps: 1,
        lapses: grade === 1 ? card.lapses + 1 : card.lapses,
        state: grade === 1 ? 'learning' : 'review',
        lastReviewedAt: nowMs,
        dueAt,
      },
      intervalDays,
      retrievabilityBefore: 1,
    };
  }

  const elapsedDays = Math.max(0, (nowMs - card.lastReviewedAt!) / MS_PER_DAY);
  const retrievabilityBefore = computeRetrievability(elapsedDays, card.stability);
  const updatedDifficulty = nextDifficulty(card.difficulty, grade);

  if (grade === 1) {
    const lapsedStability = nextLapseStability(
      updatedDifficulty,
      card.stability,
      retrievabilityBefore
    );
    return {
      card: {
        ...card,
        difficulty: updatedDifficulty,
        stability: lapsedStability,
        reps: card.reps + 1,
        lapses: card.lapses + 1,
        state: 'relearning',
        lastReviewedAt: nowMs,
        dueAt: nowMs + 15 * 60_000,
      },
      intervalDays: 0,
      retrievabilityBefore,
    };
  }

  const boostedStability = nextRecallStability(
    updatedDifficulty,
    card.stability,
    retrievabilityBefore,
    grade
  );
  const intervalDays = computeIntervalDays(boostedStability, targetRetention);

  return {
    card: {
      ...card,
      difficulty: updatedDifficulty,
      stability: boostedStability,
      reps: card.reps + 1,
      state: 'review',
      lastReviewedAt: nowMs,
      dueAt: nowMs + intervalDays * MS_PER_DAY,
    },
    intervalDays,
    retrievabilityBefore,
  };
}

export function getCardRetrievability(card: SrsCard, nowMs: number): number {
  if (card.reps === 0 || card.lastReviewedAt === null) return 0;
  const elapsedDays = Math.max(0, (nowMs - card.lastReviewedAt) / MS_PER_DAY);
  return computeRetrievability(elapsedDays, card.stability);
}

export function isCardDue(card: SrsCard, nowMs: number): boolean {
  return card.reps > 0 && card.dueAt <= nowMs;
}
