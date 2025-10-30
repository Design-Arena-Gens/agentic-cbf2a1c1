'use client';

import type { SceneProps } from './SceneTypes';

export function SceneConclusion({ isActive, isPast, progress }: SceneProps) {
  return (
    <section
      className={`scene scene-conclusion${isActive ? ' scene--active' : ''}${isPast ? ' scene--past' : ''}`}
      style={{
        ['--scene-progress' as string]: progress
      }}
    >
      <div className="conclusion-panels">
        <div className="conclusion-panel conclusion-panel--comparison">
          <h3>مقایسه سرعت حل شدن</h3>
          <div className="conclusion-beakers">
            {['درشت', 'متوسط', 'ریز'].map((label, idx) => (
              <div key={label} className={`conclusion-beaker conclusion-beaker--${idx}`}>
                <div className="conclusion-beaker__glass">
                  <div className="conclusion-beaker__fill" />
                </div>
                <span className="conclusion-beaker__label">ذرات {label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="conclusion-panel conclusion-panel--chart">
          <h3>نمودار سرعت حل شدن</h3>
          <div className="chart">
            <div className="chart__bars">
              <ChartBar label="درشت" progress={progress * 0.4} color="var(--color-coarse)" />
              <ChartBar label="متوسط" progress={progress * 0.7} color="var(--color-medium)" />
              <ChartBar label="ریز" progress={progress} color="var(--color-fine)" isHighlighted />
            </div>
          </div>
        </div>
      </div>
      <div className="conclusion-banner">
        <div className="conclusion-icon" aria-hidden="true">
          <div className="conclusion-icon__particle" />
          <div className="conclusion-icon__tick" />
        </div>
        <div className="conclusion-text">
          <span className="conclusion-text__title">نتیجه نهایی</span>
          <p className="conclusion-text__body">ذرات ریزتر سریع‌تر حل می‌شوند!</p>
        </div>
      </div>
    </section>
  );
}

function ChartBar({
  label,
  progress,
  color,
  isHighlighted = false
}: {
  label: string;
  progress: number;
  color: string;
  isHighlighted?: boolean;
}) {
  return (
    <div className={`chart-bar${isHighlighted ? ' chart-bar--highlighted' : ''}`}>
      <div
        className="chart-bar__fill"
        style={{
          height: `${Math.min(1, progress) * 100}%`,
          backgroundColor: color
        }}
      />
      <span className="chart-bar__label">{label}</span>
    </div>
  );
}
