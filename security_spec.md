# DeskFlow IT Helpdesk Security Specification

## 1. Data Invariants
1. **Self-Role Escalation Prevention**: A user registering at `/users/{userId}` can never assign themselves `role: "engineer"` unless their UID exists and is `active == true` in `/engineers/{userId}` or they are the verified bootstrapped admin.
2. **Customer Ticket Isolation**: A customer may only `get` or `list` tickets where `resource.data.customerId == request.auth.uid`.
3. **Engineer Ticket Scoping**: An IT engineer (active in `/engineers/{uid}`) may only view tickets assigned to them (`resource.data.assignedEngineerId == request.auth.uid`), while the verified lead admin may view and assign all tickets.
4. **Master Gate on Subcollections**: Access to `/tickets/{ticketId}/feedback/{feedbackId}` and `/tickets/{ticketId}/history/{historyId}` requires fetching the parent ticket and proving ownership, engineer assignment, or admin role. Internal notes (`isInternal == true`) cannot be read by customers.
5. **Immutable Audit History**: `/tickets/{ticketId}/history/{historyId}` documents cannot be updated or deleted by any client.
6. **Terminal State Locking**: Once a ticket reaches `status == "closed"`, non-admin updates are rejected.
7. **PII Isolation**: User email, phone, and department live strictly inside `/users/{userId}/private/info` and are readable only by the owner or verified admin.
8. **Temporal Integrity & Path Hardening**: All `createdAt` / `updatedAt` timestamps must match `request.time`, and every single-document ID must match `^[a-zA-Z0-9_\-]+$` with `size() <= 128`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Role Self-Escalation on Signup**: Customer creates `/users/cust_1` with `{ role: "engineer" }`. -> `PERMISSION_DENIED`
2. **Shadow Field Injection**: Customer creates ticket with extra field `{ isAdminOverride: true }`. -> `PERMISSION_DENIED`
3. **Cross-Customer Ticket Read**: Customer A requests `get` on Customer B's ticket. -> `PERMISSION_DENIED`
4. **Unscoped Ticket List Query**: Customer A calls `collection('tickets')` without `where('customerId', '==', uid)`. -> `PERMISSION_DENIED`
5. **Customer Status Manipulation**: Customer updates own ticket's `status` from `"open"` to `"resolved"`. -> `PERMISSION_DENIED`
6. **Unassigned Engineer Read**: Engineer B tries to read a ticket assigned to Engineer A. -> `PERMISSION_DENIED`
7. **Internal Note Leak**: Customer queries `/tickets/{id}/feedback` containing `isInternal: true`. -> `PERMISSION_DENIED`
8. **History Tampering**: Engineer updates or deletes an entry in `/tickets/{id}/history/{histId}`. -> `PERMISSION_DENIED`
9. **Client-Spoofed Timestamp**: Client creates a ticket with `createdAt` set to a past date instead of `serverTimestamp()`. -> `PERMISSION_DENIED`
10. **Closed Ticket Mutation**: Assigned engineer attempts to modify a ticket after `status == "closed"`. -> `PERMISSION_DENIED`
11. **Unverified Admin Email Spoof**: Caller with email matching admin but `email_verified: false` tries to list all tickets. -> `PERMISSION_DENIED`
12. **ID & Value Poisoning**: Caller submits a 1,500-character document ID or a 5,000-character ticket title. -> `PERMISSION_DENIED`

## 3. Verification Runner
See `/firestore.rules.test.ts` for the automated emulator test suite validating all 12 adversarial payloads.
