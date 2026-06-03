import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toValidatorResponse } from "@/lib/api-transform";

export async function GET() {
  try {
    const validators = await prisma.validator.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(validators.map(toValidatorResponse));
  } catch (error) {
    console.error("GET /api/validators error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
