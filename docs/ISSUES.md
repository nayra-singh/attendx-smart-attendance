# Issues & Resolutions

## Issue: Prisma 7 Requires Driver Adapter

### Symptoms
```
TypeError: Class extends value undefined is not a constructor or null
Error: Expected 1 arguments, but got 0
```

### Cause
Prisma 7 removed the traditional `new PrismaClient()` without arguments. It now requires either a **driver adapter** (e.g., `@prisma/adapter-pg`) or a Prisma Accelerate URL.

### Diagnosis
Checked Prisma 7 migration docs. The constructor signature changed in v7.

### Solution
Installed `@prisma/adapter-pg` and `pg` packages, then:
```ts
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });
```

### Prevention
Always check breaking changes when upgrading major Prisma versions.

---

## Issue: Next.js 16 `middleware.ts` Deprecated

### Symptoms
Middleware file not being recognised / build warning.

### Cause
Next.js 16 renamed `middleware.ts` → `proxy.ts` and `middleware()` → `proxy()`.

### Diagnosis
Read Next.js 16 release docs in `node_modules/next/dist/docs/`.

### Solution
Renamed `middleware.ts` to `proxy.ts`, renamed export function to `proxy`.

### Prevention
Check the bundled docs before writing code — AGENTS.md now requires this.

---

## Issue: Generated Prisma Client Import Path

### Symptoms
```
Module not found: Can't resolve '@/generated/prisma'
```

### Cause
Prisma 7 generates the client to individual `.ts` files (client.ts, enums.ts, etc.) without an index.ts re-export.

### Diagnosis
Looked at the generated output directory — no `index.ts` file.

### Solution
Import from `@/generated/prisma/client` instead of `@/generated/prisma`.

### Prevention
Verify the generated client structure after `prisma generate`.

---

## Issue: Seed File Type-Checked During Next.js Build

### Symptoms
Next.js build failed with type errors in `prisma/seed.ts`.

### Cause
`tsconfig.json` included `**/*.ts`, causing Next.js to type-check the seed script as part of the app build.

### Solution
Excluded `prisma/` and `firmware/` from tsconfig:
```json
"exclude": ["node_modules", "prisma", "firmware"]
```

### Prevention
Keep standalone scripts outside the main app's tsconfig scope.

---

## Issue: `next lint` Command Not Found

### Symptoms
```
Unknown command: lint
```

### Cause
Next.js 16 removed the `next lint` command.

### Solution
Use the ESLint CLI directly: `eslint .`

### Prevention
Check Next.js 16 deprecation notes.
