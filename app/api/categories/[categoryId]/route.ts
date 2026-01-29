
import { NextResponse } from 'next/server';

export async function PUT(request: Request, { params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;
  return NextResponse.json({ message: `Category ${categoryId} updated` });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;
  return NextResponse.json({ message: `Category ${categoryId} deleted` });
}
