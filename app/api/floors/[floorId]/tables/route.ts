import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ floorId: string }> }
) {
  const { searchParams } = new URL(request.url);
  const terminalId = searchParams.get('terminalId');
  const { floorId } = await params;

  try {
    const floor = await prisma.floor.findUnique({
      where: { id: floorId },
      include: {
        tables: {
          orderBy: { number: 'asc' },
        },
      },
    });

    if (!floor) {
      return NextResponse.json({ error: 'Floor not found' }, { status: 404 });
    }

    if (terminalId && floor.posTerminalId !== terminalId) {
      return NextResponse.json({ error: 'Floor does not belong to terminal' }, { status: 403 });
    }

    return NextResponse.json(floor.tables);
  } catch (error) {
    console.error('Failed to fetch tables for floor', error);
    return NextResponse.json({ error: 'Failed to fetch tables' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ floorId: string }> }
) {
  const { searchParams } = new URL(request.url);
  const terminalId = searchParams.get('terminalId');
  const { floorId } = await params;

  try {
    const body = await request.json();
    const { number, seats, isActive = true } = body ?? {};

    if (!number || typeof number !== 'string') {
      return NextResponse.json({ error: 'Table number is required' }, { status: 400 });
    }

    if (typeof seats !== 'number' || Number.isNaN(seats) || seats <= 0) {
      return NextResponse.json({ error: 'Seats must be a positive number' }, { status: 400 });
    }

    const floor = await prisma.floor.findUnique({ where: { id: floorId } });
    if (!floor) {
      return NextResponse.json({ error: 'Floor not found' }, { status: 404 });
    }
    if (terminalId && floor.posTerminalId !== terminalId) {
      return NextResponse.json({ error: 'Floor does not belong to terminal' }, { status: 403 });
    }

    const table = await prisma.table.create({
      data: {
        number,
        seats,
        isActive,
        floor: { connect: { id: floorId } },
      },
    });

    return NextResponse.json(table, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json({ error: 'Floor not found' }, { status: 404 });
      }
    }

    console.error('Failed to create table', error);
    return NextResponse.json({ error: 'Failed to create table' }, { status: 500 });
  }
}
