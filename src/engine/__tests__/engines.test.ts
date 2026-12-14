import { describe, expect, it } from 'vitest';
import {
  computeRetrievability,
  inferImplicitGrade,
  scheduleFsrsCard,
} from '../fsrs';
import { damerauLevenshtein, gradeAnswer, normalizeText } from '../grader';
import { polishEnglishSentence } from '../polisher';
import { scorePronunciation } from '../pronunciation';
import { generateSloChatReply } from '../sloChat';
import { computeSkillRadar, computeStreakSnapshot, toLocalDateKey } from '../streak';
import { lookupWordGloss, translateSentenceForLearner } from '../../data/wordDictionary';
import { buildChatCoachSummary, PHONEME_DRILLS } from '../../data/phonemeCoach';
import { PHRASE_CATEGORIES, SURVIVAL_PHRASES } from '../../data/phrasebook';
import { INTERACTIVE_STORIES } from '../../data/stories';
import { OfflineVocabSearchEngine } from '../search';
import {
  computeLearnerReadiness,
  getSloEvolutionStage,
  rankLandmarksForLearner,
  recommendFontScaleForAge,
  resolveCefrFromPlacement,
} from '../personalizer';
import {
  computeLandmarkVisualState,
  computeSloWordOrbit,
  isoProject,
  isoUnproject,
  sortForPaintersAlgorithm,
} from '../isometric';
import type { IslandLandmark, SrsCard } from '../../types/saylo';

const BASE_TIME = 1_700_000_000_000;
const DAY_MS = 86_400_000;

function makeCard(overrides: Partial<SrsCard> = {}): SrsCard {
  return {
    cardId: 'card-1',
    unitId: 'cafe',
    term: 'Could I have',
    meaning: 'Polite way to ask for something',
    exampleSentence: 'Could I have an iced coffee, please?',
    grammarTag: 'polite_request',
    difficulty: 5.0,
    stability: 0.4,
    reps: 0,
    lapses: 0,
    state: 'new',
    lastReviewedAt: null,
    dueAt: BASE_TIME,
    ...overrides,
  };
}

describe('Engine 1: Custom FSRS Spaced Repetition', () => {
  it('decays retrievability smoothly over elapsed days', () => {
    const r0 = computeRetrievability(0, 5);
    const rAtS = computeRetrievability(5, 5);
    const rLate = computeRetrievability(20, 5);
    expect(r0).toBe(1);
    expect(rAtS).toBeCloseTo(0.9, 5);
    expect(rLate).toBeLessThan(rAtS);
  });

  it('grows interval on Good recall and resets to relearning on lapse', () => {
    const first = scheduleFsrsCard(makeCard(), 3, BASE_TIME);
    expect(first.card.reps).toBe(1);
    expect(first.intervalDays).toBeGreaterThanOrEqual(1);

    const second = scheduleFsrsCard(
      first.card,
      3,
      BASE_TIME + first.intervalDays * DAY_MS
    );
    expect(second.card.stability).toBeGreaterThan(first.card.stability);

    const lapsed = scheduleFsrsCard(
      second.card,
      1,
      BASE_TIME + (first.intervalDays + 2) * DAY_MS
    );
    expect(lapsed.card.state).toBe('relearning');
    expect(lapsed.card.lapses).toBe(1);
    expect(lapsed.card.stability).toBeLessThan(second.card.stability);
  });

  it('infers implicit FSRS grades from lesson telemetry', () => {
    expect(
      inferImplicitGrade({
        correct: false,
        usedHint: false,
        hadTypo: false,
        responseTimeMs: 2000,
      })
    ).toBe(1);
    expect(
      inferImplicitGrade({
        correct: true,
        usedHint: true,
        hadTypo: false,
        responseTimeMs: 2000,
      })
    ).toBe(2);
    expect(
      inferImplicitGrade({
        correct: true,
        usedHint: false,
        hadTypo: false,
        responseTimeMs: 5000,
      })
    ).toBe(3);
    expect(
      inferImplicitGrade({
        correct: true,
        usedHint: false,
        hadTypo: false,
        responseTimeMs: 1800,
      })
    ).toBe(4);
  });
});

