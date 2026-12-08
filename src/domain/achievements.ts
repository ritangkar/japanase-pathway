/** Achievements are derived from real evidence only; nothing is awarded for opening a screen. */
export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}
export interface Evidence {
  hiraganaLearned: number;
  katakanaLearned: number;
  itemsLearned: number;
  scenesCompleted: number;
  destinationsMastered: number;
  gatesPassed: number;
  bestStreak: number;
  activeDays: number;
}
export const ACHIEVEMENTS: (AchievementDef & { earned: (e: Evidence) => boolean })[] = [
  {
    id: 'first-scene',
    title: 'First steps',
    description: 'Finish your first scene.',
    earned: (e) => e.scenesCompleted >= 1,
  },
  {
    id: 'hiragana',
    title: 'Hiragana reader',
    description: 'Learn all 46 basic hiragana.',
    earned: (e) => e.hiraganaLearned >= 46,
  },
  {
    id: 'katakana',
    title: 'Katakana reader',
    description: 'Learn all 46 basic katakana.',
    earned: (e) => e.katakanaLearned >= 46,
  },
  {
    id: 'items-50',
    title: 'Fifty items',
    description: 'Have 50 items learned (stable and correct on two days).',
    earned: (e) => e.itemsLearned >= 50,
  },
  {
    id: 'items-200',
    title: 'Two hundred items',
    description: 'Have 200 items learned.',
    earned: (e) => e.itemsLearned >= 200,
  },
  {
    id: 'dest-1',
    title: 'First destination',
    description: 'Master a destination.',
    earned: (e) => e.destinationsMastered >= 1,
  },
  {
    id: 'dest-6',
    title: 'Landed in Japan',
    description: 'Master all six destinations of Chapter 1.',
    earned: (e) => e.destinationsMastered >= 6,
  },
  { id: 'gate-1', title: 'Gate passed', description: 'Pass a chapter gate.', earned: (e) => e.gatesPassed >= 1 },
  { id: 'streak-7', title: 'A week of study', description: 'Reach a 7-day streak.', earned: (e) => e.bestStreak >= 7 },
  {
    id: 'days-30',
    title: 'Thirty study days',
    description: 'Study on 30 different days.',
    earned: (e) => e.activeDays >= 30,
  },
];
export const newlyEarned = (e: Evidence, have: ReadonlySet<string>) =>
  ACHIEVEMENTS.filter((a) => !have.has(a.id) && a.earned(e));
