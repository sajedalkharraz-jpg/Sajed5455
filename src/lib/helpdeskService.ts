import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  limit,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { User } from 'firebase/auth';
import {
  AppLanguage,
  EngineerRecord,
  FIELD_LIMITS,
  HistoryAction,
  NotificationType,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  UserProfile,
  UserRole,
} from '../types/helpdesk';
import { db, handleFirestoreError, LEAD_ADMIN_EMAIL, OperationType, storage } from './firebase';

function makeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now()}_${randomPart}`;
}

function makeTicketNumber(): string {
  const num = 1000 + Math.floor(Math.random() * 8999);
  return `HD-${num}`;
}

function clamp(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function isLeadAdminUser(user: User | null): boolean {
  if (!user) return false;
  return user.emailVerified && user.email?.toLowerCase() === LEAD_ADMIN_EMAIL.toLowerCase();
}

export async function ensureUserProfile(
  user: User,
  language: AppLanguage
): Promise<{ profile: UserProfile; isAdmin: boolean; isEngineer: boolean }> {
  const userRef = doc(db, 'users', user.uid);
  const privateRef = doc(db, 'users', user.uid, 'private', 'info');
  const isAdmin = isLeadAdminUser(user);

  let isEngineerActive = isAdmin;
  if (!isAdmin && user.emailVerified) {
    try {
      const engSnap = await getDoc(doc(db, 'engineers', user.uid));
      if (engSnap.exists() && engSnap.data().active === true) {
        isEngineerActive = true;
      }
    } catch {
      // Non-engineers simply stay false
      isEngineerActive = false;
    }
  }

  let profileSnap;
  try {
    profileSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
  }

  const cleanName = clamp(
    user.displayName || user.email?.split('@')[0] || 'Support User',
    FIELD_LIMITS.displayNameMax
  );
  const targetRole: UserRole = isEngineerActive ? 'engineer' : 'customer';

  if (!profileSnap.exists()) {
    const newProfile: UserProfile = {
      uid: user.uid,
      displayName: cleanName,
      role: targetRole,
      language,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const batch = writeBatch(db);
    batch.set(userRef, newProfile);
    if (user.email) {
      batch.set(privateRef, {
        uid: user.uid,
        email: clamp(user.email, 200),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
    return { profile: { ...newProfile, role: targetRole }, isAdmin, isEngineer: isEngineerActive };
  }

  const existing = profileSnap.data() as UserProfile;
  return {
    profile: {
      uid: existing.uid,
      displayName: existing.displayName,
      role: isEngineerActive ? 'engineer' : 'customer',
      language: existing.language === 'ar' ? 'ar' : 'en',
    },
    isAdmin,
    isEngineer: isEngineerActive,
  };
}

export async function updateUserLanguage(uid: string, language: AppLanguage): Promise<void> {
  const userRef = doc(db, 'users', uid);
  try {
    await updateDoc(userRef, {
      language,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function uploadTicketImages(
  ticketId: string,
  files: File[]
): Promise<{ urls: string[]; storageFallbackUsed: boolean }> {
  const validFiles = files
    .filter((file) => /^image\/(jpeg|png|webp|gif)$/.test(file.type) && file.size < 5 * 1024 * 1024)
    .slice(0, FIELD_LIMITS.maxAttachments);

  if (validFiles.length === 0) {
    return { urls: [], storageFallbackUsed: false };
  }

  const urls: string[] = [];
  let storageFallbackUsed = false;

  for (const file of validFiles) {
    const safeExt = file.type.split('/')[1] || 'jpg';
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
    const storageRef = ref(storage, `tickets/${ticketId}/${fileName}`);
    try {
      await uploadBytes(storageRef, file, { contentType: file.type });
      const downloadUrl = await getDownloadURL(storageRef);
      if (downloadUrl.startsWith('https://') && downloadUrl.length <= 1024) {
        urls.push(downloadUrl);
      }
    } catch {
      storageFallbackUsed = true;
      break;
    }
  }

  return { urls, storageFallbackUsed };
}

export interface CreateTicketInput {
  user: User;
  displayName: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  files: File[];
}

export async function createSupportTicket(
  input: CreateTicketInput
): Promise<{ ticketId: string; ticketNumber: string; storageFallbackUsed: boolean }> {
  const ticketId = makeId('tkt');
  const ticketNumber = makeTicketNumber();
  const title = clamp(input.title, FIELD_LIMITS.titleMax);
  const description = clamp(input.description, FIELD_LIMITS.descriptionMax);
  const customerName = clamp(input.displayName || 'Customer', FIELD_LIMITS.displayNameMax);

  const { urls, storageFallbackUsed } = await uploadTicketImages(ticketId, input.files);

  const ticketRef = doc(db, 'tickets', ticketId);
  const historyId = makeId('hst');
  const historyRef = doc(db, 'tickets', ticketId, 'history', historyId);

  const batch = writeBatch(db);
  batch.set(ticketRef, {
    id: ticketId,
    ticketNumber,
    customerId: input.user.uid,
    customerName,
    assignedEngineerId: '',
    assignedEngineerName: '',
    title,
    description,
    category: input.category,
    priority: input.priority,
    status: 'open',
    attachmentUrls: urls,
    resolutionNotes: '',
    latestFeedback: '',
    feedbackCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(historyRef, {
    id: historyId,
    ticketId,
    actorId: input.user.uid,
    actorName: customerName,
    actorRole: 'customer',
    action: 'created' satisfies HistoryAction,
    previousValue: '',
    newValue: 'open',
    summary: clamp(`Submitted "${title}" (${input.priority} priority)`, FIELD_LIMITS.summaryMax),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `tickets/${ticketId}`);
  }

  return { ticketId, ticketNumber, storageFallbackUsed };
}

export interface SaveEngineerUpdateInput {
  ticket: SupportTicket;
  actor: User;
  actorName: string;
  isAdmin: boolean;
  status: TicketStatus;
  priority: TicketPriority;
  assignedEngineerId: string;
  assignedEngineerName: string;
  resolutionNotes: string;
}

export async function saveEngineerTicketUpdate(input: SaveEngineerUpdateInput): Promise<void> {
  const { ticket } = input;
  const ticketRef = doc(db, 'tickets', ticket.id);
  const cleanResolution = clamp(input.resolutionNotes, FIELD_LIMITS.resolutionMax);
  const actorName = clamp(input.actorName || 'IT Engineer', FIELD_LIMITS.displayNameMax);

  const batch = writeBatch(db);
  const updatePayload: Record<string, unknown> = {
    status: input.status,
    resolutionNotes: cleanResolution,
    updatedAt: serverTimestamp(),
  };

  if (input.isAdmin) {
    updatePayload.priority = input.priority;
    updatePayload.assignedEngineerId = input.assignedEngineerId;
    updatePayload.assignedEngineerName = clamp(input.assignedEngineerName, FIELD_LIMITS.displayNameMax);
  }

  batch.update(ticketRef, updatePayload);

  const statusChanged = input.status !== ticket.status;
  const resolutionChanged = cleanResolution !== ticket.resolutionNotes;
  const assigneeChanged = input.isAdmin && input.assignedEngineerId !== ticket.assignedEngineerId;

  if (statusChanged) {
    const historyId = makeId('hst');
    const action: HistoryAction = ticket.status === 'closed' ? 'reopened' : 'status_changed';
    batch.set(doc(db, 'tickets', ticket.id, 'history', historyId), {
      id: historyId,
      ticketId: ticket.id,
      actorId: input.actor.uid,
      actorName,
      actorRole: 'engineer',
      action,
      previousValue: ticket.status,
      newValue: input.status,
      summary: clamp(
        `Status changed from ${ticket.status.replace('_', ' ')} to ${input.status.replace('_', ' ')}`,
        FIELD_LIMITS.summaryMax
      ),
      createdAt: serverTimestamp(),
    });

    const notifId = makeId('ntf');
    const notifType: NotificationType = input.status === 'resolved' ? 'resolved' : 'status_change';
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: ticket.customerId,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      title: clamp(
        input.status === 'resolved'
          ? `${ticket.ticketNumber} resolved`
          : `${ticket.ticketNumber} status updated`,
        FIELD_LIMITS.notificationTitleMax
      ),
      body: clamp(
        `Your ticket "${ticket.title}" is now ${input.status.replace('_', ' ')}.`,
        FIELD_LIMITS.notificationBodyMax
      ),
      type: notifType,
      read: false,
      createdAt: serverTimestamp(),
    });
  }

  if (resolutionChanged) {
    const historyId = makeId('hst');
    batch.set(doc(db, 'tickets', ticket.id, 'history', historyId), {
      id: historyId,
      ticketId: ticket.id,
      actorId: input.actor.uid,
      actorName,
      actorRole: 'engineer',
      action: 'resolution_updated' satisfies HistoryAction,
      previousValue: ticket.resolutionNotes ? 'Updated notes' : 'None',
      newValue: cleanResolution ? 'Resolution saved' : 'Cleared',
      summary: clamp(
        cleanResolution ? `Resolution notes updated: ${cleanResolution.slice(0, 120)}` : 'Resolution notes cleared',
        FIELD_LIMITS.summaryMax
      ),
      createdAt: serverTimestamp(),
    });
  }

  if (assigneeChanged) {
    const historyId = makeId('hst');
    batch.set(doc(db, 'tickets', ticket.id, 'history', historyId), {
      id: historyId,
      ticketId: ticket.id,
      actorId: input.actor.uid,
      actorName,
      actorRole: 'engineer',
      action: 'assigned' satisfies HistoryAction,
      previousValue: ticket.assignedEngineerName || 'Unassigned',
      newValue: input.assignedEngineerName || 'Unassigned',
      summary: clamp(
        `Ticket assigned to ${input.assignedEngineerName || 'Unassigned'}`,
        FIELD_LIMITS.summaryMax
      ),
      createdAt: serverTimestamp(),
    });

    if (input.assignedEngineerId && input.assignedEngineerId !== '') {
      const notifId = makeId('ntf');
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        userId: ticket.customerId,
        ticketId: ticket.id,
        ticketNumber: ticket.ticketNumber,
        title: clamp(`${ticket.ticketNumber} assigned`, FIELD_LIMITS.notificationTitleMax),
        body: clamp(
          `${input.assignedEngineerName} is now handling "${ticket.title}".`,
          FIELD_LIMITS.notificationBodyMax
        ),
        type: 'assigned' satisfies NotificationType,
        read: false,
        createdAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `tickets/${ticket.id}`);
  }
}

export interface PostFeedbackInput {
  ticket: SupportTicket;
  author: User;
  authorName: string;
  authorRole: UserRole;
  message: string;
  isInternal: boolean;
}

export async function postTicketFeedback(input: PostFeedbackInput): Promise<void> {
  const { ticket } = input;
  const cleanMsg = clamp(input.message, FIELD_LIMITS.feedbackMax);
  const authorName = clamp(input.authorName || 'User', FIELD_LIMITS.displayNameMax);
  const feedbackId = makeId('fb');
  const historyId = makeId('hst');

  const batch = writeBatch(db);
  batch.set(doc(db, 'tickets', ticket.id, 'feedback', feedbackId), {
    id: feedbackId,
    ticketId: ticket.id,
    authorId: input.author.uid,
    authorName,
    authorRole: input.authorRole,
    message: cleanMsg,
    isInternal: input.authorRole === 'engineer' ? input.isInternal : false,
    createdAt: serverTimestamp(),
  });

  const ticketUpdate: Record<string, unknown> = {
    feedbackCount: (ticket.feedbackCount || 0) + 1,
    updatedAt: serverTimestamp(),
  };
  if (input.authorRole === 'engineer' && !input.isInternal) {
    ticketUpdate.latestFeedback = clamp(cleanMsg, FIELD_LIMITS.latestFeedbackMax);
  }
  batch.update(doc(db, 'tickets', ticket.id), ticketUpdate);

  batch.set(doc(db, 'tickets', ticket.id, 'history', historyId), {
    id: historyId,
    ticketId: ticket.id,
    actorId: input.author.uid,
    actorName: authorName,
    actorRole: input.authorRole,
    action: 'feedback_added' satisfies HistoryAction,
    previousValue: '',
    newValue: input.isInternal ? 'Internal note' : 'Public reply',
    summary: clamp(
      `${authorName} added ${input.isInternal ? 'an internal note' : 'a message'}`,
      FIELD_LIMITS.summaryMax
    ),
    createdAt: serverTimestamp(),
  });

  if (input.authorRole === 'engineer' && !input.isInternal) {
    const notifId = makeId('ntf');
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: ticket.customerId,
      ticketId: ticket.id,
      ticketNumber: ticket.ticketNumber,
      title: clamp(`New feedback on ${ticket.ticketNumber}`, FIELD_LIMITS.notificationTitleMax),
      body: clamp(`${authorName}: ${cleanMsg}`, FIELD_LIMITS.notificationBodyMax),
      type: 'feedback_added' satisfies NotificationType,
      read: false,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `tickets/${ticket.id}/feedback/${feedbackId}`);
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function markAllNotificationsRead(uid: string): Promise<void> {
  const path = 'notifications';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      where('read', '==', false),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.update(d.ref, { read: true }));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveEngineerRecord(
  record: Omit<EngineerRecord, 'addedAt'>,
  isExisting: boolean
): Promise<void> {
  const refDoc = doc(db, 'engineers', record.uid);
  try {
    if (isExisting) {
      await updateDoc(refDoc, {
        displayName: clamp(record.displayName, FIELD_LIMITS.displayNameMax),
        specialty: clamp(record.specialty, 100),
        active: record.active,
      });
    } else {
      await setDoc(refDoc, {
        uid: record.uid.trim(),
        displayName: clamp(record.displayName, FIELD_LIMITS.displayNameMax),
        specialty: clamp(record.specialty, 100),
        active: record.active,
        addedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `engineers/${record.uid}`);
  }
}

export async function seedSampleTickets(user: User, displayName: string): Promise<void> {
  const cleanName = clamp(displayName || 'Lead Engineer', FIELD_LIMITS.displayNameMax);
  const samples: Array<{
    number: string;
    title: string;
    description: string;
    category: TicketCategory;
    priority: TicketPriority;
    status: TicketStatus;
    feedback: string;
    resolution: string;
  }> = [
    {
      number: 'HD-2041',
      title: 'Conference room printer offline on Floor 3',
      description: 'Wireless office printer shows offline status for all laptops on the Floor 3 subnet after the router reboot.',
      category: 'hardware',
      priority: 'high',
      status: 'in_progress',
      feedback: 'Assigned static DHCP lease and testing print queue routing from Floor 3 VLAN.',
      resolution: '',
    },
    {
      number: 'HD-2042',
      title: 'VPN certificate renewal required for remote access',
      description: 'Receiving TLS handshake expiry error when signing in to the corporate WireGuard gateway from Android and laptop.',
      category: 'network',
      priority: 'urgent',
      status: 'open',
      feedback: '',
      resolution: '',
    },
    {
      number: 'HD-2043',
      title: 'Shared mailbox permissions for Operations inbox',
      description: 'Please grant read and send-as permissions for operations@company.local to the newly onboarded coordinator account.',
      category: 'email',
      priority: 'medium',
      status: 'pending',
      feedback: 'Awaiting department manager approval email before updating the Exchange group.',
      resolution: '',
    },
    {
      number: 'HD-2044',
      title: 'ERP desktop client crashes on Arabic PDF export',
      description: 'Exporting monthly invoices with RTL Arabic headers closes the reporting module unexpectedly on Windows 11.',
      category: 'software',
      priority: 'medium',
      status: 'resolved',
      feedback: 'Updated font fallback pack to v4.2 and verified Arabic PDF rendering on test invoice.',
      resolution: 'Installed updated HarfBuzz/ICU runtime DLLs and confirmed clean RTL PDF export.',
    },
  ];

  const batch = writeBatch(db);
  for (const sample of samples) {
    const ticketId = makeId('tkt');
    const ticketRef = doc(db, 'tickets', ticketId);
    const createdByAdmin = sample.status === 'open';
    batch.set(ticketRef, {
      id: ticketId,
      ticketNumber: sample.number,
      customerId: user.uid,
      customerName: cleanName,
      assignedEngineerId: createdByAdmin ? '' : user.uid,
      assignedEngineerName: createdByAdmin ? '' : cleanName,
      title: sample.title,
      description: sample.description,
      category: sample.category,
      priority: sample.priority,
      status: 'open',
      attachmentUrls: [],
      resolutionNotes: '',
      latestFeedback: '',
      feedbackCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const histId = makeId('hst');
    batch.set(doc(db, 'tickets', ticketId, 'history', histId), {
      id: histId,
      ticketId,
      actorId: user.uid,
      actorName: cleanName,
      actorRole: 'customer',
      action: 'created' satisfies HistoryAction,
      previousValue: '',
      newValue: 'open',
      summary: `Submitted "${sample.title}"`,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'tickets');
    return;
  }

  // Note: Firestore rules enforce creating tickets with status='open' first.
  // Update statuses & feedback in a follow-up batch for realistic demo states.
  const q = query(collection(db, 'tickets'), where('customerId', '==', user.uid), limit(10));
  const snap = await getDocs(q);
  const byNumber = new Map(snap.docs.map((d) => [d.data().ticketNumber as string, d]));

  for (const sample of samples) {
    if (sample.status === 'open') continue;
    const docSnap = byNumber.get(sample.number);
    if (!docSnap) continue;
    const updateBatch = writeBatch(db);
    updateBatch.update(docSnap.ref, {
      status: sample.status,
      assignedEngineerId: user.uid,
      assignedEngineerName: cleanName,
      latestFeedback: sample.feedback,
      resolutionNotes: sample.resolution,
      feedbackCount: sample.feedback ? 1 : 0,
      updatedAt: serverTimestamp(),
    });

    if (sample.feedback) {
      const fbId = makeId('fb');
      updateBatch.set(doc(db, 'tickets', docSnap.id, 'feedback', fbId), {
        id: fbId,
        ticketId: docSnap.id,
        authorId: user.uid,
        authorName: cleanName,
        authorRole: 'engineer',
        message: sample.feedback,
        isInternal: false,
        createdAt: serverTimestamp(),
      });
    }

    const histId = makeId('hst');
    updateBatch.set(doc(db, 'tickets', docSnap.id, 'history', histId), {
      id: histId,
      ticketId: docSnap.id,
      actorId: user.uid,
      actorName: cleanName,
      actorRole: 'engineer',
      action: 'status_changed' satisfies HistoryAction,
      previousValue: 'open',
      newValue: sample.status,
      summary: `Status updated to ${sample.status.replace('_', ' ')}`,
      createdAt: serverTimestamp(),
    });

    const notifId = makeId('ntf');
    updateBatch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: user.uid,
      ticketId: docSnap.id,
      ticketNumber: sample.number,
      title: sample.status === 'resolved' ? `${sample.number} resolved` : `${sample.number} updated`,
      body: sample.feedback || `Ticket status changed to ${sample.status.replace('_', ' ')}.`,
      type: sample.status === 'resolved' ? 'resolved' : 'status_change',
      read: false,
      createdAt: serverTimestamp(),
    });

    await updateBatch.commit();
  }
}
