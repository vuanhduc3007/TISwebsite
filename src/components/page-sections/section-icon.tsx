import {
  IconAward, IconBattery, IconBolt, IconBuilding, IconBulb, IconChartBar, IconCheck, IconClock, IconDiamond, IconEye,
  IconHeart, IconHeartHandshake, IconLeaf, IconMail, IconMapPin, IconPhone, IconPlug, IconRocket, IconServer,
  IconShieldCheck, IconStar, IconSun, IconTarget, IconTool, IconUsers, IconWifi
} from "@tabler/icons-react";
import type { IconKey } from "@/lib/page-builder/schema";

export const SECTION_ICONS: Record<IconKey, typeof IconSun> = {
  server: IconServer, bolt: IconBolt, sun: IconSun, bulb: IconBulb, diamond: IconDiamond, handshake: IconHeartHandshake,
  heart: IconHeart, eye: IconEye, target: IconTarget, shield: IconShieldCheck, leaf: IconLeaf, tool: IconTool,
  users: IconUsers, building: IconBuilding, chart: IconChartBar, plug: IconPlug, wifi: IconWifi, battery: IconBattery,
  phone: IconPhone, mail: IconMail, "map-pin": IconMapPin, star: IconStar, check: IconCheck, rocket: IconRocket,
  clock: IconClock, award: IconAward
};

export function SectionIcon({ name, className, size, stroke = 1.6 }: { name: unknown; className?: string; size?: number; stroke?: number }) {
  const Icon = SECTION_ICONS[name as IconKey];
  return Icon ? <Icon className={className} size={size} stroke={stroke} aria-hidden="true" /> : null;
}
