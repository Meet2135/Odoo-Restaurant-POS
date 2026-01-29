
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    const email = 'test1@gmail.com';
    const user = await prisma.user.findUnique({ where: { email }, include: { terminals: { include: { paymentMethods: true } } } });

    if (!user) {
        console.log('User not found');
        return;
    }

    const allPaymentMethods = await prisma.paymentMethod.findMany();
    console.log(`Found ${allPaymentMethods.length} available payment methods.`);

    for (const t of user.terminals) {
        if (t.paymentMethods.length === 0) {
            console.log(`Fixing terminal: ${t.name} (${t.id})...`);
            await prisma.posTerminal.update({
                where: { id: t.id },
                data: {
                    paymentMethods: {
                        connect: allPaymentMethods.map(pm => ({ id: pm.id }))
                    }
                }
            });
            console.log(`Linked ${allPaymentMethods.length} methods.`);
        } else {
            console.log(`Terminal ${t.name} already has ${t.paymentMethods.length} methods.`);
        }
    }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
