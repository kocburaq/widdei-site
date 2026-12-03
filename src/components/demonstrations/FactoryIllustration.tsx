import { LEAK_PATH, WORKERS, ZONE_POLYGON, type Worker } from "./visionScene";

/** Stylised worker: feet at (0,0), ~190 units tall. */
function WorkerFigure({ w }: { w: Worker }) {
  return (
    <g transform={`translate(${w.x} ${w.feet}) scale(${w.s})`}>
      <ellipse cx="0" cy="2" rx="34" ry="6" fill="#000" opacity="0.45" />
      <rect x="-17" y="-82" width="13" height="82" fill="#26303b" />
      <rect x="4" y="-82" width="13" height="82" fill="#222b35" />
      <rect x="-19" y="-6" width="16" height="7" fill="#11161c" />
      <rect x="3" y="-6" width="16" height="7" fill="#11161c" />
      <path d="M-27 -150 h54 v72 h-54 z" fill="#46525f" />
      <rect x="-36" y="-148" width="10" height="60" fill="#3e4955" />
      <rect x="26" y="-148" width="10" height="60" fill="#3e4955" />
      {w.vest ? (
        <g>
          <path d="M-27 -148 h18 l9 22 l9 -22 h18 v66 h-54 z" fill="#e8892b" />
          <rect x="-27" y="-118" width="54" height="5" fill="#e3ebf2" opacity="0.9" />
          <rect x="-27" y="-100" width="54" height="5" fill="#e3ebf2" opacity="0.9" />
        </g>
      ) : null}
      <rect x="-6" y="-158" width="12" height="9" fill="#a88a72" />
      <circle cx="0" cy="-170" r="15" fill="#b8977c" />
      {w.helmet ? (
        <g>
          <path d="M-17 -171 a17 16 0 0 1 34 0 z" fill="#f0cf3a" />
          <rect x="-21" y="-173" width="42" height="4" fill="#d8b72c" />
        </g>
      ) : (
        <path d="M-15 -176 a15 13 0 0 1 30 0 z" fill="#3a2e26" />
      )}
    </g>
  );
}

/**
 * Representative factory camera frame drawn in SVG (no photos needed, crisp at any
 * resolution). Used only for the ISG360 technology demonstration.
 */
export function FactoryIllustration() {
  return (
    <g>
      <defs>
        <linearGradient id="fi-wall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0d131a" />
          <stop offset="1" stopColor="#141c25" />
        </linearGradient>
        <linearGradient id="fi-floor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#151d26" />
          <stop offset="1" stopColor="#0b1015" />
        </linearGradient>
        <linearGradient id="fi-tank" x1="0" x2="1">
          <stop offset="0" stopColor="#2b3643" />
          <stop offset="0.45" stopColor="#566474" />
          <stop offset="1" stopColor="#222b35" />
        </linearGradient>
        <linearGradient id="fi-leak" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#3f5f73" stopOpacity="0.9" />
          <stop offset="1" stopColor="#1d2f3b" stopOpacity="0.9" />
        </linearGradient>
        <pattern
          id="fi-hazard"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="11" height="22" fill="#f2b33d" opacity="0.28" />
        </pattern>
        <radialGradient id="fi-light" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#dfe8f0" stopOpacity="0.07" />
          <stop offset="1" stopColor="#dfe8f0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1200" height="675" fill="url(#fi-wall)" />
      <polygon points="0,340 1200,340 1200,675 0,675" fill="url(#fi-floor)" />
      {/* perspective floor lines */}
      <g stroke="#bcc5ce" strokeOpacity="0.06">
        {[-600, -300, 0, 300, 600, 900, 1200, 1500, 1800].map((x) => (
          <line key={x} x1="600" y1="300" x2={x} y2="675" />
        ))}
        {[380, 430, 500, 590].map((y) => (
          <line key={y} x1="0" y1={y} x2="1200" y2={y} />
        ))}
      </g>
      {/* trusses + lights */}
      <g fill="#0a0e13">
        <rect x="0" y="40" width="1200" height="14" />
        <rect x="120" y="0" width="26" height="340" />
        <rect x="1060" y="0" width="26" height="340" />
      </g>
      {[260, 600, 940].map((x) => (
        <g key={x}>
          <rect x={x - 60} y="58" width="120" height="6" fill="#dfe8f0" opacity="0.8" />
          <ellipse cx={x} cy="200" rx="230" ry="190" fill="url(#fi-light)" />
        </g>
      ))}

      {/* tank + pipe (leak source) */}
      <rect x="40" y="130" width="200" height="300" fill="url(#fi-tank)" />
      <ellipse cx="140" cy="130" rx="100" ry="22" fill="#5e6c7c" />
      <ellipse cx="140" cy="430" rx="100" ry="22" fill="#1d252e" />
      {[200, 290, 380].map((y) => (
        <rect key={y} x="40" y={y} width="200" height="4" fill="#1b232c" />
      ))}
      <path d="M240 390 H300 V530" stroke="#5a6878" strokeWidth="14" fill="none" />
      <rect x="290" y="470" width="20" height="16" fill="#8a3b2e" />
      <path d={LEAK_PATH} fill="url(#fi-leak)" />
      <path
        d="M262 570 C290 562 320 563 350 570"
        stroke="#9fc7dc"
        strokeOpacity="0.35"
        strokeWidth="3"
        fill="none"
      />
      <path d="M300 532 v14" stroke="#7fa9c0" strokeOpacity="0.6" strokeWidth="2" />

      {/* conveyor + boxes */}
      <polygon points="440,420 830,420 850,452 420,452" fill="#28323e" />
      <rect x="420" y="452" width="430" height="34" fill="#151c24" />
      {[470, 590, 720].map((x, i) => (
        <rect
          key={x}
          x={x}
          y={380 - (i % 2) * 8}
          width="70"
          height={40 + (i % 2) * 8}
          fill="#384452"
        />
      ))}

      {/* restricted area + press machine */}
      <polygon points={ZONE_POLYGON} fill="url(#fi-hazard)" />
      <polygon
        points={ZONE_POLYGON}
        fill="none"
        stroke="#f2b33d"
        strokeOpacity="0.55"
        strokeWidth="3"
      />
      <rect x="905" y="215" width="170" height="245" fill="#29333f" />
      <rect x="925" y="245" width="130" height="70" fill="#141b23" />
      <rect x="940" y="330" width="100" height="18" fill="#f2b33d" opacity="0.6" />
      <rect x="895" y="455" width="190" height="20" fill="#1a222b" />

      {WORKERS.map((w) => (
        <WorkerFigure key={w.id} w={w} />
      ))}
    </g>
  );
}
