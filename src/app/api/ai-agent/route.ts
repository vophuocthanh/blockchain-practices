import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processAIQuery } from "@/lib/ai-agent";
import { toProductResponse, toTransactionResponse, toStatsResponse } from "@/lib/api-transform";

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Thiếu tham số 'query'." },
        { status: 400 }
      );
    }

    // Fetch real data for AI context
    const [products, transactions, stats] = await Promise.all([
      prisma.product.findMany({
        include: { supplyChain: { orderBy: { step: "asc" } } },
      }),
      prisma.transaction.findMany({
        orderBy: { timestamp: "desc" },
        take: 50,
      }),
      prisma.blockchainStats.findFirst({
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    const context = {
      products: products.map(toProductResponse),
      transactions: transactions.map(toTransactionResponse),
      stats: stats ? toStatsResponse(stats) : undefined,
    };

    const result = await processAIQuery(query, context);

    return NextResponse.json(result);
  } catch (error) {
    console.error("AI Agent API error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
