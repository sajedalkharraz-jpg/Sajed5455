import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { collection, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import {
  Bell,
  Code2,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import {
  AppLanguage,
  EngineerRecord,
  SupportTicket,
  TICKET_STATUSES,
  TicketStatus,
  UserNotification,
  UserProfile,
  UserRole,
} from './types/helpdesk';
import { translations } from './i18n/translations';
import {
  ensureUserProfile,
  markAllNotificationsRead,
  markNotificationRead,
  seedSampleTickets,
  updateUserLanguage,
} from './lib/helpdeskService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthScreen } from './components/AuthScreen';
import { CreateTicketModal } from './components/CreateTicketModal';
import { TicketDetailView } from './components/TicketDetailView';
import { NotificationsView } from './components/NotificationsView';
import { EngineersView } from './components/EngineersView';
import { AndroidProjectView } from './components/AndroidProjectView';
import { SecurityRulesView } from './components/SecurityRulesView';
import { formatRelativeTime, PriorityLabel, StatusIndicator } from './components/StatusBadge';

type NavView = 'tickets' | 'notifications' | 'engineers' | 'android' | 'security';

function DeskFlowWorkspace() {
  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      return localStorage.getItem('deskflow_lang') === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEngineerAccount, setIsEngineerAccount] = useState(false);
  const [viewRole, setViewRole] = useState<UserRole>('customer');

  const [activeNav, setActiveNav] = useState<NavView>('tickets');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [engineers, setEngineers] = useState<EngineerRecord[]>([]);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('deskflow_lang', language);
    } catch {
      // Ignore storage failures
    }
  }, [language]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (!fbUser) {
        setProfile(null);
        setIsAdmin(false);
        setIsEngineerAccount(false);
        setViewRole('customer');
        setTickets([]);
        setNotifications([]);
        setEngineers([]);
        setSelectedTicketId(null);
        setAuthReady(true);
        setTicketsLoading(false);
        return;
      }

      try {
        const res = await ensureUserProfile(fbUser, language);
        setProfile(res.profile);
        setIsAdmin(res.isAdmin);
        setIsEngineerAccount(res.isEngineer);
        setViewRole(res.isEngineer ? 'engineer' : 'customer');
      } catch (err) {
        console.error(err);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Scoped real-time tickets subscription
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) return;
    setTicketsLoading(true);
    const path = 'tickets';
    const ticketsQuery =
      viewRole === 'engineer' && isAdmin
        ? query(collection(db, path), orderBy('updatedAt', 'desc'), limit(100))
        : viewRole === 'engineer'
        ? query(
            collection(db, path),
            where('assignedEngineerId', '==', uid),
            orderBy('updatedAt', 'desc'),
            limit(100)
          )
        : query(
            collection(db, path),
            where('customerId', '==', uid),
            orderBy('updatedAt', 'desc'),
            limit(100)
          );

    const unsub = onSnapshot(
      ticketsQuery,
      (snap) => {
        setTickets(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicket, 'id'>) })));
        setTicketsLoading(false);
      },
      (error) => {
        setTicketsLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsub;
  }, [authReady, uid, viewRole, isAdmin]);

  // Scoped real-time notifications subscription
  useEffect(() => {
    if (!authReady || !uid) return;
    const path = 'notifications';
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setNotifications(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserNotification, 'id'>) }))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, uid]);

  // Admin-only engineers allowlist listener
  useEffect(() => {
    if (!authReady || !uid || !isAdmin) return;
    const path = 'engineers';
    const unsub = onSnapshot(
      query(collection(db, path), limit(50)),
      (snap) => {
        setEngineers(snap.docs.map((d) => d.data() as EngineerRecord));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, uid, isAdmin]);

  const handleToggleLanguage = (nextLang: AppLanguage) => {
    setLanguage(nextLang);
    if (uid) {
      void updateUserLanguage(uid, nextLang);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleTicketCreated = (ticketId: string, storageFallbackUsed: boolean) => {
    setSelectedTicketId(ticketId);
    setActiveNav('tickets');
    if (storageFallbackUsed) {
      setBannerNotice(t.storageNotice);
    } else {
      setBannerNotice(null);
    }
  };

  const handleLoadSamples = async () => {
    if (!user || seeding) return;
    setSeeding(true);
    try {
      await seedSampleTickets(user, profile?.displayName || user.displayName || 'Lead Engineer');
    } finally {
      setSeeding(false);
    }
  };

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const counts = useMemo(() => {
    const map: Record<TicketStatus, number> = {
      open: 0,
      in_progress: 0,
      pending: 0,
      resolved: 0,
      closed: 0,
    };
    tickets.forEach((tk) => {
      if (tk.status in map) map[tk.status] += 1;
    });
    return map;
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((tk) => {
      if (statusFilter !== 'all' && tk.status !== statusFilter) return false;
      if (!q) return true;
      return (
        tk.ticketNumber.toLowerCase().includes(q) ||
        tk.title.toLowerCase().includes(q) ||
        tk.customerName.toLowerCase().includes(q) ||
        t.category[tk.category].toLowerCase().includes(q)
      );
    });
  }, [tickets, statusFilter, searchQuery, t]);

  const selectedTicket = useMemo(
    () => tickets.find((tk) => tk.id === selectedTicketId) || null,
    [tickets, selectedTicketId]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <div className="w-5 h-5 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
          <span>{t.appName}</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen t={t} language={language} onToggleLanguage={handleToggleLanguage} />;
  }

  const displayName = profile?.displayName || user.displayName || user.email?.split('@')[0] || 'User';
  const avatarSrc =
    viewRole === 'engineer'
      ? '/src/assets/images/avatar_engineer_1798606421001.jpg'
      : '/src/assets/images/avatar_customer_1798606420963.jpg';

  const navItems: Array<{ id: NavView; label: string; icon: typeof Ticket; badge?: number }> = [
    {
      id: 'tickets',
      label: viewRole === 'engineer' ? t.navDashboard : t.navMyTickets,
      icon: viewRole === 'engineer' ? LayoutDashboard : Ticket,
    },
    { id: 'notifications', label: t.navNotifications, icon: Bell, badge: unreadCount },
    ...(isAdmin && viewRole === 'engineer'
      ? [{ id: 'engineers' as NavView, label: t.navEngineers, icon: Users }]
      : []),
    { id: 'android', label: t.navAndroidProject, icon: Code2 },
    { id: 'security', label: t.navSecurityRules, icon: ShieldCheck },
  ];

  const handleNavSelect = (id: NavView) => {
    setActiveNav(id);
    if (id !== 'tickets') setSelectedTicketId(null);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 py-5 flex items-center justify-between gap-2 border-b border-slate-100">
        <div className="flex items-center gap-2.5 text-slate-900">
          <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="text-base font-bold tracking-tight whitespace-nowrap">{t.appName}</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
          aria-label={t.cancel}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Role switcher only visible to verified Engineers/Admins for live workflow testing */}
      {isEngineerAccount && (
        <div className="px-4 pt-4">
          <div className="text-[11px] font-medium text-slate-500 px-1 mb-1.5">{t.viewAs}</div>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setViewRole('engineer');
                setSelectedTicketId(null);
                setActiveNav('tickets');
              }}
              className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                viewRole === 'engineer' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t.roleEngineer}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewRole('customer');
                setSelectedTicketId(null);
                setActiveNav('tickets');
              }}
              className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                viewRole === 'customer' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t.roleCustomer}
            </button>
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavSelect(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="font-mono text-[11px] font-semibold text-white bg-blue-700 px-1.5 py-0.5 rounded tabular-nums shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Account footer */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center gap-2.5">
          <img
            src={avatarSrc}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-slate-900 truncate">{displayName}</div>
            <div className="text-[11px] text-slate-500 truncate">
              {isAdmin ? t.roleAdmin : isEngineerAccount ? t.roleEngineer : t.roleCustomer}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          {t.signOut}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-e border-slate-200 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/35"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] h-full border-e border-slate-200 z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ms-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 truncate">
              <span className="font-medium text-slate-900 whitespace-nowrap">{t.appName}</span>
              <span aria-hidden="true">/</span>
              <span className="truncate whitespace-nowrap">
                {activeNav === 'tickets'
                  ? selectedTicket
                    ? selectedTicket.ticketNumber
                    : viewRole === 'engineer'
                    ? t.navDashboard
                    : t.navMyTickets
                  : activeNav === 'notifications'
                  ? t.navNotifications
                  : activeNav === 'engineers'
                  ? t.navEngineers
                  : activeNav === 'android'
                  ? t.navAndroidProject
                  : t.navSecurityRules}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Language">
              <button
                type="button"
                onClick={() => handleToggleLanguage('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleToggleLanguage('ar')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'ar' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                العربية
              </button>
            </div>

            {activeNav === 'tickets' && !selectedTicket && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{t.navCreateTicket}</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {bannerNotice && (
            <div className="flex items-start justify-between gap-4 bg-blue-50 border border-blue-200 text-blue-900 text-xs rounded-lg px-4 py-3">
              <span>{bannerNotice}</span>
              <button
                type="button"
                onClick={() => setBannerNotice(null)}
                className="p-0.5 hover:bg-blue-100 rounded cursor-pointer shrink-0"
                aria-label={t.cancel}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeNav === 'tickets' && selectedTicket ? (
            <TicketDetailView
              ticket={selectedTicket}
              user={user}
              displayName={displayName}
              activeRole={viewRole}
              isAdmin={isAdmin}
              engineers={engineers}
              t={t}
              onBack={() => setSelectedTicketId(null)}
            />
          ) : activeNav === 'tickets' ? (
            <div className="space-y-6">
              {/* Heading */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {viewRole === 'engineer' ? t.navDashboard : t.navMyTickets}
                  </h1>
                  <p className="text-sm text-slate-600">
                    {viewRole === 'engineer'
                      ? `${tickets.length} ${t.navAllTickets.toLowerCase()} · ${counts.open} ${t.kpiOpen.toLowerCase()}`
                      : `${tickets.length} ${t.navMyTickets.toLowerCase()} · ${unreadCount} ${t.unreadCount}`}
                  </p>
                </div>

                {isAdmin && tickets.length === 0 && !ticketsLoading && (
                  <button
                    type="button"
                    onClick={handleLoadSamples}
                    disabled={seeding}
                    className="px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {seeding ? t.loadingSamples : t.loadSampleTickets}
                  </button>
                )}
              </div>

              {/* Single-elevation KPI strip */}
              <section className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-slate-100 overflow-hidden">
                {[
                  { label: t.kpiTotal, value: tickets.length, tone: 'text-slate-900' },
                  { label: t.kpiOpen, value: counts.open, tone: 'text-blue-700' },
                  { label: t.kpiInProgress, value: counts.in_progress, tone: 'text-amber-700' },
                  { label: t.kpiPending, value: counts.pending, tone: 'text-violet-700' },
                  { label: t.kpiResolved, value: counts.resolved, tone: 'text-emerald-700' },
                  { label: t.kpiClosed, value: counts.closed, tone: 'text-slate-600' },
                ].map((kpi) => (
                  <div key={kpi.label} className="px-5 py-4 space-y-1">
                    <div className="text-xs text-slate-500">{kpi.label}</div>
                    <div className={`text-2xl font-bold font-mono tabular-nums ${kpi.tone}`}>
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </section>

              {/* Toolbar: Search + Segmented Status Filter */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full ps-9 pe-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                  {(['all', ...TICKET_STATUSES] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        statusFilter === st
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st === 'all' ? t.filterAll : t.status[st]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ticket Table */}
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {ticketsLoading ? (
                  <div className="p-6 space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-11 bg-slate-100 rounded-lg animate-pulse" />
                    ))}
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="py-16 px-6 text-center space-y-4">
                    <p className="text-sm text-slate-600">
                      {tickets.length === 0
                        ? viewRole === 'engineer'
                          ? t.emptyTicketsEngineer
                          : t.emptyTicketsCustomer
                        : t.emptyFiltered}
                    </p>
                    {tickets.length === 0 && (
                      <button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        {t.navCreateTicket}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-start border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                          <th className="py-3 px-4 text-start whitespace-nowrap">{t.ticketColId}</th>
                          <th className="py-3 px-4 text-start">{t.ticketColSubject}</th>
                          <th className="py-3 px-4 text-start whitespace-nowrap">{t.ticketColCategory}</th>
                          <th className="py-3 px-4 text-start whitespace-nowrap">{t.ticketColPriority}</th>
                          <th className="py-3 px-4 text-start whitespace-nowrap">{t.ticketColStatus}</th>
                          <th className="py-3 px-4 text-start whitespace-nowrap">{t.ticketColAssignee}</th>
                          <th className="py-3 px-4 text-end whitespace-nowrap">{t.ticketColUpdated}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {filteredTickets.map((tk) => (
                          <tr
                            key={tk.id}
                            onClick={() => setSelectedTicketId(tk.id)}
                            className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                          >
                            <td className="py-3.5 px-4 font-mono text-xs font-medium text-blue-700 tabular-nums whitespace-nowrap">
                              {tk.ticketNumber}
                            </td>
                            <td className="py-3.5 px-4 min-w-[240px]">
                              <div className="font-medium text-slate-900 line-clamp-1">{tk.title}</div>
                              <div className="text-xs text-slate-500 line-clamp-1">
                                {tk.latestFeedback || tk.customerName}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                              {t.category[tk.category]}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <PriorityLabel priority={tk.priority} label={t.priority[tk.priority]} />
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusIndicator status={tk.status} label={t.status[tk.status]} />
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                              {tk.assignedEngineerName || t.unassigned}
                            </td>
                            <td className="py-3.5 px-4 text-end text-xs text-slate-500 tabular-nums whitespace-nowrap">
                              {formatRelativeTime(tk.updatedAt, t)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          ) : activeNav === 'notifications' ? (
            <NotificationsView
              notifications={notifications}
              t={t}
              onMarkRead={(id) => void markNotificationRead(id)}
              onMarkAllRead={() => void markAllNotificationsRead(user.uid)}
              onOpenTicket={(ticketId, notifId) => {
                void markNotificationRead(notifId);
                setSelectedTicketId(ticketId);
                setActiveNav('tickets');
              }}
            />
          ) : activeNav === 'engineers' ? (
            <EngineersView engineers={engineers} t={t} />
          ) : activeNav === 'android' ? (
            <AndroidProjectView t={t} />
          ) : (
            <SecurityRulesView t={t} />
          )}
        </main>
      </div>

      <CreateTicketModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        user={user}
        displayName={displayName}
        t={t}
        onCreated={handleTicketCreated}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DeskFlowWorkspace />
    </ErrorBoundary>
  );
}
