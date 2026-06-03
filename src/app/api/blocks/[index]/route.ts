import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toBlockResponse } from "@/lib/api-transform";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ index: string }> }
) {
  try {
    const { index } = await params;
    const blockIndex = parseInt(index);

    if (isNaN(blockIndex)) {
      return NextResponse.json({ error: "Invalid block index" }, { status: 400 });
    }

    const block = await prisma.block.findUnique({
      where: { index: blockIndex },
      include: {
        transactions: true,
        validator: true,
      },
    });

    if (!block) {
      return NextResponse.json({ error: "Block not found" }, { status: 404 });
    }

    return NextResponse.json(toBlockResponse(block));
  } catch (error) {
    console.error("GET /api/blocks/[index] error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
