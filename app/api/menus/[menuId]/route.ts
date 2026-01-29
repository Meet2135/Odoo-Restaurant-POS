
import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ menuId: string }> }) {
  const { menuId } = await params;
  return NextResponse.json({ id: menuId, name: "Summer Menu 2026", categories: [] });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ menuId: string }> }) {
  const { menuId } = await params;
  return NextResponse.json({ message: `Menu ${menuId} deleted` });
}
