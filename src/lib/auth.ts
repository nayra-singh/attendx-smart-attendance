import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const SALT_ROUNDS = 12;
const SESSION_COOKIE = "attendx_session";
const AUTH_SECRET = process.env.AUTH_SECRET || "insecure-dev-secret-change-in-production";
if (!process.env.AUTH_SECRET && process.env.VERCEL === "1") {
  throw new Error("AUTH_SECRET environment variable is required in production");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createSessionToken(payload: {
  userId: string;
  role: string;
}): string {
  return jwt.sign(payload, AUTH_SECRET, { expiresIn: "24h" });
}

export function verifySessionToken(
  token: string
): { userId: string; role: string } | null {
  try {
    return jwt.verify(token, AUTH_SECRET) as { userId: string; role: string };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<{
  user: { id: string; name: string; email: string; role: string } | null;
} | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return { user: null };

    const payload = verifySessionToken(token);
    if (!payload) return { user: null };

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user || !user.role) return { user: null };
    return { user };
  } catch {
    return { user: null };
  }
}

export async function requireAuth(roles?: string[]): Promise<{
  user: { id: string; name: string; email: string; role: string };
}> {
  const session = await getSession();
  if (!session?.user) {
    throw new AuthError("Unauthorized", "UNAUTHORIZED");
  }
  if (roles && !roles.includes(session.user.role)) {
    throw new AuthError("Forbidden", "FORBIDDEN");
  }
  return { user: session.user };
}

export class AuthError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
    this.name = "AuthError";
  }
}

export async function createSession(userId: string, role: string) {
  const token = createSessionToken({ userId, role });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24,
    path: "/",
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
