import { DrawPath } from "@/components/animations/DrawPath";

/**
 * Line-art industrial horizon (tanks, stacks, trusses) that draws itself in as
 * the visitor reaches it — the visual transition into the facility scene.
 */
export function FactoryHorizon() {
  return (
    <DrawPath className="relative">
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="xMidYMax slice"
        className="block h-[28vw] max-h-[260px] min-h-[140px] w-full text-titanium"
        aria-hidden
      >
        <defs>
          <linearGradient id="hz-fade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#080b10" stopOpacity="0" />
            <stop offset="1" stopColor="#080b10" stopOpacity="1" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1">
          <path data-draw d="M0 250 H1440" strokeOpacity="0.5" />
          <path data-draw d="M60 250 V150 H220 V250 M60 150 L140 110 L220 150" />
          <path data-draw d="M260 250 V120 a40 14 0 0 1 80 0 V250 M260 120 a40 14 0 0 0 80 0" />
          <path data-draw d="M370 250 V140 a34 12 0 0 1 68 0 V250" />
          <path data-draw d="M480 250 V40 H500 V250 M540 250 V70 H556 V250" />
          <path
            data-draw
            d="M600 250 V160 H860 V250 M600 160 L640 130 L680 160 L720 130 L760 160 L800 130 L840 160"
          />
          <path
            data-draw
            d="M620 200 H840 M650 160 V250 M700 160 V250 M750 160 V250 M800 160 V250"
            strokeOpacity="0.18"
          />
          <path
            data-draw
            d="M900 250 V100 H1000 V250 M900 140 H1000 M900 180 H1000 M900 220 H1000 M950 100 V250"
            strokeOpacity="0.28"
          />
          <path data-draw d="M1040 250 V130 a50 16 0 0 1 100 0 V250 M1040 130 a50 16 0 0 0 100 0" />
          <path data-draw d="M1180 250 V170 H1400 V250 M1180 170 L1290 120 L1400 170" />
          <path data-draw d="M340 120 H370 M438 140 H480 M1140 140 H1180" strokeOpacity="0.5" />
        </g>
        <g fill="#00b8e6">
          <circle cx="490" cy="36" r="2.5" className="animate-blink" />
          <circle
            cx="548"
            cy="66"
            r="2"
            className="animate-blink"
            style={{ animationDelay: "0.6s" }}
          />
        </g>
        <g fill="none" stroke="#00b8e6" strokeOpacity="0.7">
          <path data-draw d="M300 60 L330 52 L360 60" />
          <path d="M330 52 L300 120 M330 52 L360 120" strokeDasharray="3 4" strokeOpacity="0.4" />
        </g>
        <rect x="0" y="0" width="1440" height="260" fill="url(#hz-fade)" opacity="0.35" />
      </svg>
    </DrawPath>
  );
}
