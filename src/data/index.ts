import { ANCIENT_PART_1 } from './ancientPart1';
import { MEDIEVAL_PART_1 } from './medievalPart1';
import { MEDIEVAL_PART_2 } from './medievalPart2';
import type { Chapter, Civilization } from '../types/encyclopedia';

export const CIVILIZATIONS: Civilization[] = [
  ...ANCIENT_PART_1,
  ...MEDIEVAL_PART_1,
  ...MEDIEVAL_PART_2,
];

export const ALL_CHAPTERS: Chapter[] = CIVILIZATIONS.flatMap((c) => c.chapters);

export function getCivilizationById(id: string): Civilization | undefined {
  return CIVILIZATIONS.find((c) => c.id === id);
}

export function getChapterById(chapterId: string): { civ: Civilization; chapter: Chapter } | undefined {
  for (const civ of CIVILIZATIONS) {
    const chapter = civ.chapters.find((ch) => ch.id === chapterId);
    if (chapter) return { civ, chapter };
  }
  return undefined;
}

export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

export interface SearchResultItem {
  kind: 'civilization' | 'chapter' | 'figure' | 'event' | 'source';
  kindLabel: string;
  civId: string;
  civTitle: string;
  chapterId: string;
  title: string;
  subtitle: string;
  snippet: string;
}

export function searchEncyclopedia(rawQuery: string): SearchResultItem[] {
  const q = normalizeArabic(rawQuery);
  if (q.length < 2) return [];

  const results: SearchResultItem[] = [];

  for (const civ of CIVILIZATIONS) {
    const civMatch =
      normalizeArabic(civ.title).includes(q) ||
      normalizeArabic(civ.englishTitle).includes(q) ||
      normalizeArabic(civ.periodLabel).includes(q) ||
      normalizeArabic(civ.capital).includes(q) ||
      normalizeArabic(civ.summary).includes(q);

    if (civMatch) {
      results.push({
        kind: 'civilization',
        kindLabel: 'حضارة / دولة',
        civId: civ.id,
        civTitle: civ.title,
        chapterId: civ.chapters[0].id,
        title: civ.title,
        subtitle: civ.periodLabel,
        snippet: civ.summary,
      });
    }

    for (const ch of civ.chapters) {
      const matchedParagraph = ch.paragraphs.find((p) => normalizeArabic(p).includes(q));
      if (
        normalizeArabic(ch.title).includes(q) ||
        normalizeArabic(ch.subtitle).includes(q) ||
        normalizeArabic(ch.dateRange).includes(q) ||
        matchedParagraph
      ) {
        results.push({
          kind: 'chapter',
          kindLabel: 'فصل تاريخي',
          civId: civ.id,
          civTitle: civ.shortTitle,
          chapterId: ch.id,
          title: ch.title,
          subtitle: `${civ.shortTitle} • ${ch.dateRange}`,
          snippet: matchedParagraph ? matchedParagraph.slice(0, 150) + '…' : ch.subtitle,
        });
      }

      for (const fig of ch.figures) {
        if (
          normalizeArabic(fig.name).includes(q) ||
          normalizeArabic(fig.role).includes(q) ||
          normalizeArabic(fig.brief).includes(q)
        ) {
          results.push({
            kind: 'figure',
            kindLabel: 'شخصية تاريخية',
            civId: civ.id,
            civTitle: civ.shortTitle,
            chapterId: ch.id,
            title: fig.name,
            subtitle: `${fig.role} (${fig.era})`,
            snippet: fig.brief,
          });
        }
      }

      for (const ev of ch.events) {
        if (
          normalizeArabic(ev.title).includes(q) ||
          normalizeArabic(ev.year).includes(q) ||
          normalizeArabic(ev.detail).includes(q)
        ) {
          results.push({
            kind: 'event',
            kindLabel: 'حدث وتاريخ',
            civId: civ.id,
            civTitle: civ.shortTitle,
            chapterId: ch.id,
            title: `${ev.year} — ${ev.title}`,
            subtitle: civ.shortTitle,
            snippet: ev.detail,
          });
        }
      }

      for (const src of ch.sources) {
        if (
          normalizeArabic(src.title).includes(q) ||
          normalizeArabic(src.author).includes(q) ||
          normalizeArabic(src.note).includes(q)
        ) {
          results.push({
            kind: 'source',
            kindLabel: 'مصدر ومرجع',
            civId: civ.id,
            civTitle: civ.shortTitle,
            chapterId: ch.id,
            title: src.title,
            subtitle: `المؤلف: ${src.author}`,
            snippet: src.note,
          });
        }
      }
    }
  }

  return results;
}
