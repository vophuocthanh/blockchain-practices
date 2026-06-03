import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toStatsResponse } from "@/lib/api-transform";

export async function GET() {
  try {
    const stats = await prisma.blockchainStats.findFirst({
      orderBy: { updatedAt: "desc" },
    });

    if (!stats) {
      return NextResponse.json({
        totalBlocks: 0,
        totalTransactions: 0,
        activeProducts: 0,
        verifiedCertifications: 0,
        averageBlockTime: 0,
        networkHashRate: "0 H/s",
        pendingTransactions: 0,
        validatorsCount: 0,
      });
    }

    return NextResponse.json(toStatsResponse(stats));
  } catch (error) {
    console.error("GET /api/blockchain-stats error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
