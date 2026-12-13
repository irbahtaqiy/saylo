import { polishEnglishSentence } from './polisher';
import type { CefrLevel } from '../types/saylo';

export type SloChatTopic = 'daily' | 'travel' | 'career' | 'free';

export interface SloChatTurn {
  id: string;
  sender: 'slo' | 'user';
  text: string;
  polishedText?: string;
  tipNote?: string;
  mood?: 'calm' | 'happy' | 'curious' | 'encourage' | 'celebrate';
  timestamp: number;
}

export interface SloChatReply {
  replyText: string;
  mood: 'calm' | 'happy' | 'curious' | 'encourage' | 'celebrate';
  polishedText?: string;
  tipNote?: string;
  quickSuggestions: string[];
}

interface TopicConfig {
  id: SloChatTopic;
  label: string;
  opening: string;
  starters: string[];
}

export const SLO_CHAT_TOPICS: TopicConfig[] = [
  {
    id: 'daily',
    label: 'Daily Life',
    opening: 'Hey! Good to see you. How is your day going so far?',
    starters: [
      'My day is going really well, thanks!',
      'I am a little busy today, how about you?',
      'I just had coffee and started studying English.',
    ],
  },
  {
    id: 'travel',
    label: 'Cafe & Travel',
    opening: 'Welcome! Imagine we are at an airport cafe. What would you like to order or ask?',
    starters: [
      'Could I have an iced latte to go, please?',
      'Could you tell me where Gate 12 is?',
      'I am going to fly to Tokyo tonight.',
    ],
  },
  {
    id: 'career',
    label: 'Work & Interview',
    opening: 'Nice to meet you! Tell me a little about what you are working on or studying right now.',
    starters: [
      'I have been building a new project this month.',
      'I want to improve my English for global work.',
      'Let me walk you through my main goal.',
    ],
  },
  {
    id: 'free',
    label: 'Free Talk',
    opening: 'Ask me anything or tell me what is on your mind in English!',
    starters: [
      'I watched a really interesting movie yesterday.',
      'What is the best way to speak more fluently?',
      'This weekend I am going to relax with friends.',
    ],
  },
];

export function getTopicConfig(topic: SloChatTopic): TopicConfig {
  return SLO_CHAT_TOPICS.find((t) => t.id === topic) ?? SLO_CHAT_TOPICS[0];
}

function hasAny(lower: string, words: string[]): boolean {
  return words.some((w) => {
    if (w.includes(' ')) return lower.includes(w);
    return new RegExp(`\\b${w}\\b`, 'i').test(lower);
  });
}

/**
 * Deterministic 100% offline conversational coach engine.
 * Reads the learner's real input, diagnoses grammar via polishEnglishSentence,
 * responds contextually to meaning/intent, and adapts follow-up complexity to CEFR level.
 */
