# Security Specification - Spotify LATAM Replica

## Data Invariants
1. A user can only read and write their own profile and playlists.
2. The `songs` collection is read-only for all users and only writable by admins (verified by presence in `/admins/` collection).
3. Timestamps `createdAt` and `updatedAt` must be validated against `request.time`.
4. User IDs must match the authenticated user's UID.

## The Dirty Dozen (Vulnerability Payloads)

| # | Attack | Payload | Target Path | Expected Result |
|---|--------|---------|-------------|-----------------|
| 1 | Identity Spoofing | `{ "email": "admin@spotify.com", "userId": "another_uid" }` | `/users/my_uid` | DENIED |
| 2 | Shadow Field Injection | `{ "email": "user@test.com", "isAdmin": true }` | `/users/my_uid` | DENIED |
| 3 | State Shortcutting | `{ "name": "My Favs", "songIds": ["abc"], "userId": "admin_uid" }` | `/users/my_uid/playlists/pl1` | DENIED |
| 4 | Resource Poisoning | `{ "title": "A".repeat(2000), "artist": "Bad Actor" }` | `/songs/s1` | DENIED |
| 5 | Unauthorized Song Write | `{ "title": "Fake Hit", "artist": "Hacker" }` | `/songs/s1` | DENIED |
| 6 | PII Leak (Cross-User Read) | `GET` | `/users/another_uid` | DENIED |
| 7 | Orphaned Reference | `{ "userId": "my_uid", "name": "ghost", "songIds": ["non_existent"] }` | `/users/my_uid/playlists/pl1` | DENIED |
| 8 | Timestamp Spoofing | `{ "createdAt": "2020-01-01T00:00:00Z" }` | `/users/my_uid/playlists/pl1` | DENIED |
| 9 | Immutable Field Update | `{ "userId": "new_uid" }` | `/users/my_uid` | DENIED |
| 10 | Massive Array Attack | `{ "songIds": ["s"] * 1000 }` | `/users/my_uid/playlists/pl1` | DENIED |
| 11 | ID Poisoning | `GET` | `/users/../admins/my_uid` | DENIED |
| 12 | Unverified Email Access | `GET (auth.email_verified == false)` | `/users/my_uid/playlists` | DENIED |

## Test Runner
A test file `firestore.rules.test.ts` will verify these cases.
