'use client';

import { useCallback, useEffect, useRef } from 'react';

export type SceneKey = 'intro' | 'materials' | 'process' | 'conclusion' | 'idle';

const DISSOLVE_KEY: SceneKey = 'process';
const CONCLUSION_KEY: SceneKey = 'conclusion';

function createAmbientChord(context: AudioContext, output: GainNode) {
  const rootFrequency = 220; // A3 as friendly base
  const intervals = [0, 7, 12]; // root, perfect fifth, octave
  const now = context.currentTime;

  intervals.forEach((interval, index) => {
    const osc = context.createOscillator();
    const gain = context.createGain();

    osc.type = 'sine';
    const frequency = rootFrequency * Math.pow(2, interval / 12);
    osc.frequency.setValueAtTime(frequency, now);

    const delay = index * 0.15;
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(0.05, now + delay + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.8);

    osc.connect(gain);
    gain.connect(output);

    osc.start(now + delay);
    osc.stop(now + delay + 3.2);
  });
}

function playBubbleChord(context: AudioContext, output: GainNode) {
  const baseTime = context.currentTime;

  for (let i = 0; i < 6; i += 1) {
    const osc = context.createOscillator();
    const gain = context.createGain();

    const frequency = 500 + Math.random() * 400;
    const delay = i * 0.18;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, baseTime + delay);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.5, baseTime + delay + 0.4);

    gain.gain.setValueAtTime(0, baseTime + delay);
    gain.gain.linearRampToValueAtTime(0.12, baseTime + delay + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, baseTime + delay + 0.7);

    osc.connect(gain);
    gain.connect(output);

    osc.start(baseTime + delay);
    osc.stop(baseTime + delay + 0.9);
  }
}

function playSuccessChime(context: AudioContext, output: GainNode) {
  const now = context.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

  notes.forEach((frequency, idx) => {
    const osc = context.createOscillator();
    const gain = context.createGain();

    const startTime = now + idx * 0.18;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.8);

    osc.connect(gain);
    gain.connect(output);

    osc.start(startTime);
    osc.stop(startTime + 1.1);
  });
}

export function useSceneAudio() {
  const contextRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const dissolvePlayedRef = useRef(false);
  const successPlayedRef = useRef(false);

  const teardown = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (masterGainRef.current) {
      masterGainRef.current.gain.cancelScheduledValues(0);
      masterGainRef.current.gain.linearRampToValueAtTime(0, masterGainRef.current.context.currentTime + 1.5);
    }
  }, []);

  const start = useCallback(async () => {
    if (typeof window === 'undefined') {
      return;
    }

    if (!contextRef.current) {
      const audioContext = new AudioContext();
      const masterGain = audioContext.createGain();
      const ambientGain = audioContext.createGain();

      masterGain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      ambientGain.gain.setValueAtTime(0.0001, audioContext.currentTime);

      ambientGain.connect(masterGain);
      masterGain.connect(audioContext.destination);

      masterGain.gain.exponentialRampToValueAtTime(0.6, audioContext.currentTime + 1.8);
      ambientGain.gain.exponentialRampToValueAtTime(0.35, audioContext.currentTime + 2.4);

      contextRef.current = audioContext;
      masterGainRef.current = masterGain;
      ambientGainRef.current = ambientGain;

      intervalRef.current = window.setInterval(() => {
        if (!contextRef.current || !ambientGainRef.current) {
          return;
        }
        createAmbientChord(contextRef.current, ambientGainRef.current);
      }, 3600);

      // Trigger the first chord immediately for instant feedback
      createAmbientChord(audioContext, ambientGain);
    } else if (contextRef.current.state === 'suspended') {
      await contextRef.current.resume();
    }
  }, []);

  const handleSceneChange = useCallback(
    (key: SceneKey) => {
      const context = contextRef.current;
      const masterGain = masterGainRef.current;
      const ambientGain = ambientGainRef.current;

      if (!context || !masterGain || !ambientGain) {
        return;
      }

      if (key === DISSOLVE_KEY && !dissolvePlayedRef.current) {
        const fxGain = context.createGain();
        fxGain.gain.setValueAtTime(0.0001, context.currentTime);
        fxGain.gain.exponentialRampToValueAtTime(0.5, context.currentTime + 0.1);
        fxGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2);
        fxGain.connect(masterGain);
        playBubbleChord(context, fxGain);
        dissolvePlayedRef.current = true;
      }

      if (key === CONCLUSION_KEY && !successPlayedRef.current) {
        const fxGain = context.createGain();
        fxGain.gain.setValueAtTime(0.0001, context.currentTime);
        fxGain.gain.exponentialRampToValueAtTime(0.6, context.currentTime + 0.05);
        fxGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2);
        fxGain.connect(masterGain);
        playSuccessChime(context, fxGain);
        successPlayedRef.current = true;
      }
    },
    []
  );

  useEffect(() => () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
    }
    if (contextRef.current) {
      contextRef.current.close().catch(() => undefined);
    }
  }, []);

  return {
    start,
    stop: teardown,
    handleSceneChange
  };
}
