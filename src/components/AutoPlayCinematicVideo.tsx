import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CinematicSequenceItem } from '../data/productData';

interface AutoPlayCinematicVideoProps {
  sequence: CinematicSequenceItem;
  reducedMotion: boolean;
  className?: string;
  aspectClassName?: string;
}

type PlaybackState = 'idle' | 'playing' | 'ended';

/**
 * Viewport-driven natural-speed cinematic video player:
 * - Enters viewport: starts from 0 at 1.0x speed
 * - Remains visible: plays once smoothly and holds final frame on end
 * - Leaves viewport: pauses and resets to 0
 * - Returns to viewport: restarts from beginning
 * Scrolling never controls playback speed.
 */
export function AutoPlayCinematicVideo({
  sequence,
  reducedMotion,
  className = '',
  aspectClassName = 'aspect-video',
}: AutoPlayCinematicVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const inViewRef = useRef(false);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const prevMobileRef = useRef(isMobileViewport);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const startFromBeginning = useCallback(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;
    try {
      video.pause();
      video.currentTime = 0;
      video.playbackRate = 1.0;
      const playPromise = video.play();
      setPlaybackState('playing');
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          setPlaybackState('idle');
        });
      }
    } catch {
      setPlaybackState('idle');
    }
  }, [reducedMotion]);

  const pauseAndReset = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.pause();
      video.currentTime = 0;
    } catch {
      // Ignore seek error before metadata loads
    }
    setPlaybackState('idle');
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            if (!inViewRef.current) {
              inViewRef.current = true;
              startFromBeginning();
            }
          } else if (!entry.isIntersecting || entry.intersectionRatio < 0.08) {
            if (inViewRef.current) {
              inViewRef.current = false;
              pauseAndReset();
            }
          }
        }
      },
      {
        threshold: [0, 0.08, 0.3, 0.65],
      }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      inViewRef.current = false;
    };
  }, [pauseAndReset, reducedMotion, startFromBeginning]);

  // Reload video source only when actually crossing mobile/desktop breakpoint (never abort initial mount request)
  useEffect(() => {
    if (prevMobileRef.current === isMobileViewport) return;
    prevMobileRef.current = isMobileViewport;
    const video = videoRef.current;
    if (!video) return;
    video.load();
    if (inViewRef.current && !reducedMotion) {
      startFromBeginning();
    }
  }, [isMobileViewport, reducedMotion, startFromBeginning]);

  return (
    <div
      ref={containerRef}
      data-cinematic-video={sequence.id}
      data-playback-state={playbackState}
      className={`group relative overflow-hidden rounded-2xl border border-[#222631] bg-[#0B0D12] ${className}`}
    >
      <div className={`relative w-full overflow-hidden bg-[#06080B] ${aspectClassName}`}>
        {reducedMotion ? (
          <img
            src={sequence.posterWebp}
            alt={sequence.title}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        ) : (
          <video
            ref={videoRef}
            muted
            playsInline
            preload="metadata"
            poster={sequence.posterWebp}
            aria-label={sequence.title}
            onEnded={() => setPlaybackState('ended')}
            className="h-full w-full object-contain"
          >
            {isMobileViewport ? (
              <source src={sequence.mobileMp4} type="video/mp4" />
            ) : (
              <>
                <source src={sequence.desktopWebm} type="video/webm" />
                <source src={sequence.desktopMp4} type="video/mp4" />
              </>
            )}
          </video>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#090B0F] via-[#090B0F]/55 to-transparent" />

        {!reducedMotion && (
          <button
            type="button"
            onClick={startFromBeginning}
            aria-label={`Replay ${sequence.title}`}
            className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#090B0F]/80 px-2.5 py-1 text-[10px] tracking-[0.16em] text-[#E6E0D6] uppercase backdrop-blur-md transition hover:border-[#C7AA78]/50 hover:text-[#F5F1E9]"
          >
            <RotateCcw className="h-3 w-3 text-[#C7AA78]" />
            <span>{playbackState === 'ended' ? 'Held Final Frame · Replay' : playbackState === 'playing' ? 'Playing 1×' : 'Replay'}</span>
          </button>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-serif text-base text-[#F5F1E9]">{sequence.title}</h4>
          <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[#C7AA78] uppercase">
            {sequence.durationSec.toFixed(1)}s Reel
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#9C968E]">{sequence.subtitle}</p>
      </div>
    </div>
  );
}
