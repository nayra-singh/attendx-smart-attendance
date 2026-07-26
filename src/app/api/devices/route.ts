import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/api-handler";
import { createDeviceSchema } from "@/schemas";
import { apiError, apiSuccess } from "@/lib/utils";
import { generateDeviceApiKey } from "@/lib/utils";

export const GET = withAuth(async () => {
  const devices = await prisma.device.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { sessions: true } } },
  });
  return apiSuccess({ devices });
}, ["ADMIN"]);

export const POST = withAuth(async (req) => {
  const body = await req.json();
  const parsed = createDeviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, errors: parsed.error.flatten() }, { status: 422 });
  }

  const existing = await prisma.device.findUnique({
    where: { deviceIdentifier: parsed.data.deviceIdentifier },
  });
  if (existing) return apiError("Device identifier already exists", 409);

  const { key, hash } = generateDeviceApiKey();
  const device = await prisma.device.create({
    data: {
      name: parsed.data.name,
      deviceIdentifier: parsed.data.deviceIdentifier,
      location: parsed.data.location || null,
      apiKeyHash: hash,
    },
  });

  return NextResponse.json({ success: true, device, apiKey: key }, { status: 201 });
}, ["ADMIN"]);
