/**
 * Original SPACEX Auto wordmark — custom geometric SVG letterforms
 * with an extended futuristic stance and a sweeping X finish.
 * Independent automotive identity; not the SpaceX, Inc. logo.
 */
export default function SpaceXLogo({
  className = "h-6 w-auto",
  title = "SPACEX",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg viewBox="0 0 302 48" className={className} role="img" aria-label={title} fill="currentColor">
      {/* S — stacked geometric bars */}
      <g>
        <rect x="2" y="9" width="32" height="6" />
        <rect x="2" y="9" width="6" height="14" />
        <rect x="2" y="21" width="32" height="6" />
        <rect x="28" y="21" width="6" height="14" />
        <rect x="2" y="29" width="32" height="6" />
      </g>
      {/* P */}
      <g>
        <rect x="42" y="9" width="6" height="26" />
        <rect x="42" y="9" width="30" height="6" />
        <rect x="66" y="9" width="6" height="18" />
        <rect x="42" y="21" width="30" height="6" />
      </g>
      {/* A — crossbar-less apex */}
      <g>
        <polygon points="90,35 103,9 109,9 96,35" />
        <polygon points="103,9 109,9 122,35 116,35" />
      </g>
      {/* C */}
      <g>
        <rect x="132" y="9" width="32" height="6" />
        <rect x="132" y="9" width="6" height="26" />
        <rect x="132" y="29" width="32" height="6" />
      </g>
      {/* E */}
      <g>
        <rect x="174" y="9" width="32" height="6" />
        <rect x="174" y="9" width="6" height="26" />
        <rect x="174" y="29" width="32" height="6" />
        <rect x="174" y="19.5" width="25" height="6" />
      </g>
      {/* X — wide diagonal cross */}
      <g>
        <polygon points="216,9 224,9 252,35 244,35" />
        <polygon points="244,9 252,9 224,35 216,35" />
      </g>
      {/* Long sweeping finish */}
      <path
        d="M192 14 C 236 10, 268 4, 300 1"
        stroke="currentColor"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
