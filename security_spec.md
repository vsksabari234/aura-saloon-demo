# Aura Salon Private Admin Portal — Security Specification

## Data Invariants

1. **Zero Public PII Exposure**: `/appointments` and `/referrals` contain customer names, phone numbers, and notes. Only verified, authorized admins (`isAdmin()`) may `get`, `list`, `update`, or `delete` these documents.
2. **Strict Verified Identity**: Email-based owner bootstrapping (`vsksabari234@gmail.com`) strictly requires `request.auth.token.email_verified == true`. Unverified emails are always denied.
3. **No Self-Assigned Privileges**: Users cannot create, edit, or delete `/admins/{uid}` documents unless they are the verified owner (`isOwnerAdmin()`).
4. **Immutable Audit Fields & Server Timestamps**: `createdAt` must equal `request.time` on creation and never change on update. `updatedAt` must always equal `request.time`.
5. **Bounded Operational Settings**: Non-PII operational config (`/settings/salon` and `/slotOverrides/{dateId}`) enforces strict array size caps (`<= 16` default/blocked slots, `<= 8` extra slots) and string length limits matching `firebase-blueprint.json`.
6. **Public Create Constraints**: Public visitors submitting appointments or referrals can ONLY create records in `pending` state with empty `adminNote` (and `discountPercent == 10` for referrals). No ghost/shadow fields are permitted (`hasOnly`).

## The "Dirty Dozen" Malicious Payloads (All Must Return `PERMISSION_DENIED`)

1. **Unauthenticated Appointment Read**: `GET /appointments/appt-1` with no auth token.
2. **Unauthenticated Appointment List Scraping**: `LIST /appointments` with no auth token.
3. **Non-Admin Signed-In Appointment Read**: `GET /appointments/appt-1` as `attacker@example.com`.
4. **Unverified Admin Email Spoof**: `LIST /appointments` with `email: "vsksabari234@gmail.com"` and `email_verified: false`.
5. **Appointment Status Forgery on Create**: `CREATE /appointments/x` with `status: "confirmed"`.
6. **Appointment Shadow Field Injection**: `CREATE /appointments/x` with extra field `isAdmin: true`.
7. **Appointment ID Poisoning**: `CREATE /appointments/bad$id;drop` with invalid document ID characters.
8. **Appointment Timestamp Spoofing**: `CREATE /appointments/x` with client-provided `createdAt: "2020-01-01T00:00:00Z"`.
9. **Referral Discount Forgery on Create**: `CREATE /referrals/r1` with `discountPercent: 95`.
10. **Non-Admin Salon Status Tampering**: `UPDATE /settings/salon` setting `isOpen: false` as non-admin.
11. **Non-Admin Slot Override Enumeration**: `LIST /slotOverrides` as anonymous or non-admin user.
12. **Self-Privilege Escalation**: `CREATE /admins/{attackerUid}` with `role: "owner"` as non-owner.
