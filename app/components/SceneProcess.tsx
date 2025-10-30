'use client';

import type { SceneProps } from './SceneTypes';

interface DissolveConfig {
  variant: 'large' | 'medium' | 'small';
  label: string;
  speed: number;
}

const configs: DissolveConfig[] = [
  { variant: 'large', label: 'ذرات درشت', speed: 0.45 },
  { variant: 'medium', label: 'ذرات متوسط', speed: 0.75 },
  { variant: 'small', label: 'ذرات ریز', speed: 1 }
];

export function SceneProcess({ isActive, isPast, progress }: SceneProps) {
  return (
    <section
      className={`scene scene-process${isActive ? ' scene--active' : ''}${isPast ? ' scene--past' : ''}`}
      style={{
        ['--scene-progress' as string]: progress
      }}
    >
      <div className="scene-process__topline">
        <h2 className="scene-heading">شروع آزمایش</h2>
        <p className="scene-subtitle">هر سه بشر هم‌زمان پر می‌شوند. به سرعت حل شدن توجه کنید.</p>
      </div>
      <div className="process-grid">
        {configs.map((config) => (
          <ProcessBeaker key={config.variant} config={config} activity={progress} />
        ))}
      </div>
    </section>
  );
}

function ProcessBeaker({
  config,
  activity
}: {
  config: DissolveConfig;
  activity: number;
}) {
  const dissolveLevel = Math.min(1, activity * config.speed);
  return (
    <div className={`process-beaker process-beaker--${config.variant}`}>
      <div className="process-beaker__pour">
        <div className="process-beaker__stream" />
        <div className="process-beaker__pour-particles" />
      </div>
      <div
        className="process-beaker__jar"
        style={{ ['--dissolve-level' as string]: dissolveLevel }}
      >
        <div className="process-beaker__liquid">
          <div className="process-beaker__bubble process-beaker__bubble--1" />
          <div className="process-beaker__bubble process-beaker__bubble--2" />
          <div className="process-beaker__bubble process-beaker__bubble--3" />
          <div className="process-beaker__cloud process-beaker__cloud--floating">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className={`particle particle--${config.variant}`}>
                <span className="particle__eyes" />
                <span className="particle__smile" />
              </div>
            ))}
          </div>
          <div className="process-beaker__cloud process-beaker__cloud--dissolved">
            <div className="sparkle sparkle--1" />
            <div className="sparkle sparkle--2" />
            <div className="sparkle sparkle--3" />
          </div>
        </div>
      </div>
      <div className="process-beaker__label">{config.label}</div>
    </div>
  );
}
