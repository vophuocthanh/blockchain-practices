import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toBlockResponse } from "@/lib/api-transform";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "10");
    const skip = (page - 1) * limit;

    const [blocks, total] = await Promise.all([
      prisma.block.findMany({
        skip,
        take: limit,
        orderBy: { index: "desc" },
        include: {
          transactions: true,
          validator: true,
        },
      }),
      prisma.block.count(),
    ]);

    return NextResponse.json({
      data: blocks.map(toBlockResponse),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/blocks error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
