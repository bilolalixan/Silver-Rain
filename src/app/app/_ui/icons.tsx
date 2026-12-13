// Icons used by Silver Rain OS, by name, so server code can pass a name
// to client components (a component itself cannot cross that boundary).
import {
  House, CalendarDays, Inbox, Wallet, Users, Settings, Columns3, List, CalendarRange,
  Phone, Clock, DoorOpen, CircleDot, CircleAlert, CircleCheck, CircleX, Building2, Banknote,
  Receipt, Tag, MessageSquare, Sparkle, Asterisk, Target, UserRound, FileText, Hash, Coins,
  LoaderCircle, Flower2, CircleDashed, CalendarCheck, TrendingUp, CreditCard, Plus, DoorClosed,
} from "lucide-react";

export const ICONS = {
  home: House, calendar: CalendarDays, inbox: Inbox, wallet: Wallet, users: Users, settings: Settings,
  kanban: Columns3, list: List, grid: CalendarRange, phone: Phone, clock: Clock, door: DoorOpen,
  doorClosed: DoorClosed, dot: CircleDot, alert: CircleAlert, check: CircleCheck, x: CircleX,
  building: Building2, cash: Banknote, receipt: Receipt, tag: Tag, message: MessageSquare,
  sparkle: Sparkle, asterisk: Asterisk, target: Target, user: UserRound, file: FileText, hash: Hash,
  coins: Coins, loader: LoaderCircle, flower: Flower2, dashed: CircleDashed, calendarCheck: CalendarCheck,
  trend: TrendingUp, card: CreditCard, plus: Plus,
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const C = ICONS[name];
  return <C className={className} strokeWidth={1.75} aria-hidden />;
}
