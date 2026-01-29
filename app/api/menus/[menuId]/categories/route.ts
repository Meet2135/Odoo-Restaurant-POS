
import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ menuId: string }> }) {
  const { menuId } = await params;
  return NextResponse.json([{ id: 1, name: "Starters", sortOrder: 0 }]);
}

export async function POST(request: Request, { params }: { params: Promise<{ menuId: string }> }) {
  const { menuId } = await params;
  const body = await request.json();
  return NextResponse.json({ message: `Category ${body.name} added to menu ${menuId}` }, { status: 201 });
}
