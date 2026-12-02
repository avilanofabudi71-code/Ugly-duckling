# Security Specification — EDUSPARC SMP Negeri 4 Jember

## Core Security Invariants
1. **Default Deny**: Any unmatched path is explicitly denied (`allow read, write: if false`).
2. **Verified Authentication**: All collection operations require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Bootstrapped School Admin**: Verified email `lamidi71@guru.smp.belajar.id` holds `isEmailAdmin()` school-wide privileges. Additional admins can be managed in `/admins/{uid}` solely by `isEmailAdmin()`.
4. **Path Variable Hardening**: Every single-document `get`, `create`, `update`, `delete` validates `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
5. **No `get()` or `exists()` in `allow list`**:
   - `/students`: `allow list` checks `isEmailAdmin() || resource.data.createdByUid == request.auth.uid || resource.data.studentEmail == request.auth.token.email`.
   - `/behavior_logs`: `allow list` checks `isEmailAdmin() || resource.data.recordedByUid == request.auth.uid || resource.data.studentEmail == request.auth.token.email`.
   - `/counseling_sessions`: `allow list` checks `isEmailAdmin() || resource.data.counselorUid == request.auth.uid || resource.data.studentEmail == request.auth.token.email`.
   - `/student_reflections`: `allow list` checks `isEmailAdmin() || resource.data.ownerUid == request.auth.uid`.
6. **Relational Integrity & Immutability**:
   - Creating a `behavior_log` or `counseling_session` requires `exists(/databases/$(database)/documents/students/$(incoming().studentId))`.
   - Owner/creator UIDs (`createdByUid`, `recordedByUid`, `counselorUid`, `ownerUid`) must match `request.auth.uid` on create and remain immutable on update.
   - `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on create and update.
7. **Action-Based Updates & Terminal State Locking**:
   - Every `allow update` validates `isValid[Entity](incoming())` and uses `incoming().diff(existing()).affectedKeys().hasOnly(...)`.
   - Counseling sessions with `existing().status == 'Selesai'` are locked against further non-admin updates.

## Dirty Dozen Rejection Test Cases
1. Unauthenticated read/list on `/students` -> DENIED.
2. Unverified email user creating a `/behavior_logs` entry -> DENIED.
3. User A spoofing `createdByUid` of User B on `/students` create -> DENIED.
4. User injecting an extra field (`isAdmin: true`) into `/students` or `/behavior_logs` -> DENIED.
5. Oversized `description` (> 400 chars) or `name` (> 80 chars) -> DENIED.
6. Invalid document ID containing `/` or > 128 chars -> DENIED.
7. Creating a `/behavior_logs` entry referencing a nonexistent `studentId` -> DENIED.
8. Updating a `/counseling_sessions` record after `status` reached `'Selesai'` by non-admin -> DENIED.
9. Altering `createdAt` or `recordedByUid` during `/behavior_logs` update -> DENIED.
10. Non-owner student listing or reading another student's `/student_reflections` -> DENIED.
11. Sending out-of-range `pointsDelta` (e.g., `9999`) or `attendanceRate` (`150`) -> DENIED.
12. Non-admin deleting a `/students` or `/behavior_logs` record created by another user -> DENIED.
