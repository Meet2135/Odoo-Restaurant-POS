
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE() {
  try {
    // Delete in order to respect foreign keys if any (though Cascade handles most)
    // Deleting transactional data first
    await prisma.orderItem.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.order.deleteMany();
    await prisma.posSession.deleteMany();
    
    // Deleting product data
    await prisma.attributeValue.deleteMany();
    await prisma.productAttribute.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();

    // Deleting configuration/hardware
    await prisma.table.deleteMany();
    await prisma.floor.deleteMany();
    // PosTerminal has many-to-many with PaymentMethod implicitly. 
    // Deleting PosTerminal should remove the link in the join table.
    await prisma.posTerminal.deleteMany();
    
    // We can also reset payment methods to default by deleting them. 
    // The settings API will re-seed them on next load.
    await prisma.paymentMethod.deleteMany();

    return NextResponse.json({ message: "All data reset successfully" });
  } catch (error) {
    console.error("Reset Error:", error);
    return NextResponse.json({ error: "Failed to reset data" }, { status: 500 });
  }
}
