
import { NextResponse } from 'next/server';

export async function POST(request: Request, { params }: { params: Promise<{ tableId: string }> }) {
  const { tableId } = await params;
  return NextResponse.json({ qrUrl: "https://api.qrserver.com/v1/create-qr-code/?data=example" });
}
