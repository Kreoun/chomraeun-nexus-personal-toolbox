# Security Specification — CS & Tech Vault Cloud Sync

## Data Invariants
1. Every document under `/users/{userId}/...` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. Private profile PII (`/users/{userId}/private/{docId}`) is readable and writable exclusively by its owner.
3. No base64 image payloads are written to Firestore; only lightweight theme preferences, bookmarks, Markdown notes, and compact profile metadata are synced.
4. All document IDs match `^[a-zA-Z0-9_\-]+$` (max 128 chars).
5. All timestamps (`createdAt`, `updatedAt`) are enforced against `request.time`, and `ownerId` + `createdAt` are immutable after creation.
6. Every `allow list` rule explicitly enforces `resource.data.ownerId == request.auth.uid`.

## Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Cross-user read**: User B attempts `get` on `/users/{userA}/bookmarks/bm1`.
2. **Cross-user list**: User B attempts `list` on `/users/{userA}/notes`.
3. **Unverified email write**: User with `email_verified: false` attempts `create` on `/users/{uid}/bookmarks/bm1`.
4. **Owner spoofing**: User A creates bookmark with `ownerId: userB`.
5. **Shadow / ghost field**: User A creates bookmark with extra field `isAdmin: true`.
6. **URL scheme injection**: User A creates bookmark with `url: "javascript:alert(1)"`.
7. **ID poisoning**: User A creates bookmark with ID containing spaces or > 128 chars.
8. **Rating out of bounds**: User A updates bookmark with `rating: 99`.
9. **Oversized content (DoW)**: User A writes a 1MB string into `notes` or `content`.
10. **Immutable ownerId hijack**: User A updates `ownerId` on an existing note.
11. **Forged client timestamp**: User A creates a note with `createdAt: "2020-01-01"`.
12. **PII leak**: User B attempts `get` on `/users/{userA}/private/profile`.
