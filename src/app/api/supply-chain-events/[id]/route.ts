import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toSupplyChainEventResponse } from "@/lib/api-transform";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const event = await prisma.supplyChainEvent.findUnique({
      where: { id },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Supply chain event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(toSupplyChainEventResponse(event));
  } catch (error) {
    console.error("GET /api/supply-chain-events/[id] error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