export function generateSloChatReply(params: {
  userText: string;
  topic: SloChatTopic;
  cefrLevel: CefrLevel;
  turnCount: number;
}): SloChatReply {
  const raw = params.userText.trim();
  const lower = raw.toLowerCase();
  const polished = polishEnglishSentence(raw);

  const hasFix =
    polished.fixes.length > 0 &&
    polished.naturalRewrite.toLowerCase().replace(/[?.!,]/g, '') !==
      raw.toLowerCase().replace(/[?.!,]/g, '');

  const polishedText = hasFix ? polished.naturalRewrite : undefined;
  const tipNote = hasFix ? polished.fixes[0]?.reason : undefined;

  const isAdvanced = params.cefrLevel === 'B2' || params.cefrLevel === 'C1';
  const wordCount = raw.split(/\s+/).filter(Boolean).length;

  // 1. Greetings & Check-ins
  if (hasAny(lower, ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening']) && wordCount <= 5) {
    return {
      replyText:
        params.topic === 'career'
          ? 'Great to meet you! What role or skill are you focusing on this year?'
          : 'Hey there! What have you been up to today?',
      mood: 'happy',
      polishedText,
      tipNote,
      quickSuggestions: [
        'I have been studying English every morning.',
        'Today I am working on a personal project.',
        'I just finished lunch and feel energized.',
      ],
    };
  }

  // 2. Gratitude / Goodbyes
  if (hasAny(lower, ['thank', 'thanks', 'appreciate', 'bye', 'goodbye', 'see you'])) {
    return {
      replyText:
        'You are doing awesome! Keep speaking a few minutes every day and your fluency will snowball.',
      mood: 'celebrate',
      polishedText,
      tipNote,
      quickSuggestions: [
        'Let us try one more topic!',
        'Ask me a harder question.',
        'How can I sound more natural?',
      ],
    };
  }

  // 3. Coffee / Food / Ordering
  if (hasAny(lower, ['coffee', 'latte', 'tea', 'order', 'menu', 'drink', 'food', 'eat', 'hungry', 'lunch', 'dinner', 'breakfast'])) {
    return {
      replyText: isAdvanced
        ? 'Great phrasing! Would you prefer to sit by the window or take it to go? Try adding a polite follow-up.'
        : 'Sounds delicious! Would you like it hot or iced, and for here or to go?',
      mood: 'happy',
      polishedText,
      tipNote,
      quickSuggestions: [
        'Iced, please, and to go.',
        'Could I also get a glass of water, please?',
        'For here, please. Is there a quiet seat by the window?',
      ],
    };
  }

  // 4. Travel / Airport / Hotel / Directions
  if (hasAny(lower, ['flight', 'gate', 'airport', 'hotel', 'room', 'ticket', 'train', 'bus', 'travel', 'trip', 'tokyo', 'check in', 'passport', 'where'])) {
    return {
      replyText:
        'Nice travel English! Gate 12 is straight ahead on your left, about five minutes on foot. Do you have any carry-on bags or a tight connection?',
      mood: 'curious',
      polishedText,
      tipNote,
      quickSuggestions: [
        'I only have one small carry-on bag.',
        'My flight leaves in forty minutes, thank you!',
        'Could you tell me where the nearest cafe is?',
      ],
    };
  }

  // 5. Work / Study / Projects / Career / Interviews
  if (hasAny(lower, ['work', 'job', 'project', 'study', 'studying', 'school', 'exam', 'meeting', 'deadline', 'team', 'code', 'design', 'app', 'career', 'interview', 'goal'])) {
    return {
      replyText: isAdvanced
        ? 'That sounds ambitious! What has been the biggest trade-off or challenge so far, and how are you tackling it?'
        : 'That is really cool! What part of it do you enjoy the most right now?',
      mood: 'curious',
      polishedText,
      tipNote,
      quickSuggestions: [
        'I enjoy solving real problems step by step.',
        'Although the timeline is tight, we are making steady progress.',
        'I want to explain my ideas clearly in international meetings.',
      ],
    };
  }

  // 6. Feelings / Tired / Busy / Happy / Good / Great
  if (hasAny(lower, ['tired', 'busy', 'stressed', 'hard', 'difficult', 'nervous', 'shy'])) {
    return {
      replyText:
        'Totally understandable—take a breath! Even three relaxed minutes of English counts today. What is one nice thing you plan to do after finishing your tasks?',
      mood: 'encourage',
      polishedText,
      tipNote,
      quickSuggestions: [
        'I am going to rest and listen to music.',
        'I plan to grab dinner with friends tonight.',
        'I will take a short walk outside.',
      ],
    };
  }

  if (hasAny(lower, ['good', 'great', 'well', 'fine', 'happy', 'excited', 'awesome', 'amazing', 'nice'])) {
    return {
      replyText:
        'Love that energy! Tell me one highlight from your day or something you are looking forward to this week.',
      mood: 'celebrate',
      polishedText,
      tipNote,
      quickSuggestions: [
        'This weekend I am going to visit a new cafe.',
        'I finished an important task earlier today.',
        'I am excited to practice speaking every day.',
      ],
    };
  }

  // 7. Movies / Music / Weekend / Hobbies
  if (hasAny(lower, ['movie', 'film', 'music', 'game', 'gaming', 'weekend', 'friend', 'friends', 'relax', 'watch', 'watched', 'book'])) {
    return {
      replyText:
        'Oh nice! What made it memorable, or would you recommend it to a friend?',
      mood: 'happy',
      polishedText,
      tipNote,
      quickSuggestions: [
        'It had a great plot twist, definitely worth watching.',
        'Yes, I would recommend starting with the first episode.',
        'We usually hang out and catch up over coffee.',
      ],
    };
  }

  // 8. Questions about English / Fluency / Advice
  if (hasAny(lower, ['english', 'fluent', 'fluency', 'speak', 'pronunciation', 'grammar', 'how', 'why', 'what'])) {
    return {
      replyText:
        'Great question! Speaking short real sentences out loud every day beats memorizing long word lists. Try telling me your plan for tomorrow in one full sentence!',
      mood: 'encourage',
      polishedText,
      tipNote,
      quickSuggestions: [
        'Tomorrow I am going to finish my project early.',
        'I plan to practice ten minutes of speaking every morning.',
        'If I have extra time, I will read an English story.',
      ],
    };
  }

  // 9. Smart Contextual Fallback (mirrors user's detail & encourages a richer next sentence)
  if (wordCount <= 3) {
    return {
      replyText: `Got it! Try stretching "${raw}" into a full sentence with a reason or detail—for example, when or why!`,
      mood: 'encourage',
      polishedText,
      tipNote,
      quickSuggestions: [
        'Because I want to speak English confidently every day.',
        'I usually do that in the evening after work.',
        'Let us try another topic!',
      ],
    };
  }

  const followUps = [
    'That came across super clearly! What happened next, or what do you plan to do about it?',
    'Nice expression! How did you feel about that, and would you do anything differently next time?',
    'Great flow! Can you add one more detail using "because", "although", or "so"?',
  ];

  return {
    replyText: followUps[params.turnCount % followUps.length],
    mood: hasFix ? 'encourage' : 'happy',
    polishedText,
    tipNote,
    quickSuggestions: [
      'Although it took some effort, it turned out really well.',
      'Next time I would start a little earlier.',
      'Let us switch to a travel or work scenario!',
    ],
  };
}
