# Database Design

## Technology

- **PostgreSQL** via Docker (local dev)
- **Prisma 7** ORM with `@prisma/adapter-pg` driver adapter

## Schema Overview

```
User (1) ── (0..1) Student
User (1) ── (0..1) Faculty
User (1) ── (0..*) AuditLog

Department (1) ── (0..*) Student
Department (1) ── (0..*) Faculty
Department (1) ── (0..*) Subject

Student (1) ── (0..*) RFIDCard
Student (1) ── (0..*) Enrollment
Student (1) ── (0..*) Attendance

Subject (1) ── (0..*) Enrollment
Subject (1) ── (0..*) ClassSession

Faculty (1) ── (0..*) ClassSession

Device (1) ── (0..*) ClassSession

ClassSession (1) ── (0..*) Attendance
```

## Models

### User
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| name | String | NOT NULL |
| email | String | UNIQUE, NOT NULL |
| passwordHash | String | NOT NULL |
| role | Role enum | DEFAULT 'STUDENT' |
| isActive | Boolean | DEFAULT true |
| createdAt | DateTime | AUTO |
| updatedAt | DateTime | AUTO |

Indexes: `email`, `role`

### Student
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| userId | String | UNIQUE, FK → User |
| rollNumber | String | UNIQUE, NOT NULL |
| departmentId | String | FK → Department |
| semester | Int | NOT NULL |
| year | Int | NOT NULL |

Indexes: `rollNumber`, `departmentId`, `semester`

### Faculty
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| userId | String | UNIQUE, FK → User |
| employeeId | String | UNIQUE, NOT NULL |
| departmentId | String | FK → Department |

Indexes: `employeeId`, `departmentId`

### Department
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| name | String | UNIQUE |
| code | String | UNIQUE |

### Subject
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| name | String | NOT NULL |
| code | String | NOT NULL |
| departmentId | String | FK → Department |
| semester | Int | NOT NULL |

Unique: `(code, departmentId)`

### RFIDCard
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| uid | String | UNIQUE, NOT NULL |
| studentId | String? | FK → Student (nullable) |
| isActive | Boolean | DEFAULT true |
| issuedAt | DateTime? | |
| revokedAt | DateTime? | |

Indexes: `uid`, `studentId`, `isActive`

### Device
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| name | String | NOT NULL |
| deviceIdentifier | String | UNIQUE, NOT NULL |
| location | String? | |
| apiKeyHash | String | NOT NULL (SHA-256) |
| isActive | Boolean | DEFAULT true |
| lastSeenAt | DateTime? | |

### ClassSession
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| subjectId | String | FK → Subject |
| facultyId | String | FK → Faculty |
| deviceId | String | FK → Device |
| startTime | DateTime | DEFAULT now() |
| endTime | DateTime? | |
| status | SessionStatus enum | DEFAULT ACTIVE |

Indexes: `subjectId`, `facultyId`, `deviceId`, `status`, `startTime`

### Enrollment
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| studentId | String | FK → Student |
| subjectId | String | FK → Subject |
| academicYear | String | NOT NULL |
| semester | Int | NOT NULL |

Unique: `(studentId, subjectId, academicYear)`

### Attendance
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| studentId | String | FK → Student |
| sessionId | String | FK → ClassSession |
| status | AttendanceStatus enum | DEFAULT PRESENT |
| markedAt | DateTime | DEFAULT now() |
| source | AttendanceSource enum | DEFAULT RFID |
| deviceId | String? | |
| reason | String? | |
| correctedById | String? | |
| correctedAt | DateTime? | |

**Unique: `(studentId, sessionId)`** ← prevents duplicate attendance at database level

Indexes: `studentId`, `sessionId`, `markedAt`

### AuditLog
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| userId | String | FK → User |
| action | String | NOT NULL |
| entityType | String | NOT NULL |
| entityId | String? | |
| metadata | Json? | Flexible payload |

### SystemSetting
| Column | Type | Constraints |
|---|---|---|
| id | String (cuid) | PK |
| key | String | UNIQUE |
| value | String | NOT NULL |

## Key Design Decisions

1. **Composite unique constraint on `Attendance(studentId, sessionId)`** — This is the critical constraint that prevents duplicate attendance at the database level, regardless of application logic.

2. **User table as base identity** — Both Student and Faculty have a 1:1 relationship to User, sharing the authentication system while keeping role-specific data separate.

3. **Nullable RFIDCard.studentId** — Allows cards to exist in the system without being assigned, enabling a registration workflow where the card is scanned first and assigned later.

4. **Device.apiKeyHash** — Stores SHA-256 hash of the API key, not the plaintext key. The ESP32 holds the plaintext key, the server only stores the hash.

5. **AuditLog with Json metadata** — Flexible schema for logging different entity types with relevant contextual data.
