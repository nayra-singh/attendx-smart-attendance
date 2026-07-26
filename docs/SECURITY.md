# Security

## Implemented Measures

### Authentication
- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT-based session tokens (24h expiry)
- HTTP-only, secure, same-site cookies
- Generic error messages ("Invalid email or password")
- Rate limiting on login (10 requests/minute per IP)
- Production startup crashes if `AUTH_SECRET` is unset

### Authorization
- Server-side role checking on every protected route
- `requireAuth(roles[])` utility in `src/lib/auth.ts`
- `withAuth()` wrapper preserves Next.js route context
- Proxy (middleware) guards route access by role prefix
- Role-specific dashboards: `/admin/*`, `/faculty/*`, `/student/*`

### Input Validation & Sanitization
- Zod schemas for all API inputs with type coercion
- HTML tag stripping + entity escaping on all string fields
- Email normalization (lowercase, trim)
- 422 responses for validation errors

### Security Headers
- **Content-Security-Policy**: Restricts resources to self, prevents XSS
- **Strict-Transport-Security**: 2-year HSTS with preload
- **X-Frame-Options**: `DENY` (clickjacking protection)
- **X-Content-Type-Options**: `nosniff` (MIME-sniffing prevention)
- **Referrer-Policy**: `strict-origin-when-cross-origin`
- **Permissions-Policy**: Disables camera, microphone, geolocation

### Device Authentication
- Each ESP32 device has a unique API key
- Server stores SHA-256 hash (not plaintext)
- Key sent in `X-API-Key` header
- Validation on every device API call
- Inactive devices rejected at the API level

### Database Security
- Prisma ORM prevents SQL injection (parameterised queries)
- No raw SQL in application code
- Environment variables for credentials
- `.env` excluded from Git

### Duplicate Prevention
- Database-level `UNIQUE(studentId, sessionId)` constraint
- Application-level check before insert
- Both layers prevent duplicate attendance

### Audit Logging
- All sensitive operations logged to `AuditLog` table
- Captures: userId, action, entityType, entityId, timestamp
- Includes attendance corrections, card registrations, user changes

### Error Handling
- No stack traces in production responses
- Generic error messages (e.g., "Internal server error")
- Machine-readable error codes for device API

## RFID Security Limitations

**IMPORTANT:** This system identifies students by reading the RFID card's UID (Unique Identifier). Basic UID-only RFID has known limitations:

1. **UID Cloning**: Many 13.56 MHz RFID cards (e.g., MiFare Classic) have UIDs that can be read and written to blank cards using commodity hardware.

2. **No Cryptographic Authentication**: The MFRC522 in basic UID-read mode does not perform challenge-response authentication between reader and card.

3. **Relay Attacks**: The card signal can be relayed over distance without the cardholder's physical presence.

**This project is primarily an attendance automation prototype**, not a hardened security system. UID-based RFID is suitable for:
- Deterring casual attendance fraud
- Automating the recording process
- Reducing administrative overhead

### Stronger Approaches (Future)

| Approach | Description |
|---|---|
| Secure NFC credentials | Use cards with cryptographic authentication (e.g., MiFare DESFire) |
| Challenge-response | Reader authenticates card using secure protocols |
| Student PIN | Second factor for identity verification |
| Faculty verification | Visual confirmation during scanning |
| Time-limited sessions | Attendance only valid within strict time windows |
| Device-location binding | Require specific device for specific class/location |
| Photo confirmation | Capture/verify student photo on scan |
