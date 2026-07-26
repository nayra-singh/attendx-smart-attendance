# Interview Guide

## What problem does AttendX solve?

Manual attendance tracking is slow, error-prone, and consumes class time. AttendX automates the process using RFID cards and ESP32 hardware, giving faculty real-time visibility and students instant feedback.

## System Architecture

A layered architecture:
- **Hardware layer**: RFID card → MFRC522 → ESP32
- **Communication**: Wi-Fi → HTTPS → REST API
- **Application**: Next.js route handlers with Prisma ORM
- **Database**: PostgreSQL
- **Presentation**: Web dashboard with React/Tailwind

## Why ESP32?

- Built-in Wi-Fi (no external module needed)
- Low cost (~$5-8)
- Arduino-compatible ecosystem
- Sufficient GPIO for RFID reader, LEDs, buzzer, OLED
- Large community and library support
- Dual-core processor can handle Wi-Fi + RFID simultaneously

## Why MFRC522?

- Most common 13.56 MHz RFID reader module
- SPI interface (fast, reliable)
- Extensive library support
- Very low cost (~$3-4)
- Reads passive cards (no battery in card)
- Read range ~3-5 cm suitable for tap-to-mark

## What is RFID?

Radio-Frequency Identification: wireless communication using radio waves to identify tags. Passive tags (like ours) have no battery — they're powered by the reader's electromagnetic field.

## What is SPI?

Serial Peripheral Interface — a synchronous serial communication protocol:
- **SCK**: Serial Clock (master generates)
- **MOSI**: Master Out Slave In
- **MISO**: Master In Slave Out
- **SS**: Slave Select (chip select)

Full-duplex, faster than I2C, uses 4 wires.

## SPI vs I2C vs UART

| Feature | SPI | I2C | UART |
|---|---|---|---|
| Wires | 4 | 2 | 2 |
| Speed | High | Medium | Low-Medium |
| Duplex | Full | Half | Full |
| Devices | Point-to-point | Multi-drop | Point-to-point |
| Addressing | Hardware (SS) | Software (address) | None |

## How does ESP32 communicate with the server?

1. Connects to Wi-Fi station mode
2. Makes HTTP POST request with JSON body
3. Includes device API key in `X-API-Key` header
4. Uses `WiFiClientSecure` for HTTPS
5. Parses JSON response using ArduinoJson

## What is REST?

Representational State Transfer — architectural style for APIs:
- Resources identified by URLs
- Standard HTTP methods (GET, POST, PATCH, DELETE)
- Stateless (each request has all needed info)
- JSON payloads

## Why PostgreSQL?

- Mature, reliable relational database
- Excellent SQL support
- Great Prisma/ORM integration
- Strong ACID compliance (important for attendance data)
- Free and open source

## What is Prisma?

TypeScript ORM that provides:
- Type-safe database queries
- Auto-generated query client
- Migration management
- Schema-first development
- Prevent SQL injection (parameterised queries)

## Primary vs Foreign Key

- **Primary Key**: Unique identifier for each row in a table (e.g., `User.id`)
- **Foreign Key**: References a primary key in another table, creating a relationship (e.g., `Student.userId → User.id`)

## Why database indexes?

Indexes speed up queries by creating sorted data structures (B-trees) for specific columns. Our schema indexes `email`, `rollNumber`, `sessionId`, `studentId`, etc. — columns used in WHERE, JOIN, and ORDER BY clauses.

## Authentication vs Authorization

- **Authentication**: "Who are you?" — verifying identity (login with email + password)
- **Authorization**: "What can you do?" — checking role/permissions after authentication

Both enforced server-side in AttendX.

## How is duplicate attendance prevented?

At the **database level**: `@@unique([studentId, sessionId])` composite constraint prevents inserting a second record for the same student and session. The database rejects it, regardless of application bugs.

At the **application level**: We check before inserting. But the database constraint is the definitive safeguard.

## How does device authentication work?

1. Each ESP32 is registered in the Device table with a unique `deviceIdentifier` and an API key
2. The server stores `SHA-256(apiKey)`
3. The ESP32 sends its API key in the `X-API-Key` header
4. The server hashes the received key and compares with stored hash
5. Also validates the device is active

## How are network failures handled?

- ESP32 sets HTTP timeout (10 seconds)
- On failure: red LED, long beep, displays "Network Error"
- Does NOT falsely show success
- Continues scanning after successful/failed attempts
- Auto-reconnects to Wi-Fi if disconnected
- No offline queue in V1 (documented limitation)

## RFID Security Limitations

Basic UID-only RFID can be cloned with ~$10-20 hardware. The system is an **automation prototype**, not a security solution. Stronger approaches are documented in `docs/SECURITY.md`.

## How could the system scale?

- Replace polling with WebSockets/SSE for live updates
- Add Redis caching for session data
- Horizontal scaling behind a load balancer
- Separate read/write database replicas
- CDN for static assets
- Batch API processing for large imports

## Why Next.js 16?

- Latest stable Next.js with Turbopack for faster builds
- Proxy (edge middleware) replaces `middleware.ts` from Next.js 12-15
- Route handlers are the idiomatic API layer (no separate Express server)
- Built-in TypeScript and Tailwind CSS support
- Static + dynamic rendering in the same app
- Server components reduce client-side JavaScript

## Why not Express.js?

- Express would mean maintaining a separate server, duplicating auth logic
- Next.js route handlers + proxy give the same REST API capability
- Unified deployment (one process instead of two)
- Better developer experience with HMR, Turbopack, etc.

## Why Tailwind CSS 4?

- CSS-first configuration (no `tailwind.config.js`)
- Improved performance with native CSS cascade layers
- Better `@apply` and `@theme` directives
- Smaller bundle with automatic unused style removal

## Why Zod v4 over Zod v3?

- Faster validation engine
- Improved TypeScript type inference
- Better error messages
- Same familiar API (`z.object`, `z.string`, `.safeParse`)
- Import from `"zod"` not `"zod/v4"`

## Why Prisma 7 + Driver Adapter?

- Prisma 7 requires a driver adapter (`@prisma/adapter-pg` + `pg`)
- Provides direct database connection pooling
- Better integration with PostgreSQL-specific features
- No more `prisma migrate` CLI dependency for runtime
- Generated client at `@/generated/prisma/client`

## What security measures did you add?

- **Rate limiting**: Login endpoint throttled (10 req/min per IP) in the proxy
- **Security headers**: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy via `next.config.ts`
- **Input sanitization**: HTML tag stripping + entity escaping on all string fields via Zod transforms
- **Email normalization**: All emails lowercased and trimmed
- **Auth secret hardening**: Production build warns if `AUTH_SECRET` is unset
- **Rate limit library**: Custom in-memory edge-compatible `rateLimit()`

## What would you improve?

- Add offline queue mode with conflict resolution
- Implement WebSockets for true real-time updates
- Add photo verification on scan
- Support NFC secure element cards
- Add push notifications for low attendance
- Build a mobile app for faculty
- Implement OAuth2/SSO for enterprise use
- Replace in-memory rate limiting with distributed Redis/Upstash
- Add end-to-end tests with Playwright or Cypress
- Set up Vercel Analytics and monitoring
