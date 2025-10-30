'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SceneConclusion } from './components/SceneConclusion';
import { SceneIntro } from './components/SceneIntro';
import { SceneMaterials } from './components/SceneMaterials';
import { SceneProcess } from './components/SceneProcess';
import type { SceneProps } from './components/SceneTypes';
import { useSceneAudio, type SceneKey } from './hooks/useSceneAudio';

interface PhaseDefinition {
  key: SceneKey;
  label: string;
  duration: number; // milliseconds
}

const PHASES: PhaseDefinition[] = [
  { key: 'intro', label: 'معرفی', duration: 10_000 },
  { key: 'materials', label: 'مواد', duration: 10_000 },
  { key: 'process', label: 'آزمایش', duration: 20_000 },
  { key: 'conclusion', label: 'نتیجه‌گیری', duration: 15_000 }
];

export default function Home() {
  const {
    start: startAudio,
    stop: stopAudio,
    handleSceneChange
  } = useSceneAudio();
  const [phaseIndex, setPhaseIndex] = useState(-1);
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const startTimeRef = useRef<number>(0);
  const rafRef = useRef<number>();
  const phaseTimeoutRef = useRef<number>();

  const totalDuration = useMemo(
    () => PHASES.reduce((acc, phase) => acc + phase.duration, 0),
    []
  );

  const cumulativeDurations = useMemo(() => {
    const sums: number[] = [];
    let running = 0;
    for (const phase of PHASES) {
      sums.push(running);
      running += phase.duration;
    }
    return sums;
  }, []);

  const startSequence = useCallback(() => {
    if (phaseTimeoutRef.current) {
      window.clearTimeout(phaseTimeoutRef.current);
      phaseTimeoutRef.current = undefined;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = undefined;
    }
    setHasStarted(true);
    startTimeRef.current = performance.now();
    setElapsed(0);
    setPhaseIndex(0);
    setIsPlaying(true);
    void startAudio();
    handleSceneChange('intro');
  }, [handleSceneChange, startAudio]);

  const stopSequence = useCallback(() => {
    setIsPlaying(false);
    setPhaseIndex(PHASES.length);
    if (phaseTimeoutRef.current) {
      window.clearTimeout(phaseTimeoutRef.current);
      phaseTimeoutRef.current = undefined;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = undefined;
    }
    stopAudio();
  }, [stopAudio]);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      return;
    }

    const tick = () => {
      const now = performance.now();
      const totalElapsed = now - startTimeRef.current;
      setElapsed(totalElapsed);

      if (totalElapsed <= totalDuration) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setElapsed(totalDuration);
        setPhaseIndex(PHASES.length);
        setIsPlaying(false);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying, totalDuration]);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    if (phaseTimeoutRef.current) {
      window.clearTimeout(phaseTimeoutRef.current);
      phaseTimeoutRef.current = undefined;
    }
    if (phaseIndex < 0 || phaseIndex >= PHASES.length) {
      return;
    }
    phaseTimeoutRef.current = window.setTimeout(() => {
      setPhaseIndex((prev) => prev + 1);
    }, PHASES[phaseIndex].duration);

    return () => {
      if (phaseTimeoutRef.current) {
        window.clearTimeout(phaseTimeoutRef.current);
        phaseTimeoutRef.current = undefined;
      }
    };
  }, [phaseIndex, isPlaying]);

  useEffect(() => {
    if (phaseIndex === PHASES.length && hasStarted) {
      handleSceneChange('idle');
      setTimeout(() => {
        stopSequence();
      }, 1000);
    } else if (phaseIndex >= 0 && phaseIndex < PHASES.length) {
      handleSceneChange(PHASES[phaseIndex].key);
    }
  }, [phaseIndex, hasStarted, handleSceneChange, stopSequence]);

  const phaseProgress = useCallback(
    (index: number) => {
      if (index < 0 || index >= PHASES.length) {
        return 0;
      }

      if (phaseIndex > index) {
        return 1;
      }

      if (phaseIndex < index) {
        return 0;
      }

      const phaseStart = cumulativeDurations[index];
      const phaseElapsed = Math.min(
        Math.max(0, elapsed - phaseStart),
        PHASES[index].duration
      );
      return phaseElapsed / PHASES[index].duration;
    },
    [elapsed, phaseIndex, cumulativeDurations]
  );

  const timerSeconds = Math.min(elapsed, totalDuration) / 1000;

  const sceneProps = useCallback(
    (index: number): SceneProps => ({
      isActive: phaseIndex === index,
      isPast: phaseIndex > index,
      progress: phaseProgress(index)
    }),
    [phaseIndex, phaseProgress]
  );

  const timelineProgress = Math.min(1, elapsed / totalDuration);

  const formattedTime = timerSeconds.toLocaleString('fa-IR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });

  return (
    <main className="experience">
      <div className="experience__viewport">
        {!hasStarted ? (
          <div className="experience__overlay">
            <h1 className="overlay__title">آزمایش حل شدن ذرات</h1>
            <p className="overlay__subtitle">برای آغاز پخش، دکمه زیر را فشار دهید.</p>
            <button type="button" className="overlay__button" onClick={startSequence}>
              شروع انیمیشن
            </button>
          </div>
        ) : null}
        <div className="experience__scenes">
          <SceneIntro {...sceneProps(0)} />
          <SceneMaterials {...sceneProps(1)} />
          <SceneProcess {...sceneProps(2)} />
          <SceneConclusion {...sceneProps(3)} />
        </div>
        <div className="experience__hud">
          <div className="hud__timer">
            <span className="hud__timer-label">زمان سپری شده</span>
            <span className="hud__timer-value">{formattedTime} ثانیه</span>
          </div>
          <div className="hud__timeline">
            <div className="hud__timeline-track">
              <div
                className="hud__timeline-progress"
                style={{ width: `${timelineProgress * 100}%` }}
              />
            </div>
            <ul className="hud__timeline-stops">
              {PHASES.map((phase, index) => (
                <li key={phase.key} className="hud__timeline-stop">
                  <span
                    className={`hud__timeline-dot${phaseIndex > index ? ' hud__timeline-dot--done' : ''}${phaseIndex === index ? ' hud__timeline-dot--active' : ''}`}
                  />
                  <span className="hud__timeline-label">{phase.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="hud__actions">
            <button type="button" className="hud__replay" onClick={startSequence}>
              پخش دوباره
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
