import React from 'react';

interface AleeshaLogoProps {
  className?: string;
  showText?: boolean;
  tone?: 'dark' | 'light';
}

export const AleeshaLogo: React.FC<AleeshaLogoProps> = ({
  className = '',
  showText = true,
  tone = 'dark',
}) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_2px_6px_rgba(37,99,235,0.28)]"
      >
        <defs>
          <linearGradient id="aleeshaMarkGrad" x1="0" y1="0" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>
        <rect width="30" height="30" rx="8" fill="url(#aleeshaMarkGrad)" />
        <rect x="0.5" y="0.5" width="29" height="29" rx="7.5" stroke="white" strokeOpacity="0.16" />
        <path
          d="M10.2 19.6H20.3C22.343 19.6 24 17.943 24 15.9C24 13.992 22.556 12.422 20.7 12.222C20.091 9.782 17.886 7.973 15.259 7.973C12.166 7.973 9.659 10.48 9.659 13.573C9.659 13.704 9.663 13.835 9.673 13.964C7.917 14.336 6.6 15.896 6.6 17.765C6.6 18.778 7.422 19.6 8.435 19.6H10.2Z"
          fill="white"
        />
        <rect x="13.2" y="14.3" width="3.8" height="3.4" rx="0.9" fill="#1E3A8A" />
      </svg>
      {showText && (
        <span
          className={`font-display text-lg font-bold tracking-tight ${
            tone === 'light' ? 'text-white' : 'text-slate-900'
          }`}
        >
          Aleesha Cloud
        </span>
      )}
    </span>
  );
};
