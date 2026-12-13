import type { SVGProps } from "react";

export type IconName =
  | "plane"
  | "bus"
  | "subway"
  | "car"
  | "taxi"
  | "map"
  | "pin"
  | "star"
  | "clock"
  | "fuel"
  | "toll"
  | "users"
  | "check"
  | "chev"
  | "down"
  | "globe"
  | "swap"
  | "search"
  | "bed"
  | "food"
  | "close"
  | "wallet"
  | "left"
  | "spark"
  | "shield"
  | "filter"
  | "info"
  | "home"
  | "bell"
  | "cal"
  | "user"
  | "refresh";

const P: Record<IconName, string> = {
  plane:
    '<path d="M21.2 3.1 2.9 10.3c-.6.25-.55 1.12.08 1.3l6.5 1.83 1.83 6.5c.18.63 1.05.68 1.3.08L21.2 3.1Z" fill="currentColor" stroke="none"/>',
  bus:
    '<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M3 11h18M8 4v7M16 4v7M7 17v2M17 17v2"/><circle cx="8" cy="14" r=".9" fill="currentColor" stroke="none"/><circle cx="16" cy="14" r=".9" fill="currentColor" stroke="none"/>',
  subway:
    '<rect x="5" y="3" width="14" height="14" rx="4"/><path d="M5 11h14M9 21l1.6-3M15 21l-1.6-3"/><circle cx="9" cy="14" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="14" r=".9" fill="currentColor" stroke="none"/>',
  car:
    '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  taxi:
    '<path d="M9.5 3h5M12 3v3M4.5 15.5 6 10.6A2 2 0 0 1 7.9 9.2h8.2A2 2 0 0 1 18 10.6l1.5 4.9"/><path d="M3.5 15.5h17v3.2a.8.8 0 0 1-.8.8h-1.4a.8.8 0 0 1-.8-.8v-1h-11v1a.8.8 0 0 1-.8.8H4.3a.8.8 0 0 1-.8-.8Z"/>',
  map:
    '<path d="M9 3.5 3.5 5.6v15L9 18.4l6 2.1 5.5-2.1v-15L15 5.6Z"/><path d="M9 3.5v14.9M15 5.6v14.9"/>',
  pin:
    '<path d="M12 21.5s7-6.2 7-11.4A7 7 0 0 0 5 10.1c0 5.2 7 11.4 7 11.4Z"/><circle cx="12" cy="10" r="2.6"/>',
  star: '<path d="M12 2.6l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.7 6.1 20.8l1.2-6.6L2.5 9.6l6.6-.9Z" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2"/>',
  fuel:
    '<path d="M4 20.5V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v15.5"/><path d="M3 20.5h11"/><path d="M13 9h3.2a1.8 1.8 0 0 1 1.8 1.8v6a1.7 1.7 0 0 0 3.4 0V9.6L18 6.2"/><path d="M6.5 8.5h4"/>',
  toll: '<rect x="2.5" y="5" width="19" height="14" rx="2.6"/><path d="M2.5 9.6h19"/><path d="M6.5 14.6h4"/>',
  users:
    '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20.2a6.2 6.2 0 0 1 12.4 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6.2M17.5 14.4a5.6 5.6 0 0 1 3.7 5.2"/>',
  check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  globe:
    '<circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4"/><path d="M12 2.8a14.2 14.2 0 0 1 3.7 9.2A14.2 14.2 0 0 1 12 21.2a14.2 14.2 0 0 1-3.7-9.2A14.2 14.2 0 0 1 12 2.8Z"/>',
  swap:
    '<path d="M7.5 4.5v13M7.5 4.5 4.2 7.8M7.5 4.5l3.3 3.3"/><path d="M16.5 19.5v-13M16.5 19.5l3.3-3.3M16.5 19.5l-3.3-3.3"/>',
  search: '<circle cx="10.8" cy="10.8" r="7"/><path d="M20.5 20.5l-4.6-4.6"/>',
  bed:
    '<path d="M3 19v-9M3 15h18v4M21 19v-5a2 2 0 0 0-2-2H9v3"/><circle cx="6.5" cy="10.5" r="1.8"/>',
  food:
    '<path d="M7 3v7.5a2.5 2.5 0 0 0 5 0V3"/><path d="M9.5 10.5V21"/><path d="M17 3c-1.2 1.4-1.8 3.2-1.8 5.4 0 1.7.6 2.6 1.8 3.1V21"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  wallet:
    '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2" fill="currentColor" stroke="none"/>',
  left: '<path d="M15 4.5 7.5 12 15 19.5"/>',
  spark: '<path d="M12 2.5l1.9 5.4 5.4 1.9-5.4 1.9L12 17.1l-1.9-5.4L4.7 9.8l5.4-1.9Z" fill="currentColor" stroke="none"/>',
  shield: '<path d="M12 3 5 5.6v5.2c0 4.4 2.9 8.2 7 9.2 4.1-1 7-4.8 7-9.2V5.6Z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/>',
  home: '<path d="M4 10.6 12 3.4l8 7.2V20a1 1 0 0 1-1 1h-4.6v-6H9.6v6H5a1 1 0 0 1-1-1Z"/>',
  bell: '<path d="M6.2 8.4a5.8 5.8 0 0 1 11.6 0c0 6.6 2.4 8.4 2.4 8.4H3.8s2.4-1.8 2.4-8.4"/><path d="M10.2 20.4a2 2 0 0 0 3.6 0"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.4"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M14 14h2M8 17.4h2M14 17.4h2"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.9 20.4a7.2 7.2 0 0 1 14.2 0"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.5 6.4"/><path d="M20 5v6h-6"/>',
};

export default function Icon({
  name,
  size = 16,
  className,
  ...rest
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
      dangerouslySetInnerHTML={{ __html: P[name] }}
    />
  );
}
