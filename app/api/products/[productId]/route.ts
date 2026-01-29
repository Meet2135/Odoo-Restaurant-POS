
import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return NextResponse.json({ id: productId, name: "Burger", price: 10.00 });
}
export async function PUT(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return NextResponse.json({ message: "Product updated" });
}
export async function DELETE(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return NextResponse.json({ message: "Product deleted" });
}
