# Vida Sin Várices Tea Tracker — Security Specification

## 1. Data Invariants

1. **Official Protocol Recipe Catalog Isolation**: `/teas/{teaId}` stores the 30 official protocol recipes across Sections I–VI and can only be created, updated, or deleted by verified administrators (`isAdmin()`). End users can read official published items (`isOfficial == true`) but can never alter ingredients, preparation methods, sections, or cautions.
2. **User PII Isolation**: `/users/{userId}` holds private account data (`email`, `displayName`, `dailyTarget`, `favoriteTeaIds`, `protocolStartDate`). Only the account owner (`request.auth.uid == userId`) or a verified admin may `get` a profile. Listing all users is forbidden except for admins.
3. **Immutable Account Identity Fields**: On `/users/{userId}` creation, clients must bind `uid == request.auth.uid` and `email == request.auth.token.email`. On updates by the owner, `uid`, `email`, and `createdAt` are strictly immutable, and only `displayName`, `dailyTarget`, `favoriteTeaIds`, `protocolStartDate`, and `updatedAt` may change.
4. **Owned Consumption Logs & Routines**: `/users/{userId}/logs/{logId}` and `/users/{userId}/routines/{routineId}` require the parent `/users/{userId}` document to exist on create, enforce `ownerId == request.auth.uid` on create and immutably on update, and enforce `resource.data.ownerId == request.auth.uid` on `list`.
5. **Temporal & Volumetric Integrity**: Every string has an explicit `.size()` bound (`method <= 1200`, `waterQuantity <= 100`, `notes <= 500`, etc.), `section` is restricted to the 6 official PDF sections, every ID matches `^[a-zA-Z0-9_\-]+$`, arrays are strictly bounded (`favoriteTeaIds <= 40`, `daysOfWeek <= 7`, `ingredients <= 15`), and `createdAt`/`updatedAt` strictly match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Client mutates official recipe**: Authenticated non-admin writes to `/teas/tea-01` → `PERMISSION_DENIED`.
2. **Invalid section enum on recipe**: Admin writes `/teas/recipe-31` with `section: "Unknown"` → `PERMISSION_DENIED`.
3. **Shadow field on user profile**: User updates `/users/u1` adding ghost field `isPaid: true` or `role: "admin"` → `PERMISSION_DENIED`.
4. **Cross-user profile read (PII leak)**: User `u2` reads `/users/u1` → `PERMISSION_DENIED`.
5. **Spoofed admin email**: User with `email: "insolutionontime@gmail.com"` and `email_verified: false` attempts write to `/teas/tea-01` → `PERMISSION_DENIED`.
6. **Log spoofing ownerId**: User `u1` creates `/users/u1/logs/l1` with `ownerId: "u2"` → `PERMISSION_DENIED`.
7. **Orphaned log without user profile**: User `u1` creates `/users/u1/logs/l1` before `/users/u1` exists → `PERMISSION_DENIED`.
8. **Shadow field on TeaLog**: User creates `/users/u1/logs/l1` with extra key `verified: true` → `PERMISSION_DENIED`.
9. **Value poisoning on cups**: User updates `/users/u1/logs/l1` with `cups: 999` or `cups: "three"` → `PERMISSION_DENIED`.
10. **Forged client timestamp**: User creates `/users/u1/logs/l1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` → `PERMISSION_DENIED`.
11. **Oversized ID poisoning**: User writes `/users/u1/logs/<150-char-invalid-id>` → `PERMISSION_DENIED`.
12. **Unscoped cross-tenant list**: User `u2` lists `/users/u1/logs` → `PERMISSION_DENIED`.
