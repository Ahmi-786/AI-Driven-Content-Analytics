import type { ComponentType, SVGProps } from "react";
import {
  IconOverview,
  IconVideos,
  IconAudience,
  IconTrends,
  IconForecast,
  IconScripts,
  IconThumbnails,
  IconCompetitors,
  IconReports,
  IconSettings,
} from "@/components/ui/Icons";

export interface NavItem {
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
}

/* Primary console navigation. Grouped: pulse → studio → settings. */
export const NAV_PRIMARY: NavItem[] = [
  { href: "/dashboard", label: "Overview", Icon: IconOverview },
  { href: "/dashboard/videos", label: "Videos", Icon: IconVideos },
  { href: "/dashboard/audience", label: "Audience", Icon: IconAudience },
];

export const NAV_STUDIO: NavItem[] = [
  { href: "/dashboard/trends", label: "Trends", Icon: IconTrends },
  { href: "/dashboard/forecast", label: "Forecast", Icon: IconForecast },
  { href: "/dashboard/scripts", label: "Scripts", Icon: IconScripts },
  { href: "/dashboard/thumbnails", label: "Thumbnails", Icon: IconThumbnails },
  { href: "/dashboard/competitors", label: "Competitors", Icon: IconCompetitors },
  { href: "/dashboard/reports", label: "Reports", Icon: IconReports },
];

export const NAV_FOOTER: NavItem[] = [
  { href: "/dashboard/settings", label: "Settings", Icon: IconSettings },
];
