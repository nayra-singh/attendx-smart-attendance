import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { apiError, apiSuccess } from "@/lib/utils";

export const PATCH = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const body = await req.json();
  const action = body.action as string;

  const card = await prisma.rFIDCard.findUnique({ where: { id } });
  if (!card) return apiError("RFID card not found", 404);

  if (action === "revoke") {
    const updated = await prisma.rFIDCard.update({
      where: { id },
      data: { isActive: false, revokedAt: new Date() },
    });
    return apiSuccess({ card: updated });
  }

  if (action === "activate") {
    const updated = await prisma.rFIDCard.update({
      where: { id },
      data: { isActive: true, issuedAt: new Date(), revokedAt: null },
    });
    return apiSuccess({ card: updated });
  }

  return apiError("Invalid action. Use 'revoke' or 'activate'", 400);
}, ["ADMIN"]);
