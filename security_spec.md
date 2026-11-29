# Security Specification — The Ugly Duckling 3D (Admin & Student Results)

## Core Security Invariants
1. **Default Deny**: Unmatched paths are explicitly denied (`allow read, write: if false`).
2. **Verified Authentication**: All collection access requires `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Bootstrapped Teacher Admin**: Verified email `lamidi71@guru.smp.belajar.id` is granted admin access (`isEmailAdmin()`). Additional admins may exist in `/admins/{uid}`, managed solely by an existing admin.
4. **Student Data Isolation**:
   - Students can ONLY read (`get` / `list`) documents in `/student_results` where `resource.data.uid == request.auth.uid`.
   - Students CANNOT list or read another student's PII (`name`, `className`, `absenNumber`, `studentEmail`) or scores.
   - Admins (`isEmailAdmin()`) can list, get, and delete any `/student_results/{submissionId}` record.
5. **Strict Ownership & Immutability**:
   - `uid` must equal `request.auth.uid` on `create`, and cannot be altered on `update`.
   - `studentEmail` must equal `request.auth.token.email` on `create`, and cannot be altered on `update`.
   - `createdAt` must equal `request.time` on `create`, and cannot be altered on `update`.
   - `updatedAt` must equal `request.time` on both `create` and `update`.
6. **Strict Schema & Bounds Validation**:
   - Exact field whitelist (`hasOnly`) and required fields (`hasAll`) on `/student_results` and `/admins`.
   - String lengths bounded (`name <= 60`, `className <= 20`, `absenNumber <= 12`, `completedAt <= 40`).
   - Numeric ranges bounded (`score: int 0..10000`, `mastery: int 0..100`, `correctCount: int 0..5`, `totalQuestions == 5`).
   - Arrays bounded (`completedChapters: list <= 5`, `answers: list <= 5`).
7. **No `get()`/`exists()` inside `allow list`**:
   - `allow list` on `/student_results` checks `isEmailAdmin() || resource.data.uid == request.auth.uid` using only auth token claims and resource fields.

## Dirty Dozen Rejection Test Cases
1. Unauthenticated read/list on `/student_results` -> DENIED.
2. Unauthenticated write on `/student_results` -> DENIED.
3. Unverified email user writing to `/student_results` -> DENIED.
4. Student A reading/listing Student B's submission -> DENIED.
5. Student spoofing `uid` of another user on create -> DENIED.
6. Student spoofing `studentEmail` different from token email -> DENIED.
7. Student injecting extra unknown fields (`isAdmin: true`) -> DENIED.
8. Student sending out-of-range score (`score: 999999` or `score: -10`) or wrong type -> DENIED.
9. Student sending oversized `name` (> 60 chars) or `answers` (> 5 items) -> DENIED.
10. Student modifying `uid`, `studentEmail`, or `createdAt` on update -> DENIED.
11. Non-admin student deleting a submission -> DENIED.
12. Non-admin student creating/modifying `/admins/{uid}` -> DENIED.
