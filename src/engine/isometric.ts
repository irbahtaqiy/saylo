import type {
  IslandLandmark,
  LandmarkVisualState,
  LessonProgress,
  SrsCard,
} from '../types/saylo';
import { getCardRetrievability, isCardDue } from './fsrs';

export interface Point2D {
  x: number;
  y: number;
}

export interface GridCoord {
  col: number;
  row: number;
}

export interface IsoConfig {
  tileWidth: number;
  tileHeight: number;
  originX: number;
  originY: number;
}

export interface OrbitWordNode {
  cardId: string;
  term: string;
  x: number;
  y: number;
  opacity: number;
  fading: boolean;
}

export const DEFAULT_ISO_CONFIG: IsoConfig = {
  tileWidth: 112,
  tileHeight: 58,
  originX: 180,
  originY: 64,
};

export function isoProject(
  col: number,
  row: number,
  config: IsoConfig = DEFAULT_ISO_CONFIG
): Point2D {
  const x = config.originX + (col - row) * (config.tileWidth / 2);
  const y = config.originY + (col + row) * (config.tileHeight / 2);
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
}

export function isoUnproject(
  screenX: number,
  screenY: number,
  config: IsoConfig = DEFAULT_ISO_CONFIG
): GridCoord {
  const dx = screenX - config.originX;
  const dy = screenY - config.originY;
  const halfW = config.tileWidth / 2;
  const halfH = config.tileHeight / 2;

  const col = (dx / halfW + dy / halfH) / 2;
  const row = (dy / halfH - dx / halfW) / 2;
  return { col: Math.round(col), row: Math.round(row) };
}

export function isoDiamondPoints(
  col: number,
  row: number,
  config: IsoConfig = DEFAULT_ISO_CONFIG
): string {
  const center = isoProject(col, row, config);
  const halfW = config.tileWidth / 2;
  const halfH = config.tileHeight / 2;

  return [
    `${center.x},${center.y - halfH}`,
    `${center.x + halfW},${center.y}`,
    `${center.x},${center.y + halfH}`,
    `${center.x - halfW},${center.y}`,
  ].join(' ');
}

// Painter's algorithm sort: tiles with smaller (col + row) render behind foreground tiles.
export function sortForPaintersAlgorithm<T extends { gridCol: number; gridRow: number }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const depthDiff = a.gridCol + a.gridRow - (b.gridCol + b.gridRow);
    if (depthDiff !== 0) return depthDiff;
    return a.gridCol - b.gridCol;
  });
}

export function computeLandmarkVisualState(
  landmark: IslandLandmark,
  progressMap: Record<string, LessonProgress>,
  cards: SrsCard[],
  nowMs: number
): {
  state: LandmarkVisualState;
  completedLessons: number;
  totalLessons: number;
  dueCards: number;
} {
  const totalLessons = landmark.lessons.length;
  const completedLessons = landmark.lessons.filter(
    (lesson) => progressMap[lesson.id]?.status === 'completed'
  ).length;
  const startedLessons = landmark.lessons.filter(
    (lesson) =>
      progressMap[lesson.id]?.status === 'in_progress' ||
      progressMap[lesson.id]?.status === 'completed'
  ).length;

  const unitCards = cards.filter((c) => c.unitId === landmark.id);
  const dueCards = unitCards.filter((c) => isCardDue(c, nowMs)).length;

  if (completedLessons === 0 && startedLessons === 0) {
    return { state: 'locked', completedLessons, totalLessons, dueCards };
  }

  if (completedLessons < totalLessons) {
    return { state: 'building', completedLessons, totalLessons, dueCards };
  }

  if (dueCards > 0) {
    return { state: 'dimmed', completedLessons, totalLessons, dueCards };
  }

  return { state: 'lit', completedLessons, totalLessons, dueCards };
}

// Golden-angle phyllotaxis distributes mastered words around Slo without overlapping.
const GOLDEN_ANGLE_RAD = (137.508 * Math.PI) / 180;

export function computeSloWordOrbit(
  cards: SrsCard[],
  nowMs: number,
  centerX: number,
  centerY: number,
  minRadius = 46,
  spread = 15,
  maxVisible = 14
): OrbitWordNode[] {
  const practiced = cards
    .filter((c) => c.reps > 0)
    .sort((a, b) => (b.lastReviewedAt ?? 0) - (a.lastReviewedAt ?? 0))
    .slice(0, maxVisible);

  return practiced.map((card, index) => {
    const theta = index * GOLDEN_ANGLE_RAD;
    const radius = minRadius + spread * Math.sqrt(index + 1);
    const retrievability = getCardRetrievability(card, nowMs);
    const fading = isCardDue(card, nowMs) || retrievability < 0.8;

    return {
      cardId: card.cardId,
      term: card.term,
      x: Number((centerX + Math.cos(theta) * radius).toFixed(2)),
      y: Number((centerY + Math.sin(theta) * radius * 0.72).toFixed(2)),
      opacity: fading ? 0.48 : 0.96,
      fading,
    };
  });
}
