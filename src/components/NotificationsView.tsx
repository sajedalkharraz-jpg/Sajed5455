import { Bell, CheckCheck, ArrowRight } from 'lucide-react';
import { UserNotification } from '../types/helpdesk';
import { Translations } from '../i18n/translations';
import { formatRelativeTime } from './StatusBadge';

interface NotificationsViewProps {
  notifications: UserNotification[];
  t: Translations;
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
  onOpenTicket: (ticketId: string, notificationId: string) => void;
}

export function NotificationsView({
  notifications,
  t,
  onMarkRead,
  onMarkAllRead,
  onOpenTicket,
}: NotificationsViewProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t.notificationsTitle}</h1>
          <p className="text-sm text-slate-600">{t.notificationsSubtitle}</p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            {t.markAllRead}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center space-y-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Bell className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm text-slate-600 max-w-sm mx-auto">{t.noNotifications}</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                notif.read ? 'bg-white' : 'bg-blue-50/40'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-medium text-blue-700 tabular-nums">
                    {notif.ticketNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatRelativeTime(notif.createdAt, t)}</span>
                  {!notif.read && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-blue-700">{t.unreadCount}</span>
                    </>
                  )}
                </div>
                <h2 className="text-sm font-semibold text-slate-900">{notif.title}</h2>
                <p className="text-sm text-slate-600 line-clamp-2">{notif.body}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!notif.read && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(notif.id)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    ✓
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenTicket(notif.ticketId, notif.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-white border border-slate-200 hover:border-blue-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.openTicket}
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
