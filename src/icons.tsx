import type { ReactNode } from 'react';
import type { SubjectId } from './subjects';

// Íconos dibujados en SVG (no emojis): se ven igual en cualquier PC y no dependen de internet.

interface IconProps {
  className?: string;
}

function Svg({ children, className, strokeWidth = 2.1 }: IconProps & { children: ReactNode; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

const SUBJECT_PATHS: Record<SubjectId, ReactNode> = {
  matematicas: <path d="M7 4v6M4 7h6M14 7h6M4.5 14.5l5 5M9.5 14.5l-5 5M14 15.5h6M14 18.5h6" />,
  lenguaje: (
    <path d="M12 6.5C9.5 5 6.5 4.6 3.5 5.2v13c3-.6 6 0 8.5 1.5 2.5-1.5 5.5-2.1 8.5-1.5v-13C17.5 4.6 14.5 5 12 6.5zM12 6.5v13.2" />
  ),
  naturales: (
    <path d="M12 20.5V12M12 12c0-4 2.8-6.8 7.5-6.8 0 4.2-2.9 6.8-7.5 6.8zM12 14.5c0-3.2-2.3-5.3-6-5.3 0 3.3 2.3 5.3 6 5.3zM8 20.5h8" />
  ),
  sociales: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17" />
    </>
  ),
  ingles: (
    <>
      <path d="M4 5.5h16v10.5h-9l-4.5 3.5V16H4z" />
      <path d="M9.5 13l2.5-6 2.5 6M10.4 11h3.2" />
    </>
  ),
};

export function SubjectIcon({ subject, className }: IconProps & { subject: SubjectId }) {
  return <Svg className={className}>{SUBJECT_PATHS[subject]}</Svg>;
}

export const StartIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.3}>
    <path d="M4 12h15M14 7l5 5-5 5" />
  </Svg>
);

export const FlagIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.3}>
    <path d="M6 21V4M6 4h11l-2 4 2 4H6" />
  </Svg>
);

export const TrophyIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.2}>
    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
  </Svg>
);

export const CheckIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={3}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
);

export const CloseIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.6}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export const DiceIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.2}>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <circle cx="9" cy="9" r="1.2" fill="currentColor" />
    <circle cx="15" cy="15" r="1.2" fill="currentColor" />
  </Svg>
);

export const PencilIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.2}>
    <path d="M4 20l2.5-7.5L17 2l5 5-10.5 10.5zM6.5 12.5l5 5" />
  </Svg>
);

export const ExitIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.2}>
    <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />
  </Svg>
);

export const SoundOnIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.2}>
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />
  </Svg>
);

export const SoundOffIcon = (p: IconProps) => (
  <Svg {...p} strokeWidth={2.2}>
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" />
    <path d="M16 9.5l5 5M21 9.5l-5 5" />
  </Svg>
);
