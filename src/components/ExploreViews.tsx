import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock,
  CloudDownload,
  Compass,
  HardDrive,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ALL_CHAPTERS,
  CIVILIZATIONS,
  getChapterById,
  searchEncyclopedia,
  type SearchResultItem,
} from '../data';
import type { Civilization, ReadingPosition } from '../types/encyclopedia';
import { EraIcon } from './EraIcons';

/* ===================== 1. ATLAS HOME VIEW ===================== */
interface AtlasHomeViewProps {
  lastPosition: ReadingPosition | null;
  offlineIds: Set<string>;
  onOpenChapter: (civId: string, chapterId: string) => void;
  onGoToSearch: () => void;
  onGoToTimeline: () => void;
}

export const AtlasHomeView: React.FC<AtlasHomeViewProps> = ({
  lastPosition,
  offlineIds,
  onOpenChapter,
  onGoToSearch,
  onGoToTimeline,
}) => {
  const resumeInfo = lastPosition ? getChapterById(lastPosition.chapterId) : null;

  return (
    <div className="flex-1 w-full custom-scroll">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-10 space-y-6">
        {/* Hero Banner */}
        <section
          className="rounded-3xl p-6 sm:p-8 border text-white relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #065F46 0%, #134E4A 48%, #1E3A8A 100%)',
            borderColor: '#C89D3C',
          }}
        >
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-black/25 text-amber-200 border border-amber-400/40">
              <Compass className="w-3.5 h-3.5" />
              <span>موسوعة تاريخية مقروءة ومسموعة • تعمل أوفلاين</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              أطلس الحضارات الكبرى
            </h1>
            <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
              رحلة زمنية موثّقة تمتد لأكثر من خمسة آلاف عام: من سومر وبابل والفينيقيين والهكسوس وبيزنطة،
              وصولاً إلى الأمويين والعباسيين والفاطميين والسلاجقة والمغول والمماليك.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenChapter(CIVILIZATIONS[0].id, CIVILIZATIONS[0].chapters[0].id)}
                className="px-4 py-2.5 rounded-xl text-sm font-extrabold bg-amber-400 text-slate-950 cursor-pointer inline-flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>ابدأ القراءة من الرافدين</span>
              </button>

              <button
                type="button"
                onClick={onGoToTimeline}
                className="px-4 py-2.5 rounded-xl text-sm font-bold bg-white/15 text-white border border-white/25 cursor-pointer"
              >
                استعراض الخط الزمني
              </button>

              <button
                type="button"
                onClick={onGoToSearch}
                className="px-4 py-2.5 rounded-xl text-sm font-bold bg-white/15 text-white border border-white/25 cursor-pointer inline-flex items-center gap-1.5"
              >
                <Search className="w-4 h-4" />
                <span>بحث شامل</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Strip */}
          <div className="mt-6 pt-4 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl py-2 px-3 bg-black/20">
              <div className="text-lg sm:text-xl font-extrabold text-amber-300">9</div>
              <div className="text-[11px] text-emerald-100">حضارات ودول كبرى</div>
            </div>
            <div className="rounded-xl py-2 px-3 bg-black/20">
              <div className="text-lg sm:text-xl font-extrabold text-amber-300">{ALL_CHAPTERS.length}</div>
              <div className="text-[11px] text-emerald-100">فصلاً تاريخياً موثقاً</div>
            </div>
            <div className="rounded-xl py-2 px-3 bg-black/20">
              <div className="text-lg sm:text-xl font-extrabold text-amber-300">5000+</div>
              <div className="text-[11px] text-emerald-100">سنة من التاريخ الزمني</div>
            </div>
            <div className="rounded-xl py-2 px-3 bg-black/20">
              <div className="text-lg sm:text-xl font-extrabold text-amber-300">{offlineIds.size}/{ALL_CHAPTERS.length}</div>
              <div className="text-[11px] text-emerald-100">فصول محفوظة أوفلاين</div>
            </div>
          </div>
        </section>

        {/* Continue Reading Card */}
        {resumeInfo && (
          <section
            className="atlas-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
            style={{ borderColor: 'var(--border-gold)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}
              >
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                  متابعة القراءة من حيث توقفت
                </div>
                <div className="text-sm sm:text-base font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                  {resumeInfo.civ.shortTitle}: {resumeInfo.chapter.title}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenChapter(resumeInfo.civ.id, resumeInfo.chapter.id)}
              className="px-4 py-2 rounded-xl text-sm font-bold text-white cursor-pointer inline-flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--accent-emerald)' }}
            >
              <span>استئناف القراءة</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </section>
        )}

        {/* Chronological 9 Civilizations Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              الحضارات والدول بالترتيب الزمني الدقيق
            </h2>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              من 3500 ق.م إلى 1517 م
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {CIVILIZATIONS.map((civ) => {
              const savedCount = civ.chapters.filter((ch) => offlineIds.has(ch.id)).length;
              return (
                <div
                  key={civ.id}
                  className="atlas-card rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor:
                            civ.accent === 'emerald'
                              ? 'var(--accent-emerald-soft)'
                              : civ.accent === 'lapis'
                                ? 'var(--accent-lapis-soft)'
                                : 'var(--accent-gold-soft)',
                          borderColor: 'var(--border-gold)',
                          color:
                            civ.accent === 'emerald'
                              ? 'var(--accent-emerald)'
                              : civ.accent === 'lapis'
                                ? 'var(--accent-lapis)'
                                : 'var(--accent-gold)',
                        }}
                      >
                        <EraIcon iconKey={civ.iconKey} className="w-7 h-7" />
                      </div>

                      <div className="flex items-center gap-1.5">
                        {savedCount === civ.chapters.length && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                            style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
                          >
                            أوفلاين ✓
                          </span>
                        )}
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold border"
                          style={{
                            backgroundColor: 'var(--bg-surface-alt)',
                            borderColor: 'var(--border-gold)',
                            color: 'var(--accent-gold)',
                          }}
                        >
                          {civ.order}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-bold mb-1" style={{ color: 'var(--accent-gold)' }}>
                        {civ.periodLabel}
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {civ.title}
                      </h3>
                      <p className="text-xs sm:text-sm mt-1.5 leading-relaxed line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                        {civ.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {civ.chapters.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => onOpenChapter(civ.id, ch.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                          style={{
                            backgroundColor: 'var(--bg-surface-alt)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {ch.categoryLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenChapter(civ.id, civ.chapters[0].id)}
                    className="w-full py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor:
                        civ.accent === 'lapis'
                          ? 'var(--accent-lapis)'
                          : civ.accent === 'gold'
                            ? 'var(--accent-gold)'
                            : 'var(--accent-emerald)',
                    }}
                  >
                    <span>تصفّح الفصول ({civ.chapters.length})</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

/* ===================== 2. HIERARCHICAL INDEX VIEW ===================== */
interface IndexViewProps {
  offlineIds: Set<string>;
  onOpenChapter: (civId: string, chapterId: string) => void;
}

export const HierarchicalIndexView: React.FC<IndexViewProps> = ({
  offlineIds,
  onOpenChapter,
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CIVILIZATIONS.map((c) => [c.id, true]))
  );

  const toggleCiv = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex-1 w-full custom-scroll">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              الفهرس الهرمي الكامل للموسوعة
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              9 حضارات ودول كبرى • 36 فصلاً تاريخياً مرتباً بالنشأة والشخصيات والإنجازات والنهاية
            </p>
          </div>
        </div>

        <div className="space-y-3.5">
          {CIVILIZATIONS.map((civ) => {
            const isOpen = !!expanded[civ.id];
            return (
              <div
                key={civ.id}
                className="rounded-2xl border overflow-hidden"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleCiv(civ.id)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-right cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-gold)',
                        color: 'var(--accent-emerald)',
                      }}
                    >
                      <EraIcon iconKey={civ.iconKey} className="w-6 h-6" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold" style={{ color: 'var(--accent-gold)' }}>
                        {civ.order}. {civ.periodLabel}
                      </div>
                      <div className="text-sm sm:text-base font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                        {civ.title}
                      </div>
                    </div>
                  </div>

                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                    style={{ color: 'var(--text-muted)' }}
                  />
                </button>

                {isOpen && (
                  <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {civ.chapters.map((ch, idx) => {
                      const saved = offlineIds.has(ch.id);
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => onOpenChapter(civ.id, ch.id)}
                          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-right cursor-pointer hover:opacity-90"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold mb-0.5">
                              <span style={{ color: 'var(--accent-emerald)' }}>
                                {idx + 1}. {ch.categoryLabel}
                              </span>
                              <span style={{ color: 'var(--text-muted)' }}>• {ch.dateRange}</span>
                              {saved && (
                                <span style={{ color: 'var(--accent-emerald)' }}>• محفوظ أوفلاين</span>
                              )}
                            </div>
                            <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                              {ch.title}
                            </div>
                            <div className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                              {ch.subtitle}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 text-xs" style={{ color: 'var(--text-muted)' }}>
                            <span className="hidden sm:inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {ch.readingMinutes} د
                            </span>
                            <ChevronLeft className="w-4 h-4" style={{ color: 'var(--accent-gold)' }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ===================== 3. TIMELINE VIEW ===================== */
interface TimelineViewProps {
  onOpenChapter: (civId: string, chapterId: string) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ onOpenChapter }) => {
  const [filter, setFilter] = useState<'all' | 'ancient' | 'medieval'>('all');

  const items = useMemo(() => {
    if (filter === 'ancient') return CIVILIZATIONS.filter((c) => c.order <= 3);
    if (filter === 'medieval') return CIVILIZATIONS.filter((c) => c.order >= 4);
    return CIVILIZATIONS;
  }, [filter]);

  const minYear = -3500;
  const maxYear = 1520;
  const totalSpan = maxYear - minYear;

  return (
    <div className="flex-1 w-full custom-scroll">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              الخط الزمني وتزامن الحضارات
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              تصور زمني دقيق يبرز تعاقب الدول وتقاطع العصور من 3500 ق.م حتى 1517 م
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'الكل (9)' },
                { id: 'ancient', label: 'العصور القديمة (3)' },
                { id: 'medieval', label: 'العصور الوسطى (6)' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
                style={{
                  backgroundColor: filter === btn.id ? 'var(--accent-emerald)' : 'var(--bg-surface)',
                  borderColor: filter === btn.id ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                  color: filter === btn.id ? '#FFFFFF' : 'var(--text-secondary)',
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Overlap Bars */}
        <div
          className="rounded-2xl p-4 sm:p-5 border space-y-3"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-gold)' }}
        >
          <div className="flex items-center justify-between text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
            <span>3500 ق.م</span>
            <span>1000 ق.م</span>
            <span>1 م</span>
            <span>750 م</span>
            <span>1517 م</span>
          </div>

          <div className="space-y-2.5">
            {items.map((civ) => {
              const startPct = ((civ.startYear - minYear) / totalSpan) * 100;
              const widthPct = Math.max(4, ((civ.endYear - civ.startYear) / totalSpan) * 100);
              return (
                <button
                  key={civ.id}
                  type="button"
                  onClick={() => onOpenChapter(civ.id, civ.chapters[0].id)}
                  className="w-full text-right space-y-1 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span style={{ color: 'var(--text-primary)' }}>{civ.shortTitle}</span>
                    <span style={{ color: 'var(--accent-gold)' }}>{civ.periodLabel}</span>
                  </div>
                  <div
                    className="w-full h-3 rounded-full relative overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                  >
                    <div
                      className="h-full rounded-full absolute top-0"
                      style={{
                        right: `${startPct}%`,
                        width: `${widthPct}%`,
                        backgroundColor:
                          civ.accent === 'lapis'
                            ? 'var(--accent-lapis)'
                            : civ.accent === 'gold'
                              ? 'var(--accent-gold)'
                              : 'var(--accent-emerald)',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Chronological Cards with Overlap Notes */}
        <div className="space-y-4">
          {items.map((civ) => (
            <div
              key={civ.id}
              className="atlas-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
                    style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}
                  >
                    {civ.periodLabel}
                  </span>
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                    العاصمة: {civ.capital}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  {civ.order}. {civ.title}
                </h3>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {civ.summary}
                </p>
                {civ.overlapsNote && (
                  <div
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg inline-block mt-1"
                    style={{ backgroundColor: 'var(--accent-lapis-soft)', color: 'var(--accent-lapis)' }}
                  >
                    التزامن التاريخي: {civ.overlapsNote}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenChapter(civ.id, civ.chapters[0].id)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-emerald)' }}
              >
                دخول الحقبة
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ===================== 4. INSTANT SEARCH VIEW ===================== */
interface SearchViewProps {
  onOpenChapter: (civId: string, chapterId: string) => void;
}

const SUGGESTIONS = ['حمورابي', 'الهكسوس', 'آيا صوفيا', 'بيت الحكمة', 'الأزهر', 'ملاذكرد', 'عين جالوت', 'ابن خلدون'];

export const SearchView: React.FC<SearchViewProps> = ({ onOpenChapter }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | SearchResultItem['kind']>('all');

  const rawResults = useMemo(() => searchEncyclopedia(query), [query]);
  const filteredResults = useMemo(
    () => (category === 'all' ? rawResults : rawResults.filter((r) => r.kind === category)),
    [rawResults, category]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: rawResults.length };
    for (const r of rawResults) {
      map[r.kind] = (map[r.kind] || 0) + 1;
    }
    return map;
  }, [rawResults]);

  return (
    <div className="flex-1 w-full custom-scroll">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-10 space-y-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            البحث الشامل الفوري
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            ابحث في أسماء الحضارات، الشخصيات التاريخية، المعارك والأحداث، التواريخ، والمراجع الموثّقة
          </p>
        </div>

        {/* Search Input */}
        <div
          className="flex items-center gap-2.5 px-4 py-3 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-gold)',
          }}
        >
          <Search className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-gold)' }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب اسماً أو معركة أو تاريخاً... مثل: حمورابي، الهكسوس، عين جالوت، الطبري"
            className="w-full bg-transparent outline-none text-sm sm:text-base font-semibold"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>

        {/* Quick Suggestions */}
        {query.trim().length < 2 && (
          <div className="space-y-2.5">
            <div className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
              اقتراحات بحث سريعة:
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Categorized Filter Pills */}
        {rawResults.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'civilization', label: 'حضارات' },
                { id: 'chapter', label: 'فصول' },
                { id: 'figure', label: 'شخصيات' },
                { id: 'event', label: 'أحداث' },
                { id: 'source', label: 'مصادر' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer"
                style={{
                  backgroundColor: category === tab.id ? 'var(--accent-emerald)' : 'var(--bg-surface)',
                  borderColor: category === tab.id ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                  color: category === tab.id ? '#FFFFFF' : 'var(--text-secondary)',
                }}
              >
                {tab.label} ({counts[tab.id] || 0})
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        {query.trim().length >= 2 && filteredResults.length === 0 && (
          <div
            className="p-8 rounded-2xl border text-center"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <p className="font-bold text-sm" style={{ color: 'var(--text-secondary)' }}>
              لم يتم العثور على نتائج مطابقة لـ «{query}». جرّب كلمة أخرى.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {filteredResults.map((item, idx) => (
            <button
              key={`${item.kind}-${item.chapterId}-${idx}`}
              type="button"
              onClick={() => onOpenChapter(item.civId, item.chapterId)}
              className="atlas-card w-full p-4 rounded-2xl text-right block cursor-pointer"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  style={{
                    backgroundColor:
                      item.kind === 'figure'
                        ? 'var(--accent-lapis-soft)'
                        : item.kind === 'source'
                          ? 'var(--accent-gold-soft)'
                          : 'var(--accent-emerald-soft)',
                    color:
                      item.kind === 'figure'
                        ? 'var(--accent-lapis)'
                        : item.kind === 'source'
                          ? 'var(--accent-gold)'
                          : 'var(--accent-emerald)',
                  }}
                >
                  {item.kindLabel}
                </span>
                <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                  {item.subtitle}
                </span>
              </div>
              <div className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {item.title}
              </div>
              <p className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {item.snippet}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ===================== 5. OFFLINE MANAGER VIEW ===================== */
interface OfflineManagerViewProps {
  offlineIds: Set<string>;
  onSaveAll: () => Promise<void>;
  onSaveCiv: (civ: Civilization) => Promise<void>;
  onClearAll: () => Promise<void>;
  onOpenChapter: (civId: string, chapterId: string) => void;
}

export const OfflineManagerView: React.FC<OfflineManagerViewProps> = ({
  offlineIds,
  onSaveAll,
  onSaveCiv,
  onClearAll,
  onOpenChapter,
}) => {
  const [busy, setBusy] = useState(false);

  const handleBulkSave = async () => {
    setBusy(true);
    await onSaveAll();
    setBusy(false);
  };

  const handleClear = async () => {
    setBusy(true);
    await onClearAll();
    setBusy(false);
  };

  const pct = Math.round((offlineIds.size / ALL_CHAPTERS.length) * 100);

  return (
    <div className="flex-1 w-full custom-scroll">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-10 space-y-5">
        <div
          className="rounded-2xl p-5 sm:p-6 border space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-gold)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}
              >
                <HardDrive className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  مكتبة الحفظ الأوفلاين (IndexedDB)
                </h1>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  احفظ فصول الموسوعة محلياً على جهازك للقراءة الفورية بدون إنترنت
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleBulkSave}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-emerald)' }}
              >
                <CloudDownload className="w-4 h-4" />
                <span>حفظ الموسوعة كاملة ({ALL_CHAPTERS.length})</span>
              </button>

              {offlineIds.size > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleClear}
                  className="px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    backgroundColor: 'var(--bg-surface-alt)',
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>مسح</span>
                </button>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span>نسبة الحفظ المحلي</span>
              <span style={{ color: 'var(--accent-emerald)' }}>
                {offlineIds.size} من {ALL_CHAPTERS.length} فصل ({pct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{ width: `${pct}%`, backgroundColor: 'var(--accent-emerald)' }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {CIVILIZATIONS.map((civ) => {
            const savedCount = civ.chapters.filter((ch) => offlineIds.has(ch.id)).length;
            const allSaved = savedCount === civ.chapters.length;
            return (
              <div
                key={civ.id}
                className="atlas-card rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onOpenChapter(civ.id, civ.chapters[0].id)}
                  className="flex items-center gap-3 min-w-0 text-right cursor-pointer"
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-gold)',
                      color: 'var(--accent-emerald)',
                    }}
                  >
                    <EraIcon iconKey={civ.iconKey} className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                      {civ.shortTitle}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      محفوظ {savedCount} من {civ.chapters.length} فصول
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onSaveCiv(civ)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: allSaved ? 'var(--accent-emerald-soft)' : 'var(--bg-surface-alt)',
                    borderColor: allSaved ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                    color: allSaved ? 'var(--accent-emerald)' : 'var(--text-primary)',
                  }}
                >
                  {allSaved ? <CheckCircle2 className="w-4 h-4" /> : <CloudDownload className="w-4 h-4" />}
                  <span>{allSaved ? 'محفوظة' : 'حفظ'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
