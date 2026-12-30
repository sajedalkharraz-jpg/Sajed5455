import { FormEvent, useEffect, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { ArrowLeft, Check, Clock, Lock, Paperclip, Send, Shield, UserCheck } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  EngineerRecord,
  FIELD_LIMITS,
  SupportTicket,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TicketFeedback,
  TicketHistory,
  TicketPriority,
  TicketStatus,
  UserRole,
} from '../types/helpdesk';
import { Translations } from '../i18n/translations';
import { postTicketFeedback, saveEngineerTicketUpdate } from '../lib/helpdeskService';
import { formatRelativeTime, PriorityLabel, StatusIndicator } from './StatusBadge';

interface TicketDetailViewProps {
  ticket: SupportTicket;
  user: User;
  displayName: string;
  activeRole: UserRole;
  isAdmin: boolean;
  engineers: EngineerRecord[];
  t: Translations;
  onBack: () => void;
}

export function TicketDetailView({
  ticket,
  user,
  displayName,
  activeRole,
  isAdmin,
  engineers,
  t,
  onBack,
}: TicketDetailViewProps) {
  const [feedback, setFeedback] = useState<TicketFeedback[]>([]);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const [assigneeId, setAssigneeId] = useState<string>(ticket.assignedEngineerId);
  const [resolutionNotes, setResolutionNotes] = useState<string>(ticket.resolutionNotes);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [message, setMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [sending, setSending] = useState(false);

  const isEngineerView = activeRole === 'engineer';
  const canEditTicket = isEngineerView && (isAdmin || ticket.status !== 'closed');

  useEffect(() => {
    setStatus(ticket.status);
    setPriority(ticket.priority);
    setAssigneeId(ticket.assignedEngineerId);
    setResolutionNotes(ticket.resolutionNotes);
  }, [ticket.id, ticket.status, ticket.priority, ticket.assignedEngineerId, ticket.resolutionNotes]);

  useEffect(() => {
    const fbPath = `tickets/${ticket.id}/feedback`;
    const fbQuery = isEngineerView
      ? query(collection(db, fbPath), orderBy('createdAt', 'asc'), limit(100))
      : query(
          collection(db, fbPath),
          where('isInternal', '==', false),
          orderBy('createdAt', 'asc'),
          limit(100)
        );

    const unsubFeedback = onSnapshot(
      fbQuery,
      (snap) => {
        setFeedback(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TicketFeedback, 'id'>) })));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, fbPath);
      }
    );

    const histPath = `tickets/${ticket.id}/history`;
    const histQuery = query(collection(db, histPath), orderBy('createdAt', 'desc'), limit(100));
    const unsubHistory = onSnapshot(
      histQuery,
      (snap) => {
        setHistory(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TicketHistory, 'id'>) })));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, histPath);
      }
    );

    return () => {
      unsubFeedback();
      unsubHistory();
    };
  }, [ticket.id, isEngineerView]);

  const handleSaveUpdates = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveNotice(null);
    setSaveError(null);

    try {
      const selectedEng = engineers.find((eng) => eng.uid === assigneeId);
      const assigneeName =
        assigneeId === ''
          ? ''
          : assigneeId === user.uid
          ? displayName
          : selectedEng?.displayName || ticket.assignedEngineerName || 'IT Engineer';

      await saveEngineerTicketUpdate({
        ticket,
        actor: user,
        actorName: displayName,
        isAdmin,
        status,
        priority,
        assignedEngineerId: assigneeId,
        assignedEngineerName: assigneeName,
        resolutionNotes,
      });
      setSaveNotice(t.changesSaved);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save updates.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendFeedback = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      await postTicketFeedback({
        ticket,
        author: user,
        authorName: displayName,
        authorRole: activeRole,
        message,
        isInternal: isEngineerView ? isInternal : false,
      });
      setMessage('');
      setIsInternal(false);
    } finally {
      setSending(false);
    }
  };

  const currentStepIndex = TICKET_STATUSES.indexOf(ticket.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          {t.backToTickets}
        </button>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
            {ticket.ticketNumber}
          </span>
          <PriorityLabel priority={ticket.priority} label={t.priority[ticket.priority]} />
          <StatusIndicator status={ticket.status} label={t.status[ticket.status]} />
        </div>
      </div>

      {/* Status tracker stepper */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="grid grid-cols-5 gap-2">
          {TICKET_STATUSES.map((step, idx) => {
            const active = idx === currentStepIndex;
            const completed = idx < currentStepIndex;
            return (
              <div key={step} className="space-y-2">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    active ? 'bg-blue-700' : completed ? 'bg-blue-300' : 'bg-slate-200'
                  }`}
                />
                <div className="flex items-center gap-1 text-xs">
                  {completed && <Check className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />}
                  <span
                    className={`truncate ${
                      active
                        ? 'font-semibold text-blue-700'
                        : completed
                        ? 'font-medium text-slate-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {t.status[step]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main content: ticket overview + feedback thread */}
        <div className="lg:col-span-8 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="space-y-2">
              <h1 className="text-xl font-semibold text-slate-900 leading-snug">{ticket.title}</h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  {t.submittedBy}: <strong className="font-medium text-slate-700">{ticket.customerName}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>{t.category[ticket.category]}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.assignedTo}:{' '}
                  <strong className="font-medium text-slate-700">
                    {ticket.assignedEngineerName || t.unassigned}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatRelativeTime(ticket.updatedAt, t)}</span>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{ticket.description}</p>

            {/* Attachments */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.attachmentsLabel}</span>
              </div>
              {ticket.attachmentUrls.length === 0 ? (
                <p className="text-xs text-slate-400">{t.noAttachments}</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {ticket.attachmentUrls.map((url, idx) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-lg overflow-hidden border border-slate-200 hover:border-blue-500 transition-colors aspect-[4/3] bg-slate-100"
                    >
                      <img
                        src={url}
                        alt={`Attachment ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Customer-visible resolution notes */}
            {ticket.resolutionNotes && (
              <div className="pt-4 border-t border-slate-100 space-y-1.5">
                <h2 className="text-xs font-semibold text-emerald-800">{t.resolutionNotes}</h2>
                <p className="text-sm text-slate-700 bg-emerald-50/60 border border-emerald-200/70 rounded-lg p-3.5 whitespace-pre-wrap">
                  {ticket.resolutionNotes}
                </p>
              </div>
            )}
          </section>

          {/* Technical feedback & reply thread */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-900">{t.feedbackThread}</h2>

            {feedback.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">{t.noFeedbackYet}</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {feedback.map((item) => (
                  <article key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="font-semibold text-slate-900">{item.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.authorRole === 'engineer' ? t.roleEngineer : t.roleCustomer}
                        </span>
                        {item.isInternal && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                              <Shield className="w-3 h-3" aria-hidden="true" />
                              {t.internalNoteLabel}
                            </span>
                          </>
                        )}
                      </div>
                      <span className="text-slate-400 tabular-nums">
                        {formatRelativeTime(item.createdAt, t)}
                      </span>
                    </div>
                    <p
                      className={`text-sm leading-relaxed whitespace-pre-wrap ${
                        item.isInternal
                          ? 'bg-amber-50/60 border border-amber-200/70 rounded-lg p-3 text-slate-800'
                          : 'text-slate-700'
                      }`}
                    >
                      {item.message}
                    </p>
                  </article>
                ))}
              </div>
            )}

            <form onSubmit={handleSendFeedback} className="pt-4 border-t border-slate-100 space-y-3">
              <textarea
                rows={3}
                maxLength={FIELD_LIMITS.feedbackMax}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={isEngineerView ? t.addFeedbackPlaceholder : t.addReplyPlaceholder}
                disabled={!isAdmin && ticket.status === 'closed'}
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none disabled:bg-slate-50"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                {isEngineerView ? (
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                      className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    {t.internalNote}
                  </label>
                ) : (
                  <span />
                )}

                <button
                  type="submit"
                  disabled={sending || !message.trim() || (!isAdmin && ticket.status === 'closed')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  {sending ? t.sending : t.sendFeedback}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Sidebar column: Engineer Controls + Immutable History */}
        <div className="lg:col-span-4 space-y-6">
          {isEngineerView && (
            <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">{t.engineerControls}</h2>
                {ticket.status === 'closed' && !isAdmin && (
                  <Lock className="w-4 h-4 text-slate-500" aria-hidden="true" />
                )}
              </div>

              {ticket.status === 'closed' && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  {isAdmin ? t.reopenNote : t.closedTicketLocked}
                </p>
              )}

              <form onSubmit={handleSaveUpdates} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="eng-status" className="block text-xs font-medium text-slate-700">
                    {t.updateStatus}
                  </label>
                  <select
                    id="eng-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TicketStatus)}
                    disabled={!canEditTicket}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none disabled:bg-slate-50"
                  >
                    {TICKET_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {t.status[s]}
                      </option>
                    ))}
                  </select>
                </div>

                {isAdmin && (
                  <>
                    <div className="space-y-1.5">
                      <label htmlFor="eng-priority" className="block text-xs font-medium text-slate-700">
                        {t.updatePriority}
                      </label>
                      <select
                        id="eng-priority"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as TicketPriority)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                      >
                        {TICKET_PRIORITIES.map((p) => (
                          <option key={p} value={p}>
                            {t.priority[p]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="eng-assignee" className="block text-xs font-medium text-slate-700">
                          {t.assignEngineer}
                        </label>
                        {assigneeId !== user.uid && (
                          <button
                            type="button"
                            onClick={() => setAssigneeId(user.uid)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            {t.assignToMe}
                          </button>
                        )}
                      </div>
                      <select
                        id="eng-assignee"
                        value={assigneeId}
                        onChange={(e) => setAssigneeId(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none"
                      >
                        <option value="">{t.unassigned}</option>
                        <option value={user.uid}>
                          {displayName} ({t.roleAdmin})
                        </option>
                        {engineers
                          .filter((eng) => eng.active && eng.uid !== user.uid)
                          .map((eng) => (
                            <option key={eng.uid} value={eng.uid}>
                              {eng.displayName} · {eng.specialty}
                            </option>
                          ))}
                      </select>
                    </div>
                  </>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="eng-res" className="block text-xs font-medium text-slate-700">
                    {t.resolutionNotes}
                  </label>
                  <textarea
                    id="eng-res"
                    rows={4}
                    maxLength={FIELD_LIMITS.resolutionMax}
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    disabled={!canEditTicket}
                    placeholder={t.resolutionPlaceholder}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-blue-600 focus:outline-none disabled:bg-slate-50 resize-y"
                  />
                </div>

                {saveNotice && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                    {saveNotice}
                  </p>
                )}
                {saveError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                    {saveError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving || !canEditTicket}
                  className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-300 rounded-lg transition-colors cursor-pointer"
                >
                  {saving ? t.saving : t.saveChanges}
                </button>
              </form>
            </section>
          )}

          {/* Immutable Audit History */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">{t.ticketHistory}</h2>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noHistoryYet}</p>
            ) : (
              <ol className="space-y-4">
                {history.map((entry) => (
                  <li key={entry.id} className="space-y-0.5 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">
                        {t.historyAction[entry.action]}
                      </span>
                      <span className="text-slate-400 tabular-nums shrink-0">
                        {formatRelativeTime(entry.createdAt, t)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{entry.summary}</p>
                    <p className="text-[11px] text-slate-400">
                      {entry.actorName} · {entry.actorRole === 'engineer' ? t.roleEngineer : t.roleCustomer}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
