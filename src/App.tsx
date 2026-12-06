import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  HardDrive,
  History,
  ListTree,
  Moon,
  ScrollText,
  Search,
  Sun,
} from 'lucide-react';
import { ALL_CHAPTERS, CIVILIZATIONS, getChapterById } from './data';
import type {
  ActiveTab,
  Chapter,
  Civilization,
  ReadingPosition,
  ThemeMode,
  UserPreferences,
} from './types/encyclopedia';
import {
  clearAllOfflineChapters,
  getOfflineChapterIds,
  loadPreferences,
  loadReadingPosition,
  removeChapterOffline,
  saveChapterOffline,
  saveManyChaptersOffline,
  savePreferences,
  saveReadingPosition,
} from './services/offlineDb';
import { useFollowAlongTTS, type SleepTimerMinutes } from './hooks/useFollowAlongTTS';
import { AtlasLogoIcon, EraIcon } from './components/EraIcons';
import { ReaderView } from './components/ReaderView';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import {
  AtlasHomeView,
  HierarchicalIndexView,
  OfflineManagerView,
  SearchView,
  TimelineView,
} from './components/ExploreViews';

const SPEECH_RATES = [0.75, 1, 1.25, 1.5, 1.75];
const SLEEP_MODES: SleepTimerMinutes[] = [0, 5, 15, 30];

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [activeTab, setActiveTab] = useState<ActiveTab>('atlas');
  const [readingTarget, setReadingTarget] = useState<{ civId: string; chapterId: string } | null>(null);
  const [lastPosition, setLastPosition] = useState<ReadingPosition | null>(null);
  const [offlineIds, setOfflineIds] = useState<Set<string>>(() => new Set());

  // Apply theme attribute to document root
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'heritage') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', prefs.theme);
    }
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute(
        'content',
        prefs.theme === 'night' ? '#0B131E' : prefs.theme === 'sepia' ? '#F2E7D1' : '#065F46'
      );
    }
    savePreferences(prefs);
  }, [prefs]);

  // Load saved offline chapters & last reading position from IndexedDB
  useEffect(() => {
    getOfflineChapterIds().then(setOfflineIds);
    loadReadingPosition().then(setLastPosition);
  }, []);

  const currentReading = useMemo(() => {
    if (!readingTarget) return null;
    return getChapterById(readingTarget.chapterId) ?? null;
  }, [readingTarget]);

  const currentGlobalIndex = useMemo(() => {
    if (!currentReading) return -1;
    return ALL_CHAPTERS.findIndex((c) => c.id === currentReading.chapter.id);
  }, [currentReading]);

  const prevTarget = useMemo(() => {
    if (currentGlobalIndex <= 0) return null;
    const ch = ALL_CHAPTERS[currentGlobalIndex - 1];
    return { civId: ch.civId, chapterId: ch.id, label: ch.title };
  }, [currentGlobalIndex]);

  const nextTarget = useMemo(() => {
    if (currentGlobalIndex < 0 || currentGlobalIndex >= ALL_CHAPTERS.length - 1) return null;
    const ch = ALL_CHAPTERS[currentGlobalIndex + 1];
    return { civId: ch.civId, chapterId: ch.id, label: ch.title };
  }, [currentGlobalIndex]);

  const handleParagraphChange = useCallback(
    (paragraphIndex: number) => {
      if (!currentReading) return;
      const pos: ReadingPosition = {
        civId: currentReading.civ.id,
        chapterId: currentReading.chapter.id,
        paragraphIndex,
        updatedAt: Date.now(),
      };
      setLastPosition(pos);
      saveReadingPosition(pos);
    },
    [currentReading]
  );

  const tts = useFollowAlongTTS({
    paragraphs: currentReading?.chapter.paragraphs ?? [],
    rate: prefs.speechRate,
    onParagraphChange: handleParagraphChange,
  });

  // Stop speech when switching chapter or leaving reader
  const openChapter = useCallback(
    (civId: string, chapterId: string) => {
      tts.stop();
      setReadingTarget({ civId, chapterId });
      const pos: ReadingPosition = {
        civId,
        chapterId,
        paragraphIndex: 0,
        updatedAt: Date.now(),
      };
      setLastPosition(pos);
      saveReadingPosition(pos);
    },
    [tts]
  );

  const switchTab = useCallback(
    (tab: ActiveTab) => {
      tts.stop();
      setReadingTarget(null);
      setActiveTab(tab);
    },
    [tts]
  );

  const updatePrefs = useCallback((patch: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const setTheme = useCallback(
    (theme: ThemeMode) => updatePrefs({ theme }),
    [updatePrefs]
  );

  const cycleSpeechRate = useCallback(() => {
    const idx = SPEECH_RATES.indexOf(prefs.speechRate);
    const next = SPEECH_RATES[(idx + 1) % SPEECH_RATES.length];
    updatePrefs({ speechRate: next });
  }, [prefs.speechRate, updatePrefs]);

  const cycleSleepTimer = useCallback(() => {
    const idx = SLEEP_MODES.indexOf(tts.sleepMinutes);
    tts.setSleepMinutes(SLEEP_MODES[(idx + 1) % SLEEP_MODES.length]);
  }, [tts]);

  const handleToggleOfflineChapter = useCallback(
    async (chapter: Chapter) => {
      if (offlineIds.has(chapter.id)) {
        await removeChapterOffline(chapter.id);
        setOfflineIds((prev) => {
          const next = new Set(prev);
          next.delete(chapter.id);
          return next;
        });
      } else {
        await saveChapterOffline(chapter);
        setOfflineIds((prev) => new Set(prev).add(chapter.id));
      }
    },
    [offlineIds]
  );

  const handleSaveAllOffline = useCallback(async () => {
    await saveManyChaptersOffline(ALL_CHAPTERS);
    setOfflineIds(new Set(ALL_CHAPTERS.map((c) => c.id)));
  }, []);

  const handleSaveCivOffline = useCallback(async (civ: Civilization) => {
    await saveManyChaptersOffline(civ.chapters);
    setOfflineIds((prev) => {
      const next = new Set(prev);
      for (const ch of civ.chapters) next.add(ch.id);
      return next;
    });
  }, []);

  const handleClearAllOffline = useCallback(async () => {
    await clearAllOfflineChapters();
    setOfflineIds(new Set());
  }, []);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'atlas', label: 'الأطلس', icon: <Compass className="w-5 h-5" /> },
    { id: 'index', label: 'الفهرس', icon: <ListTree className="w-5 h-5" /> },
    { id: 'timeline', label: 'الزمني', icon: <History className="w-5 h-5" /> },
    { id: 'search', label: 'البحث', icon: <Search className="w-5 h-5" /> },
    { id: 'offline', label: 'أوفلاين', icon: <HardDrive className="w-5 h-5" /> },
  ];

  const themeButtons: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'heritage', label: 'تراثي', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'sepia', label: 'بردي', icon: <ScrollText className="w-3.5 h-3.5" /> },
    { id: 'night', label: 'ليلي', icon: <Moon className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="w-full h-[100dvh] flex overflow-hidden font-ui"
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
    >
      {/* ==================== DESKTOP / TABLET LUXURY SIDEBAR ==================== */}
      <aside
        className="hidden md:flex md:w-72 lg:w-80 shrink-0 h-full flex-col border-l"
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Brand Header */}
        <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <AtlasLogoIcon className="w-10 h-10 shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
              أطلس الحضارات الكبرى
            </div>
            <div className="text-[11px] font-semibold truncate" style={{ color: 'var(--accent-gold)' }}>
              Atlas of Ancient Civilizations
            </div>
          </div>
        </div>

        {/* 3-Mode Theme Switcher */}
        <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-xl border"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
          >
            {themeButtons.map((t) => {
              const active = prefs.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className="py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--border-gold)' : '1px solid transparent',
                  }}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Navigation Links */}
        <nav className="p-3 space-y-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          {navItems.map((item) => {
            const active = !currentReading && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className="w-full px-3 py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-emerald)' : 'transparent',
                  color: active ? '#FFFFFF' : 'var(--text-secondary)',
                }}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.id === 'offline' && (
                  <span
                    className="mr-auto text-[11px] px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: active ? 'rgba(255,255,255,0.2)' : 'var(--accent-emerald-soft)',
                      color: active ? '#FFFFFF' : 'var(--accent-emerald)',
                    }}
                  >
                    {offlineIds.size}/{ALL_CHAPTERS.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Chronological Quick Era Jump List */}
        <div className="flex-1 custom-scroll p-3 space-y-1">
          <div className="px-2 py-1.5 text-[11px] font-extrabold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
            الحقب الزمنية التسع
          </div>
          {CIVILIZATIONS.map((civ) => {
            const isCurrentCiv = currentReading?.civ.id === civ.id;
            return (
              <button
                key={civ.id}
                type="button"
                onClick={() => openChapter(civ.id, civ.chapters[0].id)}
                className="w-full px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-right cursor-pointer border"
                style={{
                  backgroundColor: isCurrentCiv ? 'var(--bg-surface)' : 'transparent',
                  borderColor: isCurrentCiv ? 'var(--border-gold)' : 'transparent',
                }}
              >
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isCurrentCiv ? 'var(--accent-emerald-soft)' : 'var(--bg-surface-alt)',
                    color: isCurrentCiv ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                  }}
                >
                  <EraIcon iconKey={civ.iconKey} className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                    {civ.order}. {civ.shortTitle}
                  </div>
                  <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {civ.periodLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* ==================== MAIN CONTENT AREA ==================== */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        {/* Mobile Top Bar */}
        <header
          className="md:hidden pt-safe px-3 py-2.5 border-b flex items-center justify-between gap-2 shrink-0"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => switchTab('atlas')}
            className="flex items-center gap-2 min-w-0 cursor-pointer"
          >
            <AtlasLogoIcon className="w-8 h-8 shrink-0" />
            <div className="text-right min-w-0">
              <div className="text-xs font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
                أطلس الحضارات الكبرى
              </div>
              <div className="text-[10px] font-semibold truncate" style={{ color: 'var(--accent-gold)' }}>
                {currentReading ? currentReading.civ.shortTitle : 'موسوعة تاريخية شاملة'}
              </div>
            </div>
          </button>

          {/* Compact 3-mode theme switcher on mobile */}
          <div
            className="flex items-center gap-1 p-0.5 rounded-xl border shrink-0"
            style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
          >
            {themeButtons.map((t) => {
              const active = prefs.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  title={t.label}
                  aria-label={t.label}
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                    color: active ? 'var(--accent-emerald)' : 'var(--text-muted)',
                  }}
                >
                  {t.icon}
                </button>
              );
            })}
          </div>
        </header>

        {/* Active View Body */}
        {currentReading ? (
          <ReaderView
            civilization={currentReading.civ}
            chapter={currentReading.chapter}
            prefs={prefs}
            isOfflineSaved={offlineIds.has(currentReading.chapter.id)}
            activeTtsParagraph={tts.activeIndex}
            isTtsPlaying={tts.isPlaying && !tts.isPaused}
            onUpdatePrefs={updatePrefs}
            onSelectChapter={openChapter}
            onBackToAtlas={() => switchTab('atlas')}
            onToggleOffline={handleToggleOfflineChapter}
            onSpeakParagraph={(idx) => tts.speakIndex(idx)}
            prevTarget={prevTarget}
            nextTarget={nextTarget}
          />
        ) : activeTab === 'atlas' ? (
          <AtlasHomeView
            lastPosition={lastPosition}
            offlineIds={offlineIds}
            onOpenChapter={openChapter}
            onGoToSearch={() => switchTab('search')}
            onGoToTimeline={() => switchTab('timeline')}
          />
        ) : activeTab === 'index' ? (
          <HierarchicalIndexView offlineIds={offlineIds} onOpenChapter={openChapter} />
        ) : activeTab === 'timeline' ? (
          <TimelineView onOpenChapter={openChapter} />
        ) : activeTab === 'search' ? (
          <SearchView onOpenChapter={openChapter} />
        ) : (
          <OfflineManagerView
            offlineIds={offlineIds}
            onSaveAll={handleSaveAllOffline}
            onSaveCiv={handleSaveCivOffline}
            onClearAll={handleClearAllOffline}
            onOpenChapter={openChapter}
          />
        )}

        {/* Docked Audio Follow-Along Player Bar (shown when reading a chapter) */}
        {currentReading && (
          <AudioPlayerBar
            chapterTitle={currentReading.chapter.title}
            civTitle={currentReading.civ.shortTitle}
            totalParagraphs={currentReading.chapter.paragraphs.length}
            activeIndex={tts.activeIndex}
            isPlaying={tts.isPlaying}
            isPaused={tts.isPaused}
            isSupported={tts.isSupported}
            speechRate={prefs.speechRate}
            sleepMinutes={tts.sleepMinutes}
            sleepRemainingSec={tts.sleepRemainingSec}
            onTogglePlay={tts.togglePlayPause}
            onStop={tts.stop}
            onNext={tts.nextParagraph}
            onPrev={tts.prevParagraph}
            onCycleRate={cycleSpeechRate}
            onCycleSleep={cycleSleepTimer}
          />
        )}

        {/* ==================== MOBILE BOTTOM NAVIGATION BAR ==================== */}
        <nav
          className="md:hidden pb-safe border-t grid grid-cols-5 shrink-0"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {navItems.map((item) => {
            const active = !currentReading && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className="py-2 flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer"
                style={{
                  color: active ? 'var(--accent-emerald)' : 'var(--text-muted)',
                }}
              >
                {item.id === 'atlas' && currentReading ? <BookOpen className="w-5 h-5" /> : item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
