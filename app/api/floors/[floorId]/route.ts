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

    return NextResponse.json(floor);
  } catch (error) {
    console.error('Failed to fetch floor', error);
    return NextResponse.json({ error: 'Failed to fetch floor' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ floorId: string }> }
) {
  const { searchParams } = new URL(request.url);
  const terminalId = searchParams.get('terminalId');
  const { floorId } = await params;

  try {
    if (terminalId) {
      const floor = await prisma.floor.findUnique({ where: { id: floorId } });
      if (!floor) {
        return NextResponse.json({ error: 'Floor not found' }, { status: 404 });
      }
      if (floor.posTerminalId !== terminalId) {
        return NextResponse.json({ error: 'Floor does not belong to terminal' }, { status: 403 });
      }
    }

    await prisma.floor.delete({ where: { id: floorId } });
    return NextResponse.json({ message: 'Floor deleted' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json({ error: 'Floor not found' }, { status: 404 });
      }

      if (error.code === 'P2003') {
        return NextResponse.json(
          { error: 'Cannot delete floor while linked tables or orders exist' },
          { status: 409 }
        );
      }
    }

    console.error('Failed to delete floor', error);
    return NextResponse.json({ error: 'Failed to delete floor' }, { status: 500 });
  }
}
