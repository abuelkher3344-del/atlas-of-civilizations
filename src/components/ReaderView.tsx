import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudDownload,
  Quote,
  Share2,
  Type,
  Users,
  Volume2,
} from 'lucide-react';
import type { Chapter, Civilization, UserPreferences } from '../types/encyclopedia';
import { EraIcon } from './EraIcons';
import { shareOrDownloadQuoteCard } from '../utils/shareQuoteCard';

interface ReaderViewProps {
  civilization: Civilization;
  chapter: Chapter;
  prefs: UserPreferences;
  isOfflineSaved: boolean;
  activeTtsParagraph: number;
  isTtsPlaying: boolean;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
  onSelectChapter: (civId: string, chapterId: string) => void;
  onBackToAtlas: () => void;
  onToggleOffline: (chapter: Chapter) => void;
  onSpeakParagraph: (index: number) => void;
  prevTarget: { civId: string; chapterId: string; label: string } | null;
  nextTarget: { civId: string; chapterId: string; label: string } | null;
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  civilization,
  chapter,
  prefs,
  isOfflineSaved,
  activeTtsParagraph,
  isTtsPlaying,
  onUpdatePrefs,
  onSelectChapter,
  onBackToAtlas,
  onToggleOffline,
  onSpeakParagraph,
  prevTarget,
  nextTarget,
}) => {
  const [showTypography, setShowTypography] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const paragraphRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Reset scroll when chapter changes
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [chapter.id]);

  // Smooth follow-along auto scroll when TTS moves to a paragraph
  useEffect(() => {
    if (activeTtsParagraph >= 0 && paragraphRefs.current[activeTtsParagraph]) {
      paragraphRefs.current[activeTtsParagraph]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeTtsParagraph]);

  const handleShareParagraph = async (text: string) => {
    try {
      const mode = await shareOrDownloadQuoteCard({
        text,
        civTitle: civilization.title,
        chapterTitle: chapter.title,
        dateRange: chapter.dateRange,
      });
      setShareToast(mode === 'shared' ? 'تمت مشاركة البطاقة بنجاح' : 'تم حفظ بطاقة الاقتباس كصورة PNG');
      window.setTimeout(() => setShareToast(null), 2600);
    } catch {
      setShareToast('تعذر إنشاء بطاقة المشاركة');
      window.setTimeout(() => setShareToast(null), 2400);
    }
  };

  return (
    <div ref={scrollContainerRef} className="flex-1 w-full custom-scroll">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-10 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToAtlas}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-bold border cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى الأطلس</span>
          </button>

          <div className="flex items-center gap-2">
            {/* Offline Save Button */}
            <button
              type="button"
              onClick={() => onToggleOffline(chapter)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer"
              style={{
                backgroundColor: isOfflineSaved ? 'var(--accent-emerald-soft)' : 'var(--bg-surface)',
                borderColor: isOfflineSaved ? 'var(--accent-emerald)' : 'var(--border-gold)',
                color: isOfflineSaved ? 'var(--accent-emerald)' : 'var(--text-primary)',
              }}
            >
              {isOfflineSaved ? <Check className="w-4 h-4" /> : <CloudDownload className="w-4 h-4" />}
              <span>{isOfflineSaved ? 'محفوظ أوفلاين' : 'حفظ أوفلاين'}</span>
            </button>

            {/* Typography Toggle */}
            <button
              type="button"
              onClick={() => setShowTypography((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer"
              style={{
                backgroundColor: showTypography ? 'var(--accent-gold-soft)' : 'var(--bg-surface)',
                borderColor: showTypography ? 'var(--border-gold)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Type className="w-4 h-4" />
              <span>الخط</span>
            </button>
          </div>
        </div>

        {/* Instant Typography Panel */}
        {showTypography && (
          <div
            className="p-4 rounded-2xl border grid grid-cols-1 sm:grid-cols-2 gap-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-gold)',
            }}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span>حجم خط القراءة (Amiri)</span>
                <span style={{ color: 'var(--accent-gold)' }}>{prefs.fontSize}px</span>
              </div>
              <input
                type="range"
                min={17}
                max={26}
                step={1}
                value={prefs.fontSize}
                onChange={(e) => onUpdatePrefs({ fontSize: Number(e.target.value) })}
                className="w-full accent-emerald-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <span>تباعد الأسطر</span>
                <span style={{ color: 'var(--accent-gold)' }}>{prefs.lineHeight.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={1.7}
                max={2.3}
                step={0.1}
                value={prefs.lineHeight}
                onChange={(e) => onUpdatePrefs({ lineHeight: Number(e.target.value) })}
                className="w-full accent-emerald-700 cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {shareToast && (
          <div
            className="px-4 py-2.5 rounded-xl text-sm font-bold border text-center"
            style={{
              backgroundColor: 'var(--accent-emerald-soft)',
              borderColor: 'var(--accent-emerald)',
              color: 'var(--accent-emerald)',
            }}
          >
            {shareToast}
          </div>
        )}

        {/* Civilization & Chapter Header Banner */}
        <header
          className="rounded-2xl p-5 sm:p-6 border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-gold)',
          }}
        >
          <div className="flex items-start gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-emerald-soft)',
                borderColor: 'var(--border-gold)',
                color: 'var(--accent-emerald)',
              }}
            >
              <EraIcon iconKey={civilization.iconKey} className="w-7 h-7" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-1">
                <span
                  className="px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'var(--accent-gold-soft)',
                    color: 'var(--accent-gold)',
                  }}
                >
                  الحقبة {civilization.order} • {civilization.shortTitle}
                </span>
                <span style={{ color: 'var(--text-muted)' }}>{chapter.dateRange}</span>
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                  <Clock className="w-3.5 h-3.5" />
                  {chapter.readingMinutes} دقائق قراءة
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug" style={{ color: 'var(--text-primary)' }}>
                {chapter.title}
              </h1>
              <p className="text-sm sm:text-base mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                {chapter.subtitle}
              </p>
            </div>
          </div>

          {/* Chapter Switcher Pills for this Civilization */}
          <div className="mt-5 pt-4 border-t flex flex-wrap gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
            {civilization.chapters.map((ch) => {
              const active = ch.id === chapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(civilization.id, ch.id)}
                  className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-emerald)' : 'var(--bg-surface-alt)',
                    borderColor: active ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {ch.categoryLabel}
                </button>
              );
            })}
          </div>
        </header>

        {/* Main Reading Body (Amiri Font + Follow-Along TTS Highlighting) */}
        <article
          className="rounded-2xl p-5 sm:p-7 border space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between text-xs pb-3 border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <BookOpen className="w-4 h-4" style={{ color: 'var(--accent-emerald)' }} />
              انقر على أيقونة السماعة بجانب أي فقرة لبدء الاستماع المتزامن منها
            </span>
            <button
              type="button"
              onClick={() => onSpeakParagraph(0)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-emerald-soft)',
                color: 'var(--accent-emerald)',
              }}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>استمع من البداية</span>
            </button>
          </div>

          <div className="space-y-4">
            {chapter.paragraphs.map((paragraph, idx) => {
              const isActive = activeTtsParagraph === idx;
              return (
                <div
                  key={idx}
                  ref={(el) => {
                    paragraphRefs.current[idx] = el;
                  }}
                  className="group rounded-xl p-3.5 sm:p-4 border transition-colors duration-150"
                  style={{
                    backgroundColor: isActive ? 'var(--highlight-tts)' : 'transparent',
                    borderColor: isActive ? 'var(--highlight-tts-border)' : 'transparent',
                  }}
                >
                  <p
                    className="font-reading text-justify"
                    style={{
                      fontSize: `${prefs.fontSize}px`,
                      lineHeight: prefs.lineHeight,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {paragraph}
                  </p>

                  <div className="mt-2.5 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onSpeakParagraph(idx)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer"
                      style={{
                        backgroundColor: isActive && isTtsPlaying ? 'var(--accent-emerald)' : 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: isActive && isTtsPlaying ? '#FFFFFF' : 'var(--text-secondary)',
                      }}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isActive && isTtsPlaying ? 'يُقرأ الآن' : 'استماع'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShareParagraph(paragraph)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>مشاركة كبطاقة</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Historical Quote Callout */}
          {chapter.quote && (
            <blockquote
              className="mt-6 rounded-2xl p-5 border-r-4"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                borderColor: 'var(--border-gold)',
              }}
            >
              <div className="flex items-start gap-3">
                <Quote className="w-6 h-6 shrink-0 mt-1" style={{ color: 'var(--accent-gold)' }} />
                <div>
                  <p className="font-reading text-lg sm:text-xl leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    «{chapter.quote.text}»
                  </p>
                  <footer className="mt-2 text-xs sm:text-sm font-bold" style={{ color: 'var(--accent-gold)' }}>
                    — {chapter.quote.author} <span className="font-normal" style={{ color: 'var(--text-muted)' }}>({chapter.quote.source})</span>
                  </footer>
                </div>
              </div>
            </blockquote>
          )}
        </article>

        {/* Key Figures & Events Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Figures */}
          {chapter.figures.length > 0 && (
            <section
              className="rounded-2xl p-5 border space-y-3.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-lapis)' }}>
                <Users className="w-5 h-5" />
                <span>أبرز شخصيات الفصل</span>
              </h2>
              <div className="space-y-3">
                {chapter.figures.map((fig, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl border"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                        {fig.name}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--accent-lapis-soft)', color: 'var(--accent-lapis)' }}>
                        {fig.era}
                      </span>
                    </div>
                    <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--accent-gold)' }}>
                      {fig.role}
                    </div>
                    <p className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {fig.brief}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Chronological Events */}
          {chapter.events.length > 0 && (
            <section
              className="rounded-2xl p-5 border space-y-3.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-emerald)' }}>
                <Calendar className="w-5 h-5" />
                <span>محطات زمنية فاصلة</span>
              </h2>
              <div className="space-y-3">
                {chapter.events.map((ev, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl border-r-4"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      borderColor: 'var(--accent-emerald)',
                    }}
                  >
                    <div className="text-xs font-extrabold" style={{ color: 'var(--accent-emerald)' }}>
                      {ev.year}
                    </div>
                    <div className="font-bold text-sm mt-0.5" style={{ color: 'var(--text-primary)' }}>
                      {ev.title}
                    </div>
                    <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {ev.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Documented Historical Sources */}
        {chapter.sources.length > 0 && (
          <section
            className="rounded-2xl p-5 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-gold)',
            }}
          >
            <h2 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--accent-gold)' }}>
              <BookMarked className="w-5 h-5" />
              <span>توثيق المصادر والمراجع التاريخية</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {chapter.sources.map((src, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl border"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                    {src.title}
                  </div>
                  <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--accent-gold)' }}>
                    المؤلف: {src.author}
                  </div>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {src.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Next / Previous Chapter Navigation */}
        <nav className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {prevTarget ? (
            <button
              type="button"
              onClick={() => onSelectChapter(prevTarget.civId, prevTarget.chapterId)}
              className="atlas-card p-4 rounded-2xl text-right flex items-center gap-3 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-emerald)' }} />
              <div className="min-w-0">
                <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                  الفصل السابق
                </div>
                <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                  {prevTarget.label}
                </div>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextTarget && (
            <button
              type="button"
              onClick={() => onSelectChapter(nextTarget.civId, nextTarget.chapterId)}
              className="atlas-card p-4 rounded-2xl text-left flex items-center justify-end gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                  الفصل التالي
                </div>
                <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                  {nextTarget.label}
                </div>
              </div>
              <ChevronLeft className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-emerald)' }} />
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};
