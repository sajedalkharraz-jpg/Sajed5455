import { CheckCircle2, CircleDot, Clock, Lock, Wrench, AlertCircle, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { TicketPriority, TicketStatus } from '../types/helpdesk';

interface StatusProps {
  status: TicketStatus;
  label: string;
}

const STATUS_STYLES: Record<TicketStatus, { text: string; bg: string; icon: typeof CircleDot }> = {
  open: { text: 'text-blue-700', bg: 'bg-blue-50', icon: CircleDot },
  in_progress: { text: 'text-amber-800', bg: 'bg-amber-50', icon: Wrench },
  pending: { text: 'text-violet-700', bg: 'bg-violet-50', icon: Clock },
  resolved: { text: 'text-emerald-700', bg: 'bg-emerald-50', icon: CheckCircle2 },
  closed: { text: 'text-slate-700', bg: 'bg-slate-100', icon: Lock },
};

export function StatusIndicator({ status, label }: StatusProps) {
  const style = STATUS_STYLES[status];
  const Icon = style.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${style.bg} ${style.text}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

const PRIORITY_STYLES: Record<TicketPriority, { text: string; icon: typeof Minus }> = {
  low: { text: 'text-slate-600', icon: ArrowDown },
  medium: { text: 'text-blue-700', icon: Minus },
  high: { text: 'text-amber-700', icon: ArrowUp },
  urgent: { text: 'text-red-700', icon: AlertCircle },
};

export function PriorityLabel({ priority, label }: { priority: TicketPriority; label: string }) {
  const style = PRIORITY_STYLES[priority];
  const Icon = style.icon;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${style.text}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function formatRelativeTime(
  ts: { seconds: number; nanoseconds: number } | null | undefined,
  labels: { justNow: string; minutesAgo: string; hoursAgo: string; daysAgo: string }
): string {
  if (!ts || typeof ts.seconds !== 'number') return labels.justNow;
  const diffSec = Math.max(0, Math.floor(Date.now() / 1000 - ts.seconds));
  if (diffSec < 60) return labels.justNow;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}${labels.minutesAgo}`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}${labels.hoursAgo}`;
  const days = Math.floor(hrs / 24);
  return `${days}${labels.daysAgo}`;
}
