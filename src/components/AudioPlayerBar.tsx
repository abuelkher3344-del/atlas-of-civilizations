import React from 'react';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Timer,
  Volume2,
} from 'lucide-react';
import type { SleepTimerMinutes } from '../hooks/useFollowAlongTTS';

interface AudioPlayerBarProps {
  chapterTitle: string;
  civTitle: string;
  totalParagraphs: number;
  activeIndex: number;
  isPlaying: boolean;
  isPaused: boolean;
  isSupported: boolean;
  speechRate: number;
  sleepMinutes: SleepTimerMinutes;
  sleepRemainingSec: number;
  onTogglePlay: () => void;
  onStop: () => void;
  onNext: () => void;
  onPrev: () => void;
  onCycleRate: () => void;
  onCycleSleep: () => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  chapterTitle,
  civTitle,
  totalParagraphs,
  activeIndex,
  isPlaying,
  isPaused,
  isSupported,
  speechRate,
  sleepMinutes,
  sleepRemainingSec,
  onTogglePlay,
  onStop,
  onNext,
  onPrev,
  onCycleRate,
  onCycleSleep,
}) => {
  const currentNum = activeIndex >= 0 ? activeIndex + 1 : 0;
  const progressPct = totalParagraphs > 0 && activeIndex >= 0
    ? Math.round(((activeIndex + 1) / totalParagraphs) * 100)
    : 0;

  return (
    <div
      className="w-full border-t"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-gold)',
      }}
    >
      {/* Thin gold progress strip */}
      <div className="w-full h-1" style={{ backgroundColor: 'var(--bg-surface-alt)' }}>
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${progressPct}%`,
            backgroundColor: 'var(--accent-emerald)',
          }}
        />
      </div>

      <div className="px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Track Info */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: 'var(--accent-emerald-soft)',
              borderColor: 'var(--border-gold)',
              color: 'var(--accent-emerald)',
            }}
          >
            <Volume2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              {chapterTitle}
            </div>
            <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              {isSupported
                ? activeIndex >= 0
                  ? `${civTitle} • فقرة ${currentNum} من ${totalParagraphs}`
                  : `${civTitle} • قارئ صوتي متزامن`
                : 'القراءة الصوتية غير مدعومة في هذا المتصفح'}
            </div>
          </div>
        </div>

        {/* Main Playback Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={!isSupported || activeIndex <= 0}
            title="الفقرة السابقة"
            aria-label="الفقرة السابقة"
            className="p-2 rounded-lg border disabled:opacity-40 cursor-pointer"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-surface-alt)',
            }}
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            disabled={!isSupported}
            title={isPlaying && !isPaused ? 'إيقاف مؤقت' : 'استماع للفصل'}
            aria-label={isPlaying && !isPaused ? 'إيقاف مؤقت' : 'استماع للفصل'}
            className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: 'var(--accent-emerald)' }}
          >
            {isPlaying && !isPaused ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!isSupported || activeIndex < 0 || activeIndex >= totalParagraphs - 1}
            title="الفقرة التالية"
            aria-label="الفقرة التالية"
            className="p-2 rounded-lg border disabled:opacity-40 cursor-pointer"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-surface-alt)',
            }}
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {isPlaying && (
            <button
              type="button"
              onClick={onStop}
              title="إيقاف القراءة"
              aria-label="إيقاف القراءة"
              className="p-2 rounded-lg border cursor-pointer"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--accent-gold)',
                backgroundColor: 'var(--bg-surface-alt)',
              }}
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          )}
        </div>

        {/* Speed & Sleep Timer */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onCycleRate}
            title="تغيير سرعة القراءة الصوتية"
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer"
            style={{
              borderColor: 'var(--border-gold)',
              color: 'var(--accent-gold)',
              backgroundColor: 'var(--accent-gold-soft)',
            }}
          >
            {speechRate}x
          </button>

          <button
            type="button"
            onClick={onCycleSleep}
            title="مؤقت النوم التلقائي"
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 cursor-pointer"
            style={{
              borderColor: sleepMinutes > 0 ? 'var(--accent-lapis)' : 'var(--border-subtle)',
              color: sleepMinutes > 0 ? 'var(--accent-lapis)' : 'var(--text-secondary)',
              backgroundColor: sleepMinutes > 0 ? 'var(--accent-lapis-soft)' : 'var(--bg-surface-alt)',
            }}
          >
            <Timer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {sleepMinutes > 0 ? formatTimer(sleepRemainingSec) : 'مؤقت'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
