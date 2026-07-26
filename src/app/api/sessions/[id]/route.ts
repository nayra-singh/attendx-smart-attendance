import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { apiError, apiSuccess } from "@/lib/utils";

export const GET = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const session = await prisma.classSession.findUnique({
    where: { id },
    include: {
      subject: { select: { id: true, name: true, code: true, semester: true } },
      faculty: { include: { user: { select: { name: true } } } },
      device: { select: { id: true, name: true, deviceIdentifier: true, location: true } },
      _count: { select: { attendances: true } },
    },
  });
  if (!session) return apiError("Session not found", 404);
  return apiSuccess({ session });
}, ["ADMIN", "FACULTY"]);

export const POST = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const { action } = await req.json();

  const session = await prisma.classSession.findUnique({ where: { id } });
  if (!session) return apiError("Session not found", 404);

  if (action === "stop") {
    const updated = await prisma.classSession.update({
      where: { id },
      data: { status: "COMPLETED", endTime: new Date() },
      include: {
        subject: { select: { name: true } },
        _count: { select: { attendances: true } },
      },
    });
    return apiSuccess({ session: updated });
  }

  return apiError("Invalid action", 400);
}, ["FACULTY"]);
