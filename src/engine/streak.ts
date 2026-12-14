import type { DailyActivity, LearnerProfile, LessonProgress, SrsCard } from '../types/saylo';

export type StreakStatus = 'lit' | 'at_risk' | 'frozen' | 'repairable' | 'fresh';

export interface StreakDayCell {
  dateKey: string;
  shortLabel: string;
  dayNumber: number;
  status: 'lit' | 'frozen' | 'today_pending' | 'missed';
  minutes: number;
  xp: number;
  lessons: number;
  isToday: boolean;
}

export interface DailyQuestItem {
  id: string;
  title: string;
  subtitle: string;
  current: number;
  target: number;
  xpReward: number;
  completed: boolean;
}

export interface StreakMilestoneItem {
  days: number;
  title: string;
  subtitle: string;
  unlocked: boolean;
  progressPct: number;
  remainingDays: number;
}

export interface StreakSnapshot {
  displayStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  weeklyXp: number;
  weeklyMinutes: number;
  dailyGoalMinutes: number;
  dailyGoalPercent: number;
  status: StreakStatus;
  tierLabel: string;
  nextMilestone: number;
  freezesAvailable: number;
  lessonsUntilNextShield: number;
  practicedToday: boolean;
  todayMinutes: number;
  todayXp: number;
  todayLessons: number;
  todayReviews: number;
  weekCells: StreakDayCell[];
  monthCells: StreakDayCell[];
  dailyQuests: DailyQuestItem[];
  milestones: StreakMilestoneItem[];
}

export interface SkillRadarScores {
  grammar: number;
  speaking: number;
  vocabulary: number;
  dialogues: number;
  consistency: number;
}

const WEEKDAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_MS = 86_400_000;

const MILESTONE_LADDER: { days: number; title: string; subtitle: string }[] = [
  { days: 3, title: 'First Spark', subtitle: '3 consecutive days of English' },
  { days: 7, title: 'Week Flame', subtitle: 'Full 7-day learning rhythm' },
  { days: 14, title: 'Radiant Habit', subtitle: '2 weeks of steady speaking' },
  { days: 30, title: 'Monthly Master', subtitle: '30 days of natural fluency' },
  { days: 60, title: 'Sky Veteran', subtitle: '60 days unstoppable momentum' },
  { days: 100, title: 'Saylo Legend', subtitle: '100-day mastery society' },
];

