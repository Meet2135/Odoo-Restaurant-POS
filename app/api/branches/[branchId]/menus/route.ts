
import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: Promise<{ branchId: string }> }) {
  const { branchId } = await params;
  return NextResponse.json({ message: `Fetching menus for branch ${branchId}` });
}

export async function POST(request: Request, { params }: { params: Promise<{ branchId: string }> }) {
  const { branchId } = await params;
  const body = await request.json();
  return NextResponse.json({ message: `Created menu '${body.name}' for branch ${branchId}` }, { status: 201 });
}
