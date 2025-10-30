'use client';

import type { SceneProps } from './SceneTypes';

export function SceneIntro({ isActive, isPast, progress }: SceneProps) {
  return (
    <section
      className={`scene scene-intro${isActive ? ' scene--active' : ''}${isPast ? ' scene--past' : ''}`}
      style={{
        ['--scene-progress' as string]: progress
      }}
    >
      <div className="intro-badge">درس علوم تجربی</div>
      <h1 className="intro-title">آزمایش حل شدن ذرات</h1>
      <p className="intro-subline">بیایید ببینیم اندازه ذرات چگونه بر سرعت حل شدن تأثیر می‌گذارد</p>
      <div className="intro-orb intro-orb--left" aria-hidden="true" />
      <div className="intro-orb intro-orb--right" aria-hidden="true" />
      <div className="intro-character" aria-hidden="true">
        <span className="intro-character__eyes" />
        <span className="intro-character__smile" />
      </div>
    </section>
  );
}
