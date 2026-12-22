import { WORLD_OUTLINE } from '@/lib/world-outline';

const ROUTE = {
  fill: 'none',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeDasharray: '12 10',
  vectorEffect: 'non-scaling-stroke',
} as const;

// Decorative chart: faint world coastlines across the top, and a dashed
// voyage that sails around the world, then winds down the section to an X.
export function TreasureMapBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex flex-col text-neutral-200"
    >
      <svg viewBox="0 0 360 134" className="relative w-full shrink-0" stroke="currentColor">
        <path
          d={WORLD_OUTLINE}
          fill="none"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          className="opacity-20"
        />
        <path
          d="M0 62 C30 74 70 78 100 69 S124 46 145 46 S162 72 172 88 S196 122 215 112 S245 78 262 76 S290 98 306 84 S318 48 334 48 S350 90 350 134"
          {...ROUTE}
          className="opacity-[0.35]"
        />
      </svg>

      {/* Stretches to whatever height is left, so the route always reaches the X. */}
      <svg
        viewBox="0 0 360 100"
        preserveAspectRatio="none"
        className="relative mb-[60px] min-h-0 w-full flex-1 overflow-visible"
        stroke="currentColor"
      >
        <path
          d="M350 0 C350 22 340 26 180 32 S8 42 8 58 S10 100 90 100 S150 100 175 100"
          {...ROUTE}
          className="opacity-[0.35]"
        />
      </svg>

      <svg
        viewBox="0 0 40 40"
        className="absolute bottom-10 left-1/2 h-10 w-10"
        stroke="currentColor"
        strokeWidth={5}
        strokeLinecap="round"
      >
        <path d="M7 8 C15 15 25 26 33 33 M32 6 C24 16 15 25 8 34" fill="none" />
      </svg>
    </div>
  );
}
