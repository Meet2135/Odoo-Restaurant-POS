
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

type PaymentType = 'CASH' | 'DIGITAL' | 'UPI_QR';

async function getMethods(terminalId: string) {
  // Ensure terminal exists before proceeding
  const terminal = await prisma.posTerminal.findUnique({ where: { id: terminalId } });
  if (!terminal) {
    throw new Error(`Terminal ${terminalId} not found`);
  }

  let methods = await prisma.paymentMethod.findMany({
    where: { terminals: { some: { id: terminalId } } },
    orderBy: { type: 'asc' }
  });

  // Deduplicate by payment type within this terminal's methods
  const uniqueTypes = new Set<string>();
  const duplicates: string[] = [];
  const keptMethods: any[] = [];

  for (const m of methods) {
    if (uniqueTypes.has(m.type)) {
      duplicates.push(m.id);
    } else {
      uniqueTypes.add(m.type);
      keptMethods.push(m);
    }
  }

  if (duplicates.length > 0) {
    try {
      console.log(`Attempting to clean up ${duplicates.length} duplicate payment methods for terminal ${terminalId}...`);
      await prisma.paymentMethod.deleteMany({
        where: { id: { in: duplicates } }
      });
      methods = keptMethods;
    } catch (cleanupError) {
      console.warn('Failed to clean up duplicates (likely constraints):', cleanupError);
      methods = keptMethods;
    }
  }

  if (methods.length === 0) {
    // Seed defaults specifically for this terminal when none are configured
    const defaults = [
      { name: 'Cash', type: 'CASH' as PaymentType, isEnabled: true },
      { name: 'Digital (Bank/Card)', type: 'DIGITAL' as PaymentType, isEnabled: false },
      { name: 'UPI QR', type: 'UPI_QR' as PaymentType, isEnabled: false, upiId: '' },
    ];

    methods = await Promise.all(
      defaults.map((data) =>
        prisma.paymentMethod.create({
          data: {
            ...data,
            terminals: { connect: { id: terminalId } }
          }
        })
      )
    );
  }

  return methods;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const terminalId = searchParams.get('terminalId');

    if (!terminalId) {
      return NextResponse.json({ error: 'terminalId is required' }, { status: 400 });
    }

    const methods = await getMethods(terminalId);
    return NextResponse.json(methods);
  } catch (error) {
    console.error('API Error:', error);
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    const status = message.includes('not found') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const updates = body.methods;
    const terminalId = body.terminalId as string | undefined;

    if (!terminalId) {
      return NextResponse.json({ error: 'terminalId is required' }, { status: 400 });
    }

    if (!updates || !Array.isArray(updates)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const terminal = await prisma.posTerminal.findUnique({ where: { id: terminalId } });
    if (!terminal) {
      return NextResponse.json({ error: 'Terminal not found' }, { status: 404 });
    }

    const allowedIds = new Set(
      (
        await prisma.paymentMethod.findMany({
          where: { terminals: { some: { id: terminalId } } },
          select: { id: true }
        })
      ).map((m) => m.id)
    );

    const invalidMethod = updates.find((m: any) => !allowedIds.has(m.id));
    if (invalidMethod) {
      return NextResponse.json({ error: 'Invalid payment method for this terminal' }, { status: 400 });
    }

    const hasEnabled = updates.some((m: any) => m.isEnabled);
    if (!hasEnabled) {
      return NextResponse.json({ error: 'At least one payment method must be enabled.' }, { status: 400 });
    }

    await prisma.$transaction(
      updates.map((method: any) =>
        prisma.paymentMethod.update({
          where: { id: method.id },
          data: {
            isEnabled: method.isEnabled,
            upiId: method.type === 'UPI_QR' ? method.upiId : undefined
          }
        })
      )
    );

    return NextResponse.json({ message: 'Settings saved successfully' });
  } catch (error) {
    console.error('API Save Error:', error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
