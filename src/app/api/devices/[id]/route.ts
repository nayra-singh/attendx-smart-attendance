import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { updateDeviceSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";
import { generateDeviceApiKey } from "@/lib/utils";

export const GET = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const device = await prisma.device.findUnique({
    where: { id },
    include: { _count: { select: { sessions: true } } },
  });
  if (!device) return apiError("Device not found", 404);
  return apiSuccess({ device });
}, ["ADMIN"]);

export const PATCH = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  const body = await req.json();
  const parsed = updateDeviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const device = await prisma.device.findUnique({ where: { id } });
  if (!device) return apiError("Device not found", 404);

  if (body.rotateKey) {
    const { key, hash } = generateDeviceApiKey();
    await prisma.device.update({ where: { id }, data: { apiKeyHash: hash } });
    return apiSuccess({ message: "API key rotated", apiKey: key });
  }

  const updated = await prisma.device.update({
    where: { id },
    data: { name: parsed.data.name, location: parsed.data.location, isActive: parsed.data.isActive },
  });
  return apiSuccess({ device: updated });
}, ["ADMIN"]);

export const DELETE = withAuth(async (req, user, routeContext) => {
  const { id } = await routeContext.params;
  await prisma.device.update({ where: { id }, data: { isActive: false } });
  return apiSuccess({ message: "Device deactivated" });
}, ["ADMIN"]);
