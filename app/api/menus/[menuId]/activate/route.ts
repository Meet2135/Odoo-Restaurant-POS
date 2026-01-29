
import { NextResponse } from 'next/server';

export async function PUT(request: Request, { params }: { params: Promise<{ menuId: string }> }) {
  const { menuId } = await params;
  return NextResponse.json({ message: `Menu ${menuId} activated` });
}
