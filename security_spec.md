# Security Specification — Hritik Gautam 3D Portfolio

## 1. Data Invariants
1. **Contact Inbox (`contactMessages/{messageId}`)**: Contains PII (`email`, `name`, `message`). Anyone may create a new submission ONLY if `status == 'new'`, all 6 required keys match exactly, field bounds hold, and `createdAt == request.time`. Only verified admin (`sujeetgau12@gmail.com` with `email_verified == true`, or a document in `admins/{uid}`) may `get`, `list`, `update` (`status` only), or `delete`.
2. **Guestbook (`guestbookEntries/{entryId}`)**: Never stores email or PII. Public `get`/`list` require `isPublic == true`. Only verified Google users (`email_verified == true`) may create entries with `authorUid == request.auth.uid`, `isPublic == true`, and `createdAt == request.time`. Entries are immutable (`update: false`). Only author or verified admin may delete.
3. **Project Reactions (`projectReactions/{projectId}` & `votes/{uid}`)**: Every vote write updates `votes/{uid}` and the parent `projectReactions/{projectId}` summary atomically in one transaction. Rules enforce `getAfter`/`existsAfter` so no user can inflate counts without matching their own vote delta (`+1` / `-1` / `0`).

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated read/list on `contactMessages` -> **DENIED** (PII isolation).
2. Non-admin authenticated user reading `contactMessages` -> **DENIED** (PII isolation).
3. Contact message with extra ghost field `isVerified: true` -> **DENIED** (`hasOnly`).
4. Contact message created with `status: 'read'` -> **DENIED** (`status == 'new'`).
5. Contact message with client-forged `createdAt` -> **DENIED** (`request.time`).
6. Admin spoof account with matching email and `email_verified: false` -> **DENIED** (`email_verified == true`).
7. Guestbook entry spoofing `authorUid` of another user -> **DENIED** (`authorUid == request.auth.uid`).
8. Guestbook entry with 2KB message string -> **DENIED** (`size() <= 400`).
9. Guestbook entry updating existing message or adding `email` -> **DENIED** (`update: if false`, `hasOnly`).
10. Reaction counter incremented by `+100` without matching `votes/{uid}` change -> **DENIED** (`isValidReactionDelta` + `getAfter`).
11. Reaction vote doc written for another user's `uid` -> **DENIED** (`request.auth.uid == uid`).
12. Document ID exceeding 128 chars or containing invalid symbols -> **DENIED** (`isValidId`).
