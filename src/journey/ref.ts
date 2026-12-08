import ref from './ref.json';
import type { RefChapter, RefDestination } from '../domain/unlock';

export interface JourneyDestination extends RefDestination {
  city: string;
  title: string;
  stage: string;
  mastery: { minLearnedPct: number; minSuccessfulReviews: number; maxCriticalErrors: number };
}
export interface JourneyChapter extends RefChapter {
  title: string;
  stage: string;
}
export const destinations = ref.destinations as unknown as JourneyDestination[];
export const chapters = ref.chapters as unknown as JourneyChapter[];
export const levels = ref.levels as {
  level: string;
  hoursThirdParty: string;
  kanjiRange: string;
  vocabRange: string;
}[];
/** Professional-lane modules (P01 to P14). Kept apart from the 66 journey destinations so counts stay honest. */
export const modules = (ref as unknown as { modules: JourneyDestination[] }).modules;
export const destById = (id: string) => destinations.find((d) => d.id === id) ?? modules.find((d) => d.id === id);
