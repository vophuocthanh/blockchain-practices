import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toValidatorResponse } from "@/lib/api-transform";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const validator = await prisma.validator.findUnique({
      where: { id },
    });

    if (!validator) {
      return NextResponse.json({ error: "Validator not found" }, { status: 404 });
    }

    return NextResponse.json(toValidatorResponse(validator));
  } catch (error) {
    console.error("GET /api/validators/[id] error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
