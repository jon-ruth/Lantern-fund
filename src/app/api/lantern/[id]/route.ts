import { NextRequest, NextResponse } from "next/server";
import { generateLanternSVG } from "@/lib/lanternGenerator";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const tokenId = parseInt(id, 10);

  if (isNaN(tokenId) || tokenId < 1) {
    return NextResponse.json(
      { error: "Invalid token ID" },
      { status: 400 }
    );
  }

  const svg = generateLanternSVG(tokenId);

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
