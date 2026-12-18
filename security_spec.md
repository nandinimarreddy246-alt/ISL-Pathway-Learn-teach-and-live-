# ISL Pathway Security Specification

## 1. Data Invariants
1. **Strict Private Ownership**: Every student profile (`/users/{userId}`) and learning activity (`/users/{userId}/activities/{activityId}`) contains PII (`email`, `fullName`) or private learning metrics and may ONLY be read or written by the authenticated user whose `request.auth.uid == userId`.
2. **No Cross-Student Enumeration**: Blanket `list` queries on `/users` are strictly forbidden (`allow list: if false;`) to prevent scraping student emails or profiles.
3. **Master Gate on Subcollections**: `/users/{userId}/activities/{activityId}` requires the parent `/users/{userId}` document to exist and belong to `request.auth.uid`.
4. **Validation Blueprints & Anti-Update-Gap**: Every `create` and `update` passes `isValidStudentProfile(incoming())` or `isValidStudentActivity(incoming())` enforcing required keys, `hasOnly` allowed keys, string lengths, enums, integer bounds, and bounded arrays (`enrolledCourseIds.size() <= 10`).
5. **Immutability & Server Timestamps**: `uid`, `email`, and `createdAt` are immutable once created; `createdAt` and `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `get /users/studentA` with `auth == null`.
2. **Cross-Student PII Read**: `get /users/studentA` authenticated as `studentB`.
3. **Collection Scrape**: `list /users` authenticated as `studentA`.
4. **UID Spoofing on Create**: `create /users/studentA` with `uid: "studentB"` while authenticated as `studentA`.
5. **Shadow Field Injection**: `create /users/studentA` including undocumented field `isAdmin: true`.
6. **Oversized Bio Poisoning**: `update /users/studentA` with `bio` > 240 chars.
7. **Invalid Learning Track Enum**: `update /users/studentA` with `learningTrack: "SuperAdmin"`.
8. **Out-of-Bounds Progress**: `update /users/studentA` with `overallProgress: 150` or `-5`.
9. **Unbounded Array Attack**: `update /users/studentA` with `enrolledCourseIds` of length 15 (> 10).
10. **Immortal Field Mutation**: `update /users/studentA` attempting to alter `uid`, `email`, or `createdAt`.
11. **Client-Forged Timestamp**: `create /users/studentA` or `update /users/studentA` supplying a past timestamp instead of `request.time`.
12. **Orphaned or Cross-User Activity Write**: `create /users/studentA/activities/act1` authenticated as `studentB`, or when `/users/studentA` does not exist.
