export type ThemeMode = 'heritage' | 'sepia' | 'night';

export type AccentTone = 'emerald' | 'lapis' | 'gold';

export type ChapterCategory = 'origins' | 'figures' | 'achievements' | 'decline';

export interface HistoricalQuote {
  text: string;
  author: string;
  source: string;
}

export interface HistoricalFigure {
  name: string;
  role: string;
  era: string;
  brief: string;
}

export interface HistoricalEvent {
  year: string;
  title: string;
  detail: string;
}

export interface HistoricalSource {
  title: string;
  author: string;
  note: string;
}

export interface Chapter {
  id: string;
  civId: string;
  category: ChapterCategory;
  categoryLabel: string;
  title: string;
  subtitle: string;
  dateRange: string;
  readingMinutes: number;
  paragraphs: string[];
  quote?: HistoricalQuote;
  figures: HistoricalFigure[];
  events: HistoricalEvent[];
  sources: HistoricalSource[];
}

export interface Civilization {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  englishTitle: string;
  periodLabel: string;
  startYear: number; // negative for BCE, positive for CE
  endYear: number;
  capital: string;
  region: string;
  accent: AccentTone;
  iconKey:
    | 'mesopotamia'
    | 'near-east'
    | 'classical-byzantine'
    | 'umayyad'
    | 'abbasid'
    | 'fatimid'
    | 'seljuk'
    | 'mongols'
    | 'mamluks';
  summary: string;
  keyFacts: { label: string; value: string }[];
  overlapsNote?: string;
  chapters: Chapter[];
}

export interface ReadingPosition {
  civId: string;
  chapterId: string;
  paragraphIndex: number;
  updatedAt: number;
}

export interface UserPreferences {
  theme: ThemeMode;
  fontSize: number; // 17..26 px
  lineHeight: number; // 1.7..2.3
  speechRate: number; // 0.75..1.75
}

export type ActiveTab = 'atlas' | 'index' | 'timeline' | 'search' | 'offline';
