# Security Specification — Trinity High School–Nyakisi

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is denied read and write access.
2. **RBAC Verification**: Only verified Google accounts (`request.auth.token.email_verified == true`) matching either the bootstrapped administrator email or an active `/staff_roles/{uid}` document with role `admin` or `editor` may manage public content or read private submissions.
3. **Zero Self-Assigned Privilege**: No user can create or modify their own document in `/staff_roles/{uid}`. Only an existing admin can manage role assignments.
4. **PII Split-Collection Isolation**: Private contact fields (`email`, `phone`) submitted via `/admission_enquiries`, `/contact_messages`, and `/alumni_registrations` are readable strictly by `isAdmin()` or `isEditor()`. Public alumni profiles live separately in `/alumni_public` with zero email or phone fields.
5. **Public Submission Hardening**: Public `create` on `/admission_enquiries`, `/contact_messages`, and `/alumni_registrations` strictly enforces `hasAll` / `hasOnly` keys, exact initial workflow statuses (`'New'`, `'Unread'`, `'Pending'`), `approvedForPublic == false`, server timestamps (`request.time`), and strict string length bounds.
6. **Public Query Enforcement**: Every public `allow list` rule evaluates `resource.data.published == true` (or `isPublished == true` / `isActive == true`) unless `isEditor()` is true.
7. **Immutable Fields**: `createdAt` and `authorUid` cannot change after creation.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Self-Admin Escalation**: Non-admin POST `/staff_roles/attacker` with `{ role: "admin" }` -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User with `email == "alltousefree@gmail.com"` and `email_verified == false` -> `PERMISSION_DENIED`.
3. **Public PII Scrape (Admissions)**: Unauthenticated LIST `/admission_enquiries` -> `PERMISSION_DENIED`.
4. **Public PII Scrape (Contact)**: Signed-in non-staff GET `/contact_messages/msg1` -> `PERMISSION_DENIED`.
5. **Public PII Scrape (Alumni)**: Unauthenticated LIST `/alumni_registrations` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Public CREATE `/admission_enquiries/e1` with extra `{ isApproved: true }` -> `PERMISSION_DENIED`.
7. **Status State Skipping**: Public CREATE `/alumni_registrations/a1` with `{ status: "Approved", approvedForPublic: true }` -> `PERMISSION_DENIED`.
8. **Fake Timestamp Injection**: Public CREATE `/contact_messages/m1` with client-chosen `createdAt` -> `PERMISSION_DENIED`.
9. **Resource Poisoning (Oversized ID)**: CREATE `/contact_messages/<150-char-id>` -> `PERMISSION_DENIED`.
10. **Value Poisoning (Oversized Content)**: Public CREATE `/contact_messages/m2` with `message` > 2000 chars -> `PERMISSION_DENIED`.
11. **Draft News Leak**: Unauthenticated LIST `/news_articles` without `where('published', '==', true)` -> `PERMISSION_DENIED`.
12. **Immutable Field Overwrite**: Editor UPDATE `/news_articles/n1` altering `createdAt` or `authorUid` -> `PERMISSION_DENIED`.
