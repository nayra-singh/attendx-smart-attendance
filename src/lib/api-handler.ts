import { NextResponse } from "next/server";
import { requireAuth, AuthError } from "./auth";
import { apiError } from "./utils";

type RouteContext = { params: Promise<Record<string, string>> };

type AuthenticatedHandler = (
  req: Request,
  user: { id: string; name: string; email: string; role: string },
  routeContext: RouteContext
) => Promise<NextResponse>;

export function withAuth(handler: AuthenticatedHandler, roles?: string[]) {
  return async (req: Request, routeContext: RouteContext) => {
    try {
      const { user } = await requireAuth(roles);
      return handler(req, user, routeContext);
    } catch (error) {
      if (error instanceof AuthError) {
        const status = error.code === "UNAUTHORIZED" ? 401 : 403;
        return apiError(error.message, status, error.code);
      }
      console.error("API error:", error);
      return apiError("Internal server error", 500, "SERVER_ERROR");
    }
  };
}
