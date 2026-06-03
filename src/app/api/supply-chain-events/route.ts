import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toSupplyChainEventResponse } from "@/lib/api-transform";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "20");
    const productId = searchParams.get("productId");
    const action = searchParams.get("action");
    const verified = searchParams.get("verified");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (productId) where.productId = productId;
    if (action) where.action = action;
    if (verified !== null && verified !== "") where.verified = verified === "true";

    const [events, total] = await Promise.all([
      prisma.supplyChainEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ productId: "asc" }, { step: "asc" }],
      }),
      prisma.supplyChainEvent.count({ where }),
    ]);

    return NextResponse.json({
      data: events.map(toSupplyChainEventResponse),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/supply-chain-events error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
