
import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;
  return NextResponse.json([{ id: 101, name: "Margherita Pizza", price: 12.99 }]);
}

export async function POST(request: Request, { params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;
  return NextResponse.json({ message: "Product created" }, { status: 201 });
}
