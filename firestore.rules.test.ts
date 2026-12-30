import { assertFails, assertSucceeds, initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';

/**
 * DeskFlow IT Helpdesk — "Dirty Dozen" Security Rules Verification Suite
 * Run against the Firebase Local Emulator Suite:
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */
let testEnv: RulesTestEnvironment;

const ADMIN_EMAIL = 'sajed.alkharraz@gmail.com';

async function setup() {
  testEnv = await initializeTestEnvironment({
    projectId: 'tabara3link-test',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });
}

export async function runDirtyDozenChecks() {
  await setup();

  const custA = testEnv.authenticatedContext('cust_a', { email: 'cust_a@example.com', email_verified: true });
  const custB = testEnv.authenticatedContext('cust_b', { email: 'cust_b@example.com', email_verified: true });
  const engA = testEnv.authenticatedContext('eng_a', { email: 'eng_a@example.com', email_verified: true });
  const engB = testEnv.authenticatedContext('eng_b', { email: 'eng_b@example.com', email_verified: true });
  const spoofAdmin = testEnv.authenticatedContext('spoof', { email: ADMIN_EMAIL, email_verified: false });

  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'engineers', 'eng_a'), { uid: 'eng_a', displayName: 'Eng A', specialty: 'Network', active: true, addedAt: new Date() });
    await setDoc(doc(db, 'engineers', 'eng_b'), { uid: 'eng_b', displayName: 'Eng B', specialty: 'Hardware', active: true, addedAt: new Date() });
    await setDoc(doc(db, 'tickets', 'tkt_1'), {
      id: 'tkt_1', ticketNumber: 'HD-1001', customerId: 'cust_a', customerName: 'Customer A',
      assignedEngineerId: 'eng_a', assignedEngineerName: 'Eng A',
      title: 'VPN unreachable', description: 'Cannot connect to office VPN.',
      category: 'network', priority: 'high', status: 'open',
      attachmentUrls: [], resolutionNotes: '', latestFeedback: '', feedbackCount: 0,
      createdAt: new Date(), updatedAt: new Date(),
    });
    await setDoc(doc(db, 'tickets', 'tkt_closed'), {
      id: 'tkt_closed', ticketNumber: 'HD-1002', customerId: 'cust_a', customerName: 'Customer A',
      assignedEngineerId: 'eng_a', assignedEngineerName: 'Eng A',
      title: 'Monitor flicker', description: 'Replaced HDMI cable.',
      category: 'hardware', priority: 'low', status: 'closed',
      attachmentUrls: [], resolutionNotes: 'Replaced cable', latestFeedback: 'Confirmed working', feedbackCount: 1,
      createdAt: new Date(), updatedAt: new Date(),
    });
    await setDoc(doc(db, 'tickets', 'tkt_1', 'feedback', 'fb_int'), {
      id: 'fb_int', ticketId: 'tkt_1', authorId: 'eng_a', authorName: 'Eng A', authorRole: 'engineer',
      message: 'Internal routing check', isInternal: true, createdAt: new Date(),
    });
    await setDoc(doc(db, 'tickets', 'tkt_1', 'history', 'h_1'), {
      id: 'h_1', ticketId: 'tkt_1', actorId: 'cust_a', actorName: 'Customer A', actorRole: 'customer',
      action: 'created', previousValue: '', newValue: 'open', summary: 'Ticket submitted', createdAt: new Date(),
    });
  });

  // 1. Role self-escalation blocked
  await assertFails(setDoc(doc(custA.firestore(), 'users', 'cust_a'), {
    uid: 'cust_a', displayName: 'Cust A', role: 'engineer', language: 'en',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  // 2. Shadow field injection blocked
  await assertFails(setDoc(doc(custA.firestore(), 'tickets', 'tkt_shadow'), {
    id: 'tkt_shadow', ticketNumber: 'HD-1009', customerId: 'cust_a', customerName: 'Cust A',
    assignedEngineerId: '', assignedEngineerName: '', title: 'Shadow', description: 'Trying extra field',
    category: 'other', priority: 'low', status: 'open', attachmentUrls: [], resolutionNotes: '',
    latestFeedback: '', feedbackCount: 0, isAdminOverride: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));

  // 3. Cross-customer ticket read blocked
  await assertFails(getDoc(doc(custB.firestore(), 'tickets', 'tkt_1')));

  // 4. Unscoped ticket list blocked for customer
  await assertFails(getDocs(collection(custA.firestore(), 'tickets')));

  // 4b. Properly scoped customer query succeeds
  await assertSucceeds(getDocs(query(collection(custA.firestore(), 'tickets'), where('customerId', '==', 'cust_a'))));

  // 5. Customer status manipulation blocked
  await assertFails(updateDoc(doc(custA.firestore(), 'tickets', 'tkt_1'), {
    status: 'resolved', updatedAt: serverTimestamp(),
  }));

  // 6. Unassigned engineer read blocked
  await assertFails(getDoc(doc(engB.firestore(), 'tickets', 'tkt_1')));

  // 7. Internal engineer note read blocked for customer
  await assertFails(getDoc(doc(custA.firestore(), 'tickets', 'tkt_1', 'feedback', 'fb_int')));

  // 8. History update & delete blocked
  await assertFails(updateDoc(doc(engA.firestore(), 'tickets', 'tkt_1', 'history', 'h_1'), { summary: 'Tampered' }));
  await assertFails(deleteDoc(doc(engA.firestore(), 'tickets', 'tkt_1', 'history', 'h_1')));

  // 9. Client-spoofed timestamp blocked
  await assertFails(setDoc(doc(custA.firestore(), 'tickets', 'tkt_time'), {
    id: 'tkt_time', ticketNumber: 'HD-1010', customerId: 'cust_a', customerName: 'Cust A',
    assignedEngineerId: '', assignedEngineerName: '', title: 'Old date', description: 'Fake timestamp',
    category: 'software', priority: 'low', status: 'open', attachmentUrls: [], resolutionNotes: '',
    latestFeedback: '', feedbackCount: 0, createdAt: new Date('2020-01-01'), updatedAt: new Date('2020-01-01'),
  }));

  // 10. Closed ticket mutation blocked for non-admin engineer
  await assertFails(updateDoc(doc(engA.firestore(), 'tickets', 'tkt_closed'), {
    status: 'in_progress', updatedAt: serverTimestamp(),
  }));

  // 11. Unverified admin email spoof blocked
  await assertFails(getDocs(collection(spoofAdmin.firestore(), 'tickets')));

  // 12. Oversized document ID & title blocked
  await assertFails(getDoc(doc(custA.firestore(), 'tickets', 'a'.repeat(200))));

  await testEnv.cleanup();
}
