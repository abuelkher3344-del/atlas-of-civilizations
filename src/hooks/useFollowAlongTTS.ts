import { useCallback, useEffect, useRef, useState } from 'react';

export type SleepTimerMinutes = 0 | 5 | 15 | 30;

interface UseFollowAlongTTSOptions {
  paragraphs: string[];
  rate: number;
  onParagraphChange?: (index: number) => void;
}

export function useFollowAlongTTS({
  paragraphs,
  rate,
  onParagraphChange,
}: UseFollowAlongTTSOptions) {
  const [isSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [sleepMinutes, setSleepMinutes] = useState<SleepTimerMinutes>(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);

  const paragraphsRef = useRef(paragraphs);
  const rateRef = useRef(rate);
  const activeIndexRef = useRef(activeIndex);
  const isPlayingRef = useRef(isPlaying);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  paragraphsRef.current = paragraphs;
  rateRef.current = rate;
  activeIndexRef.current = activeIndex;
  isPlayingRef.current = isPlaying;

  const pickArabicVoice = useCallback(() => {
    if (!isSupported) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-eg')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
      voices[0]
    );
  }, [isSupported]);

  useEffect(() => {
    if (!isSupported) return;
    voiceRef.current = pickArabicVoice();
    const handleVoices = () => {
      voiceRef.current = pickArabicVoice();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', handleVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handleVoices);
      window.speechSynthesis.cancel();
    };
  }, [isSupported, pickArabicVoice]);

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setActiveIndex(-1);
  }, [isSupported]);

  const speakIndex = useCallback(
    (index: number) => {
      if (!isSupported) return;
      const list = paragraphsRef.current;
      if (index < 0 || index >= list.length) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(list[index]);
      utterance.lang = 'ar-SA';
      utterance.rate = rateRef.current;
      const voice = voiceRef.current || pickArabicVoice();
      if (voice) utterance.voice = voice;

      utterance.onstart = () => {
        setIsPlaying(true);
        setIsPaused(false);
        setActiveIndex(index);
        onParagraphChange?.(index);
      };

      utterance.onend = () => {
        if (!isPlayingRef.current) return;
        const nextIdx = index + 1;
        if (nextIdx < paragraphsRef.current.length) {
          speakIndex(nextIdx);
        } else {
          setIsPlaying(false);
          setIsPaused(false);
          setActiveIndex(-1);
        }
      };

      utterance.onerror = (ev) => {
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        setIsPlaying(false);
        setIsPaused(false);
      };

      setIsPlaying(true);
      setIsPaused(false);
      setActiveIndex(index);
      onParagraphChange?.(index);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, onParagraphChange, pickArabicVoice, stop]
  );

  const togglePlayPause = useCallback(() => {
    if (!isSupported) return;
    if (!isPlaying) {
      speakIndex(activeIndex >= 0 ? activeIndex : 0);
      return;
    }
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isSupported, isPlaying, isPaused, activeIndex, speakIndex]);

  const nextParagraph = useCallback(() => {
    const next = activeIndexRef.current + 1;
    if (next < paragraphsRef.current.length) {
      speakIndex(next);
    }
  }, [speakIndex]);

  const prevParagraph = useCallback(() => {
    const prev = Math.max(0, activeIndexRef.current - 1);
    speakIndex(prev);
  }, [speakIndex]);

  // Restart current paragraph when speech rate changes while playing
  useEffect(() => {
    if (isPlaying && !isPaused && activeIndexRef.current >= 0) {
      speakIndex(activeIndexRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rate]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepMinutes === 0) {
      setSleepRemainingSec(0);
      return;
    }
    setSleepRemainingSec(sleepMinutes * 60);
    const timer = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          stop();
          setSleepMinutes(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sleepMinutes, stop]);

  return {
    isSupported,
    isPlaying,
    isPaused,
    activeIndex,
    sleepMinutes,
    sleepRemainingSec,
    setSleepMinutes,
    speakIndex,
    togglePlayPause,
    nextParagraph,
    prevParagraph,
    stop,
  };
}
