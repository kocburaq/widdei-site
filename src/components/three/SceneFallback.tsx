import { cn } from "@/lib/cn";

/**
 * Static, dependency-free concept illustration shown when WebGL is unavailable,
 * when the 3D scene fails, or for reduced-data situations.
 */
export function SceneFallback({ message, className }: { message?: string; className?: string }) {
  return (
    <div className={cn("relative flex h-full w-full items-center justify-center", className)}>
      <svg
        viewBox="0 0 400 260"
        className="h-auto w-[min(88%,520px)] text-titanium"
        role="img"
        aria-label="WIDDEI concept inspection drone — technical illustration"
      >
        <defs>
          <linearGradient id="fb-body" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2a3644" />
            <stop offset="1" stopColor="#111821" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="2 4">
          <line x1="200" y1="20" x2="200" y2="240" />
          <line x1="20" y1="130" x2="380" y2="130" />
        </g>
        {[
          [80, 80],
          [320, 80],
          [80, 180],
          [320, 180],
        ].map(([cx, cy]) => (
          <g key={`${cx}-${cy}`}>
            <line
              x1="200"
              y1="130"
              x2={cx}
              y2={cy}
              stroke="#263240"
              strokeWidth="10"
              strokeLinecap="square"
            />
            <ellipse
              cx={cx}
              cy={cy}
              rx="52"
              ry="18"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.6"
            />
            <ellipse cx={cx} cy={cy} rx="44" ry="14" fill="#00b8e6" fillOpacity="0.05" />
            <circle cx={cx} cy={cy} r="6" fill="#bcc5ce" />
          </g>
        ))}
        <rect
          x="160"
          y="105"
          width="80"
          height="50"
          rx="8"
          fill="url(#fb-body)"
          stroke="currentColor"
          strokeOpacity="0.5"
        />
        <rect x="176" y="98" width="48" height="10" rx="3" fill="#bcc5ce" fillOpacity="0.7" />
        <circle cx="200" cy="168" r="11" fill="#05070a" stroke="#00b8e6" strokeWidth="1.5" />
        <line x1="166" y1="150" x2="234" y2="150" stroke="#00b8e6" strokeOpacity="0.7" />
        <g fontFamily="var(--font-mono)" fontSize="8" fill="currentColor" fillOpacity="0.6">
          <text x="248" y="112">
            CONCEPT
          </text>
          <text x="248" y="124">
            WD-01
          </text>
        </g>
      </svg>
      {message ? (
        <p className="absolute inset-x-6 bottom-4 text-center font-mono text-[0.65rem] tracking-wider text-muted uppercase">
          {message}
        </p>
      ) : null}
    </div>
  );
}
