export const Visto = ({ titulo = 'Hecho', grande }: { titulo?: string; grande?: boolean }) => (
  <svg width={grande ? 72 : 26} height={grande ? 72 : 26} viewBox="0 0 24 24" fill="none" role="img" aria-label={titulo} className="visto visto--solo flex-none"><path pathLength={1} d="M3 13.2c2 1.600 3.600 3.900 5 6.600C10.600 13 15 7.200 21.400 3.400" stroke="var(--visto)" strokeWidth="2.6" strokeLinecap="round" /></svg>
);
