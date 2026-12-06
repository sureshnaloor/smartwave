import Link from 'next/link';

/**
 * SmartWave brand mark: rounded gradient square with an NFC
 * "contactless waves" glyph, slowly rotating around the horizontal axis.
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <div
      className="logo-flip-perspective"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div className="logo-flip" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="SmartWave logo"
        >
          <defs>
            <linearGradient id="sw-logo-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00d4aa" />
              <stop offset="55%" stopColor="#00b4d8" />
              <stop offset="100%" stopColor="#ffb347" />
            </linearGradient>
          </defs>
          <rect x="1" y="1" width="46" height="46" rx="12" fill="url(#sw-logo-grad)" />
          <rect x="1" y="1" width="46" height="46" rx="12" fill="black" opacity="0.12" />
          {/* NFC contactless waves */}
          <g stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fill="none">
            <circle cx="15" cy="24" r="2.2" fill="#ffffff" stroke="none" />
            <path d="M20.5 17.5a9.5 9.5 0 0 1 0 13" />
            <path d="M26.5 13a16 16 0 0 1 0 22" />
            <path d="M32.5 8.5a23 23 0 0 1 0 31" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Full logo: NFC mark + SmartWave wordmark, linked to home.
 */
export default function Logo({
  size = 32,
  withWordmark = true,
  href = '/',
  className = '',
}: {
  size?: number;
  withWordmark?: boolean;
  href?: string;
  className?: string;
}) {
  return (
    <Link href={href} className={`group flex items-center gap-2 shrink-0 whitespace-nowrap no-underline ${className}`} dir="ltr">
      <div className="shrink-0 transition-transform duration-300 group-hover:scale-105">
        <LogoMark size={size} />
      </div>
      {withWordmark && (
        <span className="text-lg font-semibold tracking-tight text-slate-800 dark:text-slate-100 group-hover:text-smart-teal transition-colors">
          SmartWave
        </span>
      )}
    </Link>
  );
}
