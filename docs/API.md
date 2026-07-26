# API Reference

## Base URL

Development: `http://localhost:3000/api`

## Authentication

### Login

```
POST /api/auth/login
```

**Request:**
```json
{
  "email": "admin@attendx.dev",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "user": { "id": "...", "name": "Admin", "email": "admin@attendx.dev", "role": "ADMIN" }
}
```

**Response (401):**
```json
{ "success": false, "message": "Invalid email or password" }
```

### Logout

```
POST /api/auth/logout
```

**Response (200):**
```json
{ "success": true, "message": "Logged out" }
```

### Get Current User

```
GET /api/auth/me
```

**Response (200):**
```json
{ "success": true, "user": { "id": "...", "name": "...", "email": "...", "role": "..." } }
```

## Device Endpoints

### Record Attendance (from ESP32)

```
POST /api/device/attendance
```

**Headers:**
- `Content-Type: application/json`
- `X-API-Key: <device-api-key>`

**Request:**
```json
{
  "rfidUid": "A1B2C3D4",
  "deviceId": "ATTEND-001"
}
```

**Response (200) — Success:**
```json
{
  "success": true,
  "student": { "name": "Aarav Mehta", "rollNumber": "ECE-2023-001" },
  "message": "Attendance marked successfully",
  "code": "ATTENDANCE_MARKED"
}
```

**Response (409) — Duplicate:**
```json
{
  "success": false,
  "message": "Attendance already recorded for this session",
  "code": "ALREADY_MARKED"
}
```

**Response (404) — Unknown card:**
```json
{
  "success": false,
  "message": "RFID card is not registered",
  "code": "CARD_NOT_REGISTERED"
}
```

**Response (400) — No active session:**
```json
{
  "success": false,
  "message": "No active attendance session for this device",
  "code": "NO_ACTIVE_SESSION"
}
```

**Error codes:**
| Code | Meaning |
|---|---|
| ATTENDANCE_MARKED | Success |
| CARD_NOT_REGISTERED | UID not found in database |
| CARD_INACTIVE | Card exists but is deactivated |
| DEVICE_UNAUTHORIZED | Invalid or missing X-API-Key |
| DEVICE_INACTIVE | Device is disabled |
| NO_ACTIVE_SESSION | No active ClassSession for device |
| STUDENT_NOT_ENROLLED | Student not enrolled in subject |
| ALREADY_MARKED | Duplicate attendance |
| SERVER_ERROR | Internal error |

## Student Endpoints

```
GET    /api/students          List students (ADMIN)
POST   /api/students          Create student (ADMIN)
GET    /api/students/:id      Get student details (ADMIN)
PATCH  /api/students/:id      Update student (ADMIN)
```

## RFID Endpoints

```
POST   /api/rfid/register     Register RFID card (ADMIN)
PATCH  /api/rfid/:id/revoke   Revoke RFID card (ADMIN)
```

## Session Endpoints

```
POST   /api/sessions          Create session (FACULTY)
GET    /api/sessions          List sessions
GET    /api/sessions/:id      Get session details
POST   /api/sessions/:id/stop Stop session (FACULTY)
```

## Attendance Endpoints

```
GET    /api/attendance        List attendance
PATCH  /api/attendance/:id    Update/correct attendance (FACULTY/ADMIN)
```

## Analytics Endpoints

```
GET    /api/analytics/dashboard       Dashboard stats
GET    /api/analytics/student/:id     Student analytics
GET    /api/analytics/subject/:id     Subject analytics
```

## Report Endpoints

```
GET    /api/reports/attendance        Attendance report (CSV)
```

## Device Endpoints

```
POST   /api/device/heartbeat          Device heartbeat/health check
```

## Standard Error Responses

| Status | Meaning |
|---|---|
| 400 | Bad request |
| 401 | Unauthenticated |
| 403 | Forbidden (wrong role) |
| 404 | Not found |
| 409 | Conflict (e.g. duplicate) |
| 422 | Validation error |
| 429 | Rate limited |
| 500 | Internal server error |
