import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tableId: string }> }
) {
  const { tableId } = await params;

  try {
    const table = await prisma.table.findUnique({
      where: { id: tableId },
      include: {
        floor: true,
      },
    });

    if (!table) {
      return NextResponse.json({ error: 'Table not found' }, { status: 404 });
    }

    return NextResponse.json(table);
  } catch (error) {
    console.error('Failed to fetch table', error);
    return NextResponse.json({ error: 'Failed to fetch table' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ tableId: string }> }
) {
  const { tableId } = await params;

  try {
    await prisma.table.delete({ where: { id: tableId } });
    return NextResponse.json({ message: 'Table deleted' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json({ error: 'Table not found' }, { status: 404 });
      }

      if (error.code === 'P2003') {
        return NextResponse.json(
          { error: 'Cannot delete table while linked orders exist' },
          { status: 409 }
        );
      }
    }

    console.error('Failed to delete table', error);
    return NextResponse.json({ error: 'Failed to delete table' }, { status: 500 });
  }
}
