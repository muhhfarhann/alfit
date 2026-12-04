import type { SVGProps } from "react";

const paths = {
  home: <path d="M3 10.4 12 3l9 7.4V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4.5 4.5" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </>
  ),
  droplet: <path d="M12 2.7 6.3 9a7.5 7.5 0 1 0 11.4 0z" />,
  flame: (
    <path d="M12 3c.8 2.6 4 4.6 4 8a4 4 0 0 1-8 0c0-1.2.6-2.2.6-2.2S7 10.4 7 13.4a5 5 0 0 0 10 0C17 8 12 3 12 3z" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M20 6 9 17l-5-5" />,
  "chevron-right": <path d="m9 18 6-6-6-6" />,
  "chevron-left": <path d="m15 18-6-6 6-6" />,
  "arrow-right": <path d="M5 12h14m-6-6 6 6-6 6" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  smile: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <path d="M9 9.5h.01M15 9.5h.01" />
    </>
  ),
  brain: (
    <>
      <path d="M12 5.5A2.5 2.5 0 0 0 9.5 3 2.5 2.5 0 0 0 7 5.5v.3A2.7 2.7 0 0 0 5 8.4c0 1 .6 2 1.4 2.4A2.8 2.8 0 0 0 5.6 14 2.8 2.8 0 0 0 9 17.4V21h3" />
      <path d="M12 5.5A2.5 2.5 0 0 1 14.5 3 2.5 2.5 0 0 1 17 5.5v.3a2.7 2.7 0 0 1 2 2.6c0 1-.6 2-1.4 2.4a2.8 2.8 0 0 1 .8 3.2 2.8 2.8 0 0 1-3.4 3.4V21h-3" />
      <path d="M12 9v8" />
    </>
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 0-2 2z" />
      <path d="M8 7h6" />
    </>
  ),
  wind: (
    <>
      <path d="M3 8h11a3 3 0 1 0-3-3" />
      <path d="M3 16h13a3 3 0 1 1-3 3" />
      <path d="M3 12h8" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 21a6.5 6.5 0 0 1 13 0" />
      <path d="M17 11a3 3 0 1 0 0-6" />
      <path d="M18.5 21a6 6 0 0 0-2.7-5" />
    </>
  ),
  chat: <path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z" />,
  salad: (
    <>
      <path d="M4 12h16a8 8 0 0 1-16 0z" />
      <path d="M8 12c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5" />
      <path d="M12 7.5V4" />
    </>
  ),
  scale: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M8 10a4 4 0 0 1 8 0" />
      <path d="m12 10 2.5-2" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
      <path d="M18 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
    </>
  ),
  heart: (
    <path d="M20.8 5.6a5 5 0 0 0-7 0L12 7.3l-1.8-1.7a5 5 0 0 0-7 7L12 21l8.8-8.4a5 5 0 0 0 0-7z" />
  ),
  x: <path d="M18 6 6 18M6 6l12 12" />,
  download: <path d="M12 3v12m-4-4 4 4 4-4M5 21h14" />,
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </>
  ),
  activity: <path d="M3 12h4l2.5-7 4 14L16 12h5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.4" />
    </>
  ),
  play: <path d="M7 4.5v15l13-7.5z" />,
  pause: <path d="M8 4.5v15M16 4.5v15" />,
  leaf: (
    <>
      <path d="M4 20c0-8 7-14 16-15 1 9-4 16-11 16a5 5 0 0 1-5-5z" />
      <path d="M9 15c2-3 4-5 8-7" />
    </>
  ),
  refresh: <path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" />,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  cloud: <path d="M17.5 19a4.5 4.5 0 0 0 .5-8.9A6 6 0 0 0 6.2 11 4 4 0 0 0 7 19z" />,
  logout: (
    <>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="M10 17l5-5-5-5M15 12H3" />
    </>
  ),
  star: (
    <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9z" />
  ),
  "wifi-off": (
    <>
      <path d="M2 2l20 20" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M5 12.8a10 10 0 0 1 5.2-2.6" />
      <path d="M15.4 10.6a10 10 0 0 1 3.6 2.2" />
      <path d="M12 20h.01" />
    </>
  ),
  smartphone: (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2.5" />
      <path d="M12 18h.01" />
    </>
  ),
} as const;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  className = "size-5",
  strokeWidth = 1.8,
  ...rest
}: { name: IconName; className?: string; strokeWidth?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
