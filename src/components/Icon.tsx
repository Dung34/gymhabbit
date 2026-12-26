const PATHS = {
  check: 'M4 12.5l5.2 5.2L20 6.8',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  play: 'M7 4.5v15l12-7.5z',
  book: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM9 9h6M9 13h6',
  back: 'M15 5l-7 7 7 7',
} as const;

export const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);