describe('Engine 2: Damerau-Levenshtein Typo-Tolerant Grader', () => {
  it('treats adjacent character transpositions as distance 1', () => {
    expect(damerauLevenshtein('cofefe', 'coffee')).toBe(1);
    expect(damerauLevenshtein('teh', 'the')).toBe(1);
  });

  it('normalizes contractions and punctuation cleanly', () => {
    expect(normalizeText("I'm ready!")).toBe('i am ready');
    const result = gradeAnswer("I'm going to the station.", 'I am going to the station');
    expect(result.status).toBe('EXACT');
  });

  it('accepts minor typos in longer words with a helpful hint', () => {
    const result = gradeAnswer(
      'Could I have an iced cofee please',
      'Could I have an iced coffee, please?'
    );
    expect(result.status).toBe('TYPO_ACCEPTED');
    expect(result.typoCount).toBe(1);
    expect(result.typoHint).toContain('cofee');
  });

  it('protects short grammar words from false typo forgiveness', () => {
    const result = gradeAnswer('She are my friend', 'She is my friend');
    expect(result.status).toBe('WRONG');
    expect(result.specificFeedback).toContain('She are my friend');
  });

  it('accepts longer natural replies with polite additions and minor typos', () => {
    const result = gradeAnswer(
      'the coffe is hot today. have a good day',
      'The coffee is hot today.'
    );
    expect(result.status).toBe('TYPO_ACCEPTED');
    expect(result.typoHint).toContain('coffe');
    expect(result.extraPoliteBonus).toContain('have a good day');
    expect(result.partnerReaction).toBeTruthy();
  });

  it('diagnoses exact missing linking verb from what the learner actually typed', () => {
    const result = gradeAnswer('the coffee hot today', 'The coffee is hot today.');
    expect(result.status).toBe('WRONG');
    expect(result.specificFeedback).toContain('the coffee hot today');
    expect(result.specificFeedback).toContain('"is"');
  });

  it('scores spoken pronunciation word by word with clear/close/missed tokens', () => {
    const clean = scorePronunciation(
      'Could I have an iced coffee please',
      'Could I have an iced coffee, please?'
    );
    expect(clean.scorePercent).toBe(100);
    expect(clean.tier).toBe('Crystal Clear');
    expect(clean.passed).toBe(true);

    const partial = scorePronunciation('The coffee hot today', 'The coffee is hot today.');
    expect(partial.words.some((w) => w.status === 'missed' && w.word === 'is')).toBe(true);
    expect(partial.coachTip).toContain('"is"');
  });

  it('polishes freeform English sentences offline with grammar and polite native rewrites', () => {
    const res = polishEnglishSentence('Give me a iced coffee');
    expect(res.corrected).toContain('an iced coffee');
    expect(res.naturalRewrite).toContain('Could I have');
    expect(res.fixes.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Engine 3: Offline TF-IDF + Norvig Search Engine', () => {
  it('ranks title matches higher and auto-corrects 1-edit query typos', () => {
    const engine = new OfflineVocabSearchEngine([
      {
        id: 'boarding',
        title: 'boarding pass',
        body: 'Document needed to enter the airplane at the airport gate.',
        tags: ['travel'],
      },
      {
        id: 'coffee',
        title: 'iced coffee',
        body: 'Cold brewed coffee ordered politely at a morning cafe.',
        tags: ['cafe'],
      },
    ]);

    const exact = engine.search('boarding');
    expect(exact.hits[0]?.id).toBe('boarding');
    expect(exact.correctedQuery).toBeNull();

    const typo = engine.search('cofee');
    expect(typo.correctedQuery).toBe('coffee');
    expect(typo.hits[0]?.id).toBe('coffee');
  });
});

describe('Engine 4: Content-Based Personalizer', () => {
  it('prioritizes landmarks matching learner goals and CEFR fit', () => {
    const landmarks: IslandLandmark[] = [
      {
        id: 'cafe',
        name: 'Morning Cafe',
        subtitle: 'Basics',
        cefr: 'A1',
        gridCol: 1,
        gridRow: 1,
        goalTags: ['everyday'],
        buildingType: 'cafe',
        lessons: [],
      },
      {
        id: 'studio',
        name: 'Work Studio',
        subtitle: 'Career',
        cefr: 'B1',
        gridCol: 2,
        gridRow: 2,
        goalTags: ['career'],
        buildingType: 'studio',
        lessons: [],
      },
    ];

    const ranked = rankLandmarksForLearner(
      landmarks,
      { goals: ['career'], cefrLevel: 'B1' },
      [],
      BASE_TIME
    );
    expect(ranked[0].id).toBe('studio');
    expect(recommendFontScaleForAge('55_plus')).toBe('large');
    expect(resolveCefrFromPlacement(3)).toBe('B1');
    expect(getSloEvolutionStage(25).label).toBe('Explorer');

    const readiness = computeLearnerReadiness({
      completedMilestones: 7,
      totalMilestones: 14,
      completedScenes: 4,
      totalScenes: 7,
      practicedCards: 20,
      totalCards: 40,
    });
    expect(readiness.overallPercent).toBeGreaterThanOrEqual(50);
    expect(readiness.tierLabel).toBe('Confident Speaker');
  });
});

describe('Engine 5: Isometric Projection & Slo Word Orbit', () => {
  it('round-trips grid coordinates through isoProject and isoUnproject', () => {
    const pt = isoProject(2, 3);
    const back = isoUnproject(pt.x, pt.y);
    expect(back).toEqual({ col: 2, row: 3 });
  });

  it('sorts landmarks back-to-front using Painters Algorithm', () => {
    const sorted = sortForPaintersAlgorithm([
      { id: 'front', gridCol: 2, gridRow: 2 },
      { id: 'back', gridCol: 0, gridRow: 1 },
      { id: 'mid', gridCol: 1, gridRow: 1 },
    ]);
    expect(sorted.map((s) => s.id)).toEqual(['back', 'mid', 'front']);
  });

  it('computes landmark state transitions and collision-free Slo word orbit', () => {
    const landmark: IslandLandmark = {
      id: 'cafe',
      name: 'Morning Cafe',
      subtitle: 'Basics',
      cefr: 'A1',
      gridCol: 1,
      gridRow: 1,
      goalTags: ['everyday'],
      buildingType: 'cafe',
      lessons: [
        {
          id: 'l1',
          unitId: 'cafe',
          title: 'L1',
          summary: 'S1',
          estimatedMinutes: 3,
          xpReward: 20,
          challenges: [],
        },
      ],
    };

    const lit = computeLandmarkVisualState(
      landmark,
      {
        l1: {
          lessonId: 'l1',
          unitId: 'cafe',
          status: 'completed',
          bestAccuracy: 1,
          attempts: 1,
          completedAt: BASE_TIME,
          updatedAt: BASE_TIME,
        },
      },
      [makeCard({ reps: 1, lastReviewedAt: BASE_TIME, dueAt: BASE_TIME + 3 * DAY_MS })],
      BASE_TIME + DAY_MS
    );
    expect(lit.state).toBe('lit');

    const dimmed = computeLandmarkVisualState(
      landmark,
      {
        l1: {
          lessonId: 'l1',
          unitId: 'cafe',
          status: 'completed',
          bestAccuracy: 1,
          attempts: 1,
          completedAt: BASE_TIME,
          updatedAt: BASE_TIME,
        },
      },
      [makeCard({ reps: 1, lastReviewedAt: BASE_TIME, dueAt: BASE_TIME + DAY_MS })],
      BASE_TIME + 2 * DAY_MS
    );
    expect(dimmed.state).toBe('dimmed');

    const orbit = computeSloWordOrbit(
      [
        makeCard({ cardId: 'c1', term: 'coffee', reps: 2, lastReviewedAt: BASE_TIME, dueAt: BASE_TIME + 5 * DAY_MS }),
        makeCard({ cardId: 'c2', term: 'please', reps: 1, lastReviewedAt: BASE_TIME - DAY_MS, dueAt: BASE_TIME }),
      ],
      BASE_TIME + DAY_MS,
      120,
      100
    );
    expect(orbit).toHaveLength(2);
    expect(orbit[0].x).not.toBe(orbit[1].x);
    expect(orbit[1].fading).toBe(true);
  });
});

describe('Engine 6: Offline Talk with Slo Conversational Coach', () => {
  it('replies contextually to coffee orders and polishes grammar inline', () => {
    const res = generateSloChatReply({
      userText: 'Give me a iced coffee',
      topic: 'travel',
      cefrLevel: 'A1',
      turnCount: 0,
    });
    expect(res.replyText.toLowerCase()).toMatch(/hot or iced|delicious|to go/);
    expect(res.polishedText).toContain('Could I have');
    expect(res.tipNote).toBeTruthy();
    expect(res.quickSuggestions.length).toBeGreaterThanOrEqual(2);
  });

  it('adapts follow-up questions for advanced career learners without redundant fixes', () => {
    const res = generateSloChatReply({
      userText: 'I have been leading a design project for our mobile app this quarter.',
      topic: 'career',
      cefrLevel: 'C1',
      turnCount: 1,
    });
    expect(res.replyText.toLowerCase()).toMatch(/ambitious|trade-off|challenge/);
    expect(res.mood).toBe('curious');
    expect(res.polishedText).toBeUndefined();
  });
});

describe('Engine 7: Streak, Free Freeze Shield & 5-Pillar Skill Radar', () => {
  it('auto-protects 1 missed day with a Free Streak Freeze and builds 28-day heatmap', () => {
    const now = new Date('2026-12-13T12:00:00Z').getTime();
    const twoDaysAgoKey = toLocalDateKey(now - 2 * DAY_MS);
    const snap = computeStreakSnapshot({
      profile: {
        displayName: 'Taqiy',
        nativeLanguage: 'id',
        ageGroup: '18_35',
        goals: ['everyday'],
        dailyMinutes: 10,
        cefrLevel: 'A1',
        fontScale: 'standard',
        themeMode: 'light',
        reducedMotion: false,
        onboardingCompleted: true,
        totalXp: 240,
        currentStreak: 5,
        lastActiveDate: twoDaysAgoKey,
        createdAt: now - 10 * DAY_MS,
        updatedAt: now - 2 * DAY_MS,
      },
      dailyActivity: {
        [twoDaysAgoKey]: {
          activityDate: twoDaysAgoKey,
          minutesStudied: 10,
          lessonsCompleted: 2,
          reviewsCompleted: 3,
          xpEarned: 80,
        },
      },
      completedLessonsCount: 5,
      nowMs: now,
    });

    expect(snap.status).toBe('frozen');
    expect(snap.displayStreak).toBe(5);
    expect(snap.freezesAvailable).toBe(2); // 3 earned - 1 used automatically
    expect(snap.weekCells).toHaveLength(7);
    expect(snap.monthCells).toHaveLength(28);
    expect(snap.dailyQuests).toHaveLength(3);
    expect(snap.longestStreak).toBeGreaterThanOrEqual(4);
    expect(snap.milestones).toHaveLength(6);
    expect(snap.milestones[0].unlocked).toBe(true); // 3d First Spark unlocked at 4d
    expect(snap.milestones[1].unlocked).toBe(false); // 7d Week Flame locked at 4d
    expect(snap.lessonsUntilNextShield).toBe(0); // already at 3 max shields
  });

  it('computes 5-pillar CEFR skill radar scores bounded between 12 and 100', () => {
    const radar = computeSkillRadar({
      lessonProgress: {
        'step-a1-1': {
          lessonId: 'step-a1-1',
          unitId: 'u1',
          status: 'completed',
          bestAccuracy: 1,
          attempts: 1,
          completedAt: BASE_TIME,
          updatedAt: BASE_TIME,
        },
        'scene-cafe': {
          lessonId: 'scene-cafe',
          unitId: 'cafe',
          status: 'completed',
          bestAccuracy: 1,
          attempts: 1,
          completedAt: BASE_TIME,
          updatedAt: BASE_TIME,
        },
      },
      srsCards: [makeCard({ reps: 2 }), makeCard({ cardId: 'c2', reps: 0 })],
      totalMasterySteps: 50,
      totalScenes: 7,
      streakDays: 7,
      activeDaysInMonth: 10,
    });

    expect(radar.vocabulary).toBe(50);
    expect(radar.consistency).toBeGreaterThanOrEqual(50);
    expect(radar.grammar).toBeGreaterThanOrEqual(12);
    expect(radar.speaking).toBeGreaterThanOrEqual(12);
  });
});

describe('Engine 8: Offline Tap-to-Translate English-Indonesian Dictionary', () => {
  it('translates individual tapped words and full CEFR sentences into natural Bahasa Indonesia', () => {
    const went = lookupWordGloss('went,', 'id');
    expect(went.id).toContain('pergi');
    expect(went.pos).toBe('verb');

    const although = lookupWordGloss('Although', 'id');
    expect(although.id).toContain('meskipun');

    const sent = translateSentenceForLearner('Could I have an iced oat latte, please?', 'id');
    expect(sent).toContain('oat latte');
    expect(sent.toLowerCase()).toContain('bolehkah');
  });
});

describe('Engine 9: Offline Sound Lab & Chat Coach Report', () => {
  it('provides 8 bilingual phoneme drills with minimal pairs and mouth cues', () => {
    expect(PHONEME_DRILLS).toHaveLength(8);
    expect(PHONEME_DRILLS.every((d) => d.ipa && d.mouthCueId && d.pairA.word !== d.pairB.word)).toBe(true);
  });

  it('analyzes conversation turns into fluency score and natural phrasing upgrades', () => {
    const report = buildChatCoachSummary([
      { sender: 'slo', text: 'Hey! How is your day?' },
      {
        sender: 'user',
        text: 'Yesterday I go to cafe',
        polishedText: 'Yesterday I went to the cafe.',
        tipNote: 'Use past tense "went".',
      },
      { sender: 'slo', text: 'Nice! What did you order?' },
      { sender: 'user', text: 'I ordered an iced oat latte and read a book.' },
    ]);

    expect(report.turnsSpoken).toBe(2);
    expect(report.wordsSpoken).toBeGreaterThanOrEqual(12);
    expect(report.naturalHits).toBe(1);
    expect(report.upgrades).toHaveLength(1);
    expect(report.fluencyScore).toBeGreaterThanOrEqual(54);
  });

  it('ships 30 offline bilingual survival phrases across 5 categories and 5 CEFR A1-C1 stories', () => {
    expect(PHRASE_CATEGORIES).toHaveLength(5);
    expect(SURVIVAL_PHRASES).toHaveLength(30);
    expect(SURVIVAL_PHRASES.every((p) => p.english && p.indonesian && p.phoneticHint)).toBe(true);
    expect(INTERACTIVE_STORIES.map((s) => s.level)).toEqual(['A1', 'A2', 'B1', 'B2', 'C1']);
  });

  it('coaches like a real bilingual English teacher without off-topic keyword traps', () => {
    // 1. Indonesian grammar question -> teaches real grammar rule + practice task
    const grammarReply = generateSloChatReply({
      userText: 'Jelasin bedanya am, is, are dong',
      topic: 'free',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(grammarReply.replyText.toLowerCase()).toContain('am / is / are');
    expect(grammarReply.teacherNote.toLowerCase()).toContain('wajib');
    expect(grammarReply.practiceTask.length).toBeGreaterThan(10);

    // 2. Indonesian vocab lookup -> uses real dictionary
    const vocabReply = generateSloChatReply({
      userText: 'apa arti crowded?',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 1,
      nativeLanguage: 'id',
    });
    expect(vocabReply.replyText.toLowerCase()).toContain('crowded');

    // 3. Student English mistake -> Indonesian L1 correction ("I am like" -> "I like")
    const fixReply = generateSloChatReply({
      userText: 'I am like coffee and I very hungry',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 2,
      nativeLanguage: 'id',
    });
    expect(fixReply.polishedText).toContain('I like coffee');
    expect(fixReply.polishedText).toContain('I am very hungry');
    expect(fixReply.isNatural).toBe(false);
    expect(fixReply.replyText.toLowerCase()).not.toContain('meet you, like');
    expect(fixReply.replyText.toLowerCase()).not.toContain('hot or iced');

    // 4. Self-intro by name -> greets student personally (NO airport Gate 12 trap!)
    const introReply = generateSloChatReply({
      userText: 'My name is Taqiy and I live in Indonesia',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(introReply.replyText).toContain('Taqiy');
    expect(introReply.replyText.toLowerCase()).not.toContain('gate 12');
  });

  it('understands context memory, prevents cafe/gate misfires, translates ID->EN, and grades multi-turn quizzes', () => {
    // A. Visiting a cafe yesterday MUST NOT trigger barista "hot or iced?"
    const cafeVisit = generateSloChatReply({
      userText: 'Yesterday I go to cafe with friend',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(cafeVisit.polishedText).toBe('Yesterday I went to a cafe with a friend.');
    expect(cafeVisit.replyText.toLowerCase()).toContain('cafe');
    expect(cafeVisit.replyText.toLowerCase()).not.toContain('hot or iced');

    // B. Real cafe order + multi-turn Barista memory continuity
    const baristaAsk = generateSloChatReply({
      userText: 'Could I have an iced latte, please?',
      topic: 'travel',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(baristaAsk.replyText.toLowerCase()).toContain('hot or iced');

    const baristaFollowUp = generateSloChatReply({
      userText: 'Iced, please, and to go.',
      topic: 'travel',
      cefrLevel: 'A1',
      turnCount: 1,
      nativeLanguage: 'id',
      history: [
        { id: 'u1', sender: 'user', text: 'Could I have an iced latte, please?', timestamp: 1 },
        { id: 's1', sender: 'slo', text: baristaAsk.replyText, timestamp: 2 },
      ],
    });
    expect(baristaFollowUp.replyText.toLowerCase()).toContain('coming right up');

    // C. Travel dream ("Japan") MUST NOT trigger "Gate 12"
    const japanTrip = generateSloChatReply({
      userText: 'I want to go to Japan next year',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(japanTrip.replyText).toContain('Japan');
    expect(japanTrip.replyText.toLowerCase()).not.toContain('gate 12');

    // D. Direct question TO Slo ("How are you?")
    const howAreYou = generateSloChatReply({
      userText: 'How are you?',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(howAreYou.replyText.toLowerCase()).toContain('thanks for asking');

    // E. Grammar comparison ("have vs has")
    const haveHas = generateSloChatReply({
      userText: 'Apa bedanya have dan has?',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(haveHas.replyText.toLowerCase()).toContain('have');
    expect(haveHas.replyText.toLowerCase()).toContain('has');

    // F. Indonesian -> English translation request
    const transReply = generateSloChatReply({
      userText: 'Bahasa inggrisnya saya mau makan nasi goreng',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(transReply.replyText.toLowerCase()).toContain('fried rice');

    // G. Vocab lookup: known word ("awkward") AND unknown word (never fake UI hint!)
    const knownWord = generateSloChatReply({
      userText: 'apa arti awkward?',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(knownWord.replyText.toLowerCase()).toContain('canggung');

    const unknownWord = generateSloChatReply({
      userText: 'apa arti flibbertigibbet?',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(unknownWord.replyText.toLowerCase()).not.toContain('ketuk suara');
    expect(unknownWord.replyText.toLowerCase()).toContain('dictionary');

    // H. Tricky Indonesian-L1 grammar fixes ("I am boring", "didn't went", "she don't")
    expect(polishEnglishSentence('I am boring').naturalRewrite).toBe('I am bored.');
    expect(polishEnglishSentence("Yesterday I didn't went to school").naturalRewrite).toBe(
      "Yesterday I didn't go to school."
    );
    expect(polishEnglishSentence("She don't like coffee").naturalRewrite).toBe(
      "She doesn't like coffee."
    );
    expect(polishEnglishSentence('I want go to Japan').naturalRewrite).toBe(
      'I want to go to Japan.'
    );

    // I. Interactive multi-turn Quiz + Name memory across turns
    const quizStart = generateSloChatReply({
      userText: 'Kasih aku kuis 5 soal!',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 1,
      nativeLanguage: 'id',
      history: [{ id: 'u0', sender: 'user', text: 'My name is Taqiy', timestamp: 1 }],
    });
    expect(quizStart.replyText).toContain('Quiz 1/5');
    expect(quizStart.replyText).toContain('Taqiy');

    const quizAnswer = generateSloChatReply({
      userText: 'B',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 2,
      nativeLanguage: 'id',
      history: [
        { id: 'u0', sender: 'user', text: 'My name is Taqiy', timestamp: 1 },
        { id: 's0', sender: 'slo', text: quizStart.replyText, timestamp: 2 },
      ],
    });
    expect(quizAnswer.replyText).toContain('Spot on, Taqiy');
    expect(quizAnswer.replyText).toContain('Quiz 2/5');
  });

  it('reacts like a real human buddy: angry on profanity, pout on insult/repeat, celebrate on apology, laugh on typos & funny slips', () => {
    // 1. First swear word -> angry
    const angryReply = generateSloChatReply({
      userText: 'anjing lah susah banget',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(angryReply.mood).toBe('angry');
    expect(angryReply.reactionLabel).toBeTruthy();

    // 2. Second swear word while already angry -> pout (ngambek!)
    const poutAfterRepeat = generateSloChatReply({
      userText: 'what the fuck',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 1,
      nativeLanguage: 'id',
      history: [
        { id: 'u1', sender: 'user', text: 'anjing lah', timestamp: 1 },
        { id: 's1', sender: 'slo', text: angryReply.replyText, mood: 'angry', timestamp: 2 },
      ],
    });
    expect(poutAfterRepeat.mood).toBe('pout');

    // 3. Direct insult to Slo -> immediate pout
    const directInsult = generateSloChatReply({
      userText: 'slo jelek banget',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(directInsult.mood).toBe('pout');

    // 4. Apology after pout -> instant warm celebrate forgiveness
    const forgiven = generateSloChatReply({
      userText: "I'm sorry, Slo!",
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 2,
      nativeLanguage: 'id',
      history: [
        { id: 'u1', sender: 'user', text: 'slo jelek', timestamp: 1 },
        { id: 's1', sender: 'slo', text: directInsult.replyText, mood: 'pout', timestamp: 2 },
      ],
    });
    expect(forgiven.mood).toBe('celebrate');
    expect(forgiven.replyText.toLowerCase()).toContain('apology accepted');

    // 5. Typo ("coffe", "frend") -> laugh + fixes coffee & friend
    const typoReply = generateSloChatReply({
      userText: 'Yesterday I go to coffe with frend',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(typoReply.mood).toBe('laugh');
    expect(typoReply.polishedText?.toLowerCase()).toContain('coffee');
    expect(typoReply.polishedText?.toLowerCase()).toContain('friend');
    expect(typoReply.polishedText?.toLowerCase()).toContain('went');

    // 6. Hilarious "I am boring" slip -> laugh + teasing correction
    const boringSlip = generateSloChatReply({
      userText: 'I am boring today',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(boringSlip.mood).toBe('laugh');
    expect(boringSlip.replyText.toLowerCase()).toContain('bored');

    // 7. Laughing message ("wkwkwk") -> Slo laughs right back
    const laughBack = generateSloChatReply({
      userText: 'wkwkwk',
      topic: 'daily',
      cefrLevel: 'A1',
      turnCount: 0,
      nativeLanguage: 'id',
    });
    expect(laughBack.mood).toBe('laugh');
  });
});
