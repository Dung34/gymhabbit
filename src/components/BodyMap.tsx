import type { CSSProperties } from 'react';
import body from '../data/bodyPaths.json';
import type { Muscle } from '../data/exercises';

/** Khung cắt quanh từng nhóm cơ; hình sau lưng nằm bên phải hình phía trước 724 đơn vị. */
const CROPS: Record<Muscle, ['front' | 'back', string]> = {
  chest: ['front', '182 250 360 360'],
  deltoids: ['front', '172 230 380 380'],
  biceps: ['front', '152 330 420 420'],
  forearm: ['front', '122 400 480 480'],
  abs: ['front', '182 400 360 360'],
  quadriceps: ['front', '172 690 380 380'],
  adductors: ['front', '172 660 380 380'],
  'upper-back': ['back', '896 250 380 380'],
  'lower-back': ['back', '896 450 380 380'],
  trapezius: ['back', '896 200 380 380'],
  triceps: ['back', '886 290 400 400'],
  gluteal: ['back', '896 590 380 380'],
  hamstring: ['back', '896 780 380 380'],
  calves: ['back', '896 1010 380 380'],
};

const highlight = (muscles: readonly Muscle[], secondary: string) =>
  Object.fromEntries(muscles.map((m, i) => [`--${m}`, i ? secondary : 'var(--accent)'])) as CSSProperties;

/** Đặt một lần trong trang; các hình khác tham chiếu tới đây. */
export const BodyDefs = () => (
  <svg width="0" height="0" className="defs" aria-hidden="true">
    <defs>
      {(['front', 'back'] as const).map((side) => (
        <g key={side} id={`body-${side}`}>
          {Object.entries(body[side]).map(([part, d]) => <path key={part} d={d} fill={`var(--${part}, var(--body))`} />)}
        </g>
      ))}
    </defs>
  </svg>
);

export const MuscleCrop = ({ muscles }: { muscles: readonly [Muscle, ...Muscle[]] }) => {
  const [side, viewBox] = CROPS[muscles[0]];
  return (
    <svg className="crop" viewBox={viewBox} style={highlight(muscles, 'color-mix(in srgb, var(--accent) 50%, var(--body))')} aria-hidden="true">
      <use href={`#body-${side}`} />
    </svg>
  );
};

export const FullBody = ({ muscles }: { muscles: readonly Muscle[] }) => (
  <>
    {(['front', 'back'] as const).map((side) => (
      <svg key={side} className="full" viewBox={`${side === 'front' ? 30 : 754} 60 664 1330`} style={highlight(muscles, 'var(--accent)')} aria-hidden="true">
        <use href={`#body-${side}`} />
      </svg>
    ))}
  </>
);
