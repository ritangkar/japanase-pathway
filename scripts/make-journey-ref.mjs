// Slim, build-time extract of content/reference/curriculum.json for the app bundle (ids, titles, unlock rules only).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const c = JSON.parse(readFileSync('content/reference/curriculum.json', 'utf8'));
const out = {
  chapters: c.chapters.map(({ id, title, stage, destinations, gate }) => ({ id, title, stage, destinations, gate })),
  destinations: c.destinations.map((d) => ({
    id: d.id,
    chapter: d.chapter,
    city: d.city,
    title: d.title,
    stage: d.stage,
    unlock: d.unlock,
    mastery: d.mastery,
  })),
  levels: c.levels,
  modules: JSON.parse(readFileSync('content/reference/professional.json', 'utf8')).modules.map((m) => ({
    id: m.id,
    chapter: 'CHP',
    city: 'Work',
    title: m.title,
    stage: m.stage,
    unlock: { type: 'chapter-gate', requires: m.gate },
    mastery: { minLearnedPct: 80, minSuccessfulReviews: 2, maxCriticalErrors: 2 },
  })),
};
mkdirSync('src/journey', { recursive: true });
writeFileSync('src/journey/ref.json', JSON.stringify(out) + '\n');
console.log(`journey ref: ${out.destinations.length} destinations`);
