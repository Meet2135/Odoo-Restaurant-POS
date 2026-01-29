
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    const email = 'test1@gmail.com';
    const user = await prisma.user.findUnique({ where: { email }, include: { terminals: { include: { paymentMethods: true } } } });

    if (!user) {
        console.log('User not found');
        return;
    }

    console.log(`User: ${user.email}`);
    for (const t of user.terminals) {
        console.log(`Terminal: ${t.name} (${t.id})`);
        console.log(`Payment Methods: ${t.paymentMethods.length}`);
        t.paymentMethods.forEach(pm => console.log(` - ${pm.name} (${pm.type}) [Enabled: ${pm.isEnabled}]`));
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
