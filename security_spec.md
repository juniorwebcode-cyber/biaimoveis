# Security Specification — Bia Luft Imóveis (Firestore Rules TDD)

## 1. Data Invariants
1. Properties in `rascunho` status are never readable by unauthenticated visitors or non-admin users.
2. Only verified administrators (`isAdmin()`) may create, update, or delete `properties`, `developments`, `settings`, and `admins` documents.
3. Public visitors may submit `leads` (`create` only), strictly constrained to `status == 'novo'`, validated fields, bounded sizes, and server `request.time` timestamps.
4. `leads` contain PII (`name`, `phone`, `email`, `message`); `get`, `list`, `update`, and `delete` on `/leads/{leadId}` are strictly restricted to `isAdmin()`.
5. Every document ID path variable must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
6. All `createdAt` fields are immutable on update (`incoming().createdAt == existing().createdAt`) and `updatedAt` must equal `request.time`.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. Public visitor attempting `get` on a `properties/{id}` document with `status: 'rascunho'`.
2. Public visitor attempting `list` on `/properties` without filtering out `rascunho` status.
3. Unauthenticated or non-admin user attempting `create` on `/properties/{id}` with valid shape.
4. Non-admin user attempting `update` on `/settings/site` to change `whatsappNumber`.
5. Public visitor attempting `get` or `list` on `/leads` to scrape customer phone/email PII.
6. Public visitor attempting `create` on `/leads/{id}` with `status: 'concluido'` (state shortcutting).
7. Public visitor attempting `create` on `/leads/{id}` with a ghost shadow field (`isAdmin: true`).
8. Public visitor attempting `create` on `/leads/{id}` with forged client `createdAt` timestamp (`!= request.time`).
9. Attacker attempting `create` on `/leads/../../../etc/passwd` or a 1.5KB ID string (ID poisoning).
10. Attacker attempting `create` on `/leads/{id}` with a 50KB `message` string (Denial of Wallet payload).
11. Unverified-email user claiming the admin email (`email_verified: false`) attempting write on `/properties/{id}`.
12. Non-admin user attempting self-promotion by writing `/admins/{uid}` with `role: 'admin'`.
