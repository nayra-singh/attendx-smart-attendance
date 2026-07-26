interface RateLimitConfig {
  interval: number;
  maxRequests: number;
}

const stores = new Map<string, Map<string, { count: number; resetAt: number }>>();

function getStore(name: string) {
  if (!stores.has(name)) {
    stores.set(name, new Map());
  }
  return stores.get(name)!;
}

export function rateLimit(
  identifier: string,
  config: RateLimitConfig,
  storeName = "default"
): { allowed: boolean; remaining: number; resetAt: number } {
  const store = getStore(storeName);
  const now = Date.now();
  const entry = store.get(identifier);

  if (!entry || now >= entry.resetAt) {
    store.set(identifier, { count: 1, resetAt: now + config.interval });
    return { allowed: true, remaining: config.maxRequests - 1, resetAt: now + config.interval };
  }

  entry.count++;

  if (entry.count > config.maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  return { allowed: true, remaining: config.maxRequests - entry.count, resetAt: entry.resetAt };
}

export function rateLimitKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return ip;
}
