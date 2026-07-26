import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashDeviceKey } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { deviceId } = body;
    if (!deviceId) {
      return NextResponse.json({ success: false, message: "deviceId required" }, { status: 400 });
    }

    const apiKey = request.headers.get("X-API-Key");
    if (!apiKey) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const keyHash = hashDeviceKey(apiKey);
    const device = await prisma.device.findUnique({ where: { deviceIdentifier: deviceId } });
    if (!device || device.apiKeyHash !== keyHash) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await prisma.device.update({
      where: { id: device.id },
      data: { lastSeenAt: new Date(), isActive: true },
    });

    return NextResponse.json({ success: true, message: "Heartbeat received" });
  } catch {
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
