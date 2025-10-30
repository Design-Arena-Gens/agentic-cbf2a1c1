'use client';

import type { SceneProps } from './SceneTypes';

const particleCounts = {
  large: 6,
  medium: 9,
  small: 12
};

export function SceneMaterials({ isActive, isPast, progress }: SceneProps) {
  return (
    <section
      className={`scene scene-materials${isActive ? ' scene--active' : ''}${isPast ? ' scene--past' : ''}`}
      style={{
        ['--scene-progress' as string]: progress
      }}
    >
      <h2 className="scene-heading">مواد و ابزار آزمایش</h2>
      <p className="scene-subtitle">سه بشر آب با اندازه‌ ذرات متفاوت آماده کرده‌ایم.</p>
      <div className="beaker-grid">
        <Beaker
          label="ذرات درشت"
          variant="large"
          description="حل شدن کند"
          count={particleCounts.large}
        />
        <Beaker
          label="ذرات متوسط"
          variant="medium"
          description="سرعت متوسط"
          count={particleCounts.medium}
        />
        <Beaker
          label="ذرات ریز"
          variant="small"
          description="حل شدن سریع"
          count={particleCounts.small}
        />
      </div>
      <div className="scene-hint">به تایمر نگاه کنید تا زمان را دنبال کنید.</div>
    </section>
  );
}

type BeakerVariant = 'large' | 'medium' | 'small';

function Beaker({
  label,
  description,
  variant,
  count
}: {
  label: string;
  description: string;
  variant: BeakerVariant;
  count: number;
}) {
  return (
    <div className={`beaker beaker--${variant}`}>
      <div className="beaker__label">{label}</div>
      <div className="beaker__glass">
        <div className="beaker__liquid">
          {Array.from({ length: count }).map((_, index) => (
            <div key={index} className={`particle particle--${variant}`}>
              <span className="particle__eyes" />
              <span className="particle__smile" />
            </div>
          ))}
        </div>
      </div>
      <div className="beaker__note">{description}</div>
    </div>
  );
}
