import {
  Calendar,
  Check,
  Clock,
  Code,
  Database,
  DollarSign,
  Gauge,
  Globe,
  LayoutTemplate,
  Layers,
  Lock,
  MessageCircle,
  Puzzle,
  Rocket,
  Search,
  Server,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  TriangleExclamationPoint,
  Users,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react';

import { BLOCK_ICONS, type BlockIcon } from '@/core/blocks';

const ICONS: Record<BlockIcon, LucideIcon> = {
  zap: Zap,
  shield: Shield,
  gauge: Gauge,
  rocket: Rocket,
  layers: Layers,
  users: Users,
  globe: Globe,
  clock: Clock,
  check: Check,
  alert: TriangleExclamationPoint,
  'trending-up': TrendingUp,
  database: Database,
  code: Code,
  layout: LayoutTemplate,
  search: Search,
  lock: Lock,
  sparkles: Sparkles,
  workflow: Workflow,
  server: Server,
  dollar: DollarSign,
  calendar: Calendar,
  target: Target,
  puzzle: Puzzle,
  message: MessageCircle,
};

/**
 * Pure: the drawn icon for a block's icon name, or null for none or a name
 * the list does not have (one still streaming in).
 *
 * @param name The icon's name.
 */
export function blockIconOf(name: unknown): LucideIcon | null {
  const known: readonly unknown[] = BLOCK_ICONS;
  return known.includes(name) ? ICONS[name as BlockIcon] : null;
}
