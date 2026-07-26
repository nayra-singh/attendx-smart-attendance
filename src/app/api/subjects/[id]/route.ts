import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { updateSubjectSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";

export const PATCH = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const body = await req.json();
  const parsed = updateSubjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const subject = await prisma.subject.findUnique({ where: { id } });
  if (!subject) return apiError("Subject not found", 404);

  const updated = await prisma.subject.update({ where: { id }, data: parsed.data });
  return apiSuccess({ subject: updated });
}, ["ADMIN"]);