export function toLocalDateKey(nowMs: number): string {
  const d = new Date(nowMs);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTierAndMilestone(streak: number): { tierLabel: string; nextMilestone: number } {
  if (streak >= 100) return { tierLabel: 'Saylo Legend', nextMilestone: 365 };
  if (streak >= 60) return { tierLabel: 'Sky Veteran', nextMilestone: 100 };
  if (streak >= 30) return { tierLabel: 'Monthly Master', nextMilestone: 60 };
  if (streak >= 14) return { tierLabel: 'Radiant Flame', nextMilestone: 30 };
  if (streak >= 7) return { tierLabel: 'Week Flame', nextMilestone: 14 };
  if (streak >= 3) return { tierLabel: 'First Spark', nextMilestone: 7 };
  if (streak >= 1) return { tierLabel: 'Kindled', nextMilestone: 3 };
  return { tierLabel: 'Ready to Ignite', nextMilestone: 3 };
}

function computeLongestStreakFromActivity(
  dailyActivity: Record<string, DailyActivity>,
  currentDisplay: number
): { longestStreak: number; totalActiveDays: number } {
  const activeDates = Object.entries(dailyActivity)
    .filter(
      ([, a]) =>
        a.minutesStudied > 0 ||
        a.lessonsCompleted > 0 ||
        a.reviewsCompleted > 0 ||
        a.xpEarned > 0
    )
    .map(([key]) => key)
    .sort();

  let best = currentDisplay;
  let run = 0;
  let prevMs: number | null = null;

  for (const key of activeDates) {
    const parts = key.split('-').map(Number);
    if (parts.length !== 3) continue;
    const ms = new Date(parts[0], parts[1] - 1, parts[2]).getTime();
    if (prevMs !== null && Math.round((ms - prevMs) / DAY_MS) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevMs = ms;
  }

  return {
    longestStreak: best,
    totalActiveDays: activeDates.length,
  };
}

/**
 * Pure deterministic Streak & Daily Quests engine.
 * Combines Duolingo continuity + Gentler Streak empathetic forgiveness + 100% free Freeze Shields.
 */
export function computeStreakSnapshot(params: {
  profile: LearnerProfile;
  dailyActivity: Record<string, DailyActivity>;
  completedLessonsCount: number;
  nowMs?: number;
}): StreakSnapshot {
  const nowMs = params.nowMs ?? Date.now();
  const todayKey = toLocalDateKey(nowMs);
  const yesterdayKey = toLocalDateKey(nowMs - DAY_MS);
  const twoDaysAgoKey = toLocalDateKey(nowMs - 2 * DAY_MS);

  const todayAct = params.dailyActivity[todayKey];
  const practicedToday = Boolean(
    todayAct &&
      (todayAct.minutesStudied > 0 ||
        todayAct.lessonsCompleted > 0 ||
        todayAct.reviewsCompleted > 0 ||
        todayAct.xpEarned > 0)
  );

  // Every learner gets 2 free streak freezes baseline + 1 extra per 5 completed lessons (capped at 3)
  const earnedFreezes = Math.min(3, 2 + Math.floor(params.completedLessonsCount / 5));
  const lessonsUntilNextShield =
    earnedFreezes >= 3 ? 0 : 5 - (params.completedLessonsCount % 5);

  const lastActive = params.profile.lastActiveDate;
  const rawStreak = Math.max(0, params.profile.currentStreak);

  let status: StreakStatus = 'fresh';
  let displayStreak = rawStreak;
  let freezesAvailable = earnedFreezes;

  if (practicedToday) {
    status = 'lit';
    displayStreak = Math.max(1, rawStreak);
  } else if (lastActive === yesterdayKey && rawStreak > 0) {
    status = 'at_risk';
    displayStreak = rawStreak;
  } else if (lastActive === twoDaysAgoKey && rawStreak > 0) {
    status = 'frozen';
    displayStreak = rawStreak;
    freezesAvailable = Math.max(0, earnedFreezes - 1);
  } else if (rawStreak > 0 && lastActive) {
    status = 'repairable';
    displayStreak = rawStreak;
  } else {
    status = 'fresh';
    displayStreak = 0;
  }

  const { tierLabel, nextMilestone } = getTierAndMilestone(displayStreak);
  const { longestStreak, totalActiveDays } = computeLongestStreakFromActivity(
    params.dailyActivity,
    displayStreak
  );

  // Build trailing 28-day cells (oldest -> today)
  const monthCells: StreakDayCell[] = [];
  for (let offset = 27; offset >= 0; offset--) {
    const cellMs = nowMs - offset * DAY_MS;
    const d = new Date(cellMs);
    const key = toLocalDateKey(cellMs);
    const act = params.dailyActivity[key];
    const isToday = offset === 0;
    const hasActivity = Boolean(
      act &&
        (act.minutesStudied > 0 ||
          act.lessonsCompleted > 0 ||
          act.reviewsCompleted > 0 ||
          act.xpEarned > 0)
    );

    let cellStatus: StreakDayCell['status'] = 'missed';
    if (hasActivity) {
      cellStatus = 'lit';
    } else if (isToday) {
      cellStatus = 'today_pending';
    } else if (offset === 1 && status === 'frozen') {
      cellStatus = 'frozen';
    }

    monthCells.push({
      dateKey: key,
      shortLabel: WEEKDAY_SHORT[d.getDay()],
      dayNumber: d.getDate(),
      status: cellStatus,
      minutes: act?.minutesStudied ?? 0,
      xp: act?.xpEarned ?? 0,
      lessons: act?.lessonsCompleted ?? 0,
      isToday,
    });
  }

  const weekCells = monthCells.slice(-7);
  const weeklyXp = weekCells.reduce((acc, c) => acc + c.xp, 0);
  const weeklyMinutes = weekCells.reduce((acc, c) => acc + c.minutes, 0);

  const todayMinutes = todayAct?.minutesStudied ?? 0;
  const todayXp = todayAct?.xpEarned ?? 0;
  const todayLessons = todayAct?.lessonsCompleted ?? 0;
  const todayReviews = todayAct?.reviewsCompleted ?? 0;
  const goalMins = params.profile.dailyMinutes;
  const dailyGoalPercent = Math.min(
    100,
    Math.round((todayMinutes / Math.max(1, goalMins)) * 100)
  );

  const dailyQuests: DailyQuestItem[] = [
    {
      id: 'quest-spark',
      title: 'Ignite Today’s Flame',
      subtitle: 'Finish 1 lesson or chat with Slo',
      current: Math.min(1, todayLessons + (todayReviews > 0 ? 1 : 0)),
      target: 1,
      xpReward: 25,
      completed: practicedToday,
    },
    {
      id: 'quest-minutes',
      title: `Study ${goalMins} Minutes`,
      subtitle: 'Stay consistent with your daily rhythm',
      current: Math.min(goalMins, todayMinutes),
      target: goalMins,
      xpReward: 30,
      completed: todayMinutes >= goalMins,
    },
    {
      id: 'quest-memory',
      title: 'Sharpen 3 Phrases',
      subtitle: 'Review cards, chat, or clear mistakes',
      current: Math.min(3, todayReviews + todayLessons),
      target: 3,
      xpReward: 20,
      completed: todayReviews + todayLessons >= 3,
    },
  ];

  const milestones: StreakMilestoneItem[] = MILESTONE_LADDER.map((m) => {
    const bestReached = Math.max(displayStreak, longestStreak);
    const unlocked = bestReached >= m.days;
    return {
      days: m.days,
      title: m.title,
      subtitle: m.subtitle,
      unlocked,
      progressPct: Math.min(100, Math.round((bestReached / m.days) * 100)),
      remainingDays: Math.max(0, m.days - bestReached),
    };
  });

  return {
    displayStreak,
    longestStreak,
    totalActiveDays,
    weeklyXp,
    weeklyMinutes,
    dailyGoalMinutes: goalMins,
    dailyGoalPercent,
    status,
    tierLabel,
    nextMilestone,
    freezesAvailable,
    lessonsUntilNextShield,
    practicedToday,
    todayMinutes,
    todayXp,
    todayLessons,
    todayReviews,
    weekCells,
    monthCells,
    dailyQuests,
    milestones,
  };
}

/**
 * 5-Pillar Dynamic Skill Radar computation (0.12..1.0 scale for clean visual polygon).
 */
export function computeSkillRadar(params: {
  lessonProgress: Record<string, LessonProgress>;
  srsCards: SrsCard[];
  totalMasterySteps: number;
  totalScenes: number;
  streakDays: number;
  activeDaysInMonth: number;
}): SkillRadarScores {
  const completedSteps = Object.values(params.lessonProgress).filter(
    (p) => !p.lessonId.startsWith('scene-') && p.status === 'completed'
  ).length;
  const completedScenes = Object.values(params.lessonProgress).filter(
    (p) => p.lessonId.startsWith('scene-') && p.status === 'completed'
  ).length;
  const practicedCards = params.srsCards.filter((c) => c.reps > 0).length;

  const grammarRaw = params.totalMasterySteps > 0 ? completedSteps / params.totalMasterySteps : 0;
  const dialogueRaw = params.totalScenes > 0 ? completedScenes / params.totalScenes : 0;
  const vocabRaw = params.srsCards.length > 0 ? practicedCards / params.srsCards.length : 0;
  const speakingRaw = Math.min(1, (completedSteps * 0.65 + completedScenes * 1.4) / 14);
  const consistencyRaw = Math.min(1, params.streakDays * 0.08 + params.activeDaysInMonth * 0.05);

  const floor = (v: number) => Math.round(Math.min(100, Math.max(12, v * 100)));

  return {
    grammar: floor(grammarRaw),
    speaking: floor(speakingRaw),
    vocabulary: floor(vocabRaw),
    dialogues: floor(dialogueRaw),
    consistency: floor(consistencyRaw),
  };
}
