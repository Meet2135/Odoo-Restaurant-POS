
import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ branchId: string }> }) {
  const { branchId } = await params;
  return NextResponse.json([{ id: 1, name: "Ground Floor" }]);
}
export async function POST(request: Request, { params }: { params: Promise<{ branchId: string }> }) {
  const { branchId } = await params;
  return NextResponse.json({ message: "Floor created" }, { status: 201 });
}
