import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const terminalId = searchParams.get('terminalId');

  if (!terminalId) {
    return NextResponse.json({ error: 'terminalId is required' }, { status: 400 });
  }

  try {
    const floors = await prisma.floor.findMany({
      where: { posTerminalId: terminalId },
      orderBy: { name: 'asc' },
      include: {
        tables: {
          orderBy: { number: 'asc' },
        },
      },
    });

    return NextResponse.json(floors);
  } catch (error) {
    console.error('Failed to fetch floors', error);
    return NextResponse.json({ error: 'Failed to fetch floors' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, posTerminalId } = body ?? {};

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Floor name is required' }, { status: 400 });
    }

    if (!posTerminalId || typeof posTerminalId !== 'string') {
      return NextResponse.json({ error: 'posTerminalId is required' }, { status: 400 });
    }

    const floor = await prisma.floor.create({
      data: {
        name,
        posTerminal: { connect: { id: posTerminalId } },
      },
      include: {
        tables: true,
      },
    });

    return NextResponse.json(floor, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2003') {
        return NextResponse.json(
          { error: 'posTerminalId does not reference a valid terminal' },
          { status: 400 }
        );
      }
    }

    console.error('Failed to create floor', error);
    return NextResponse.json({ error: 'Failed to create floor' }, { status: 500 });
  }
}
