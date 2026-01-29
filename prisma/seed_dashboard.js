
const { PrismaClient } = require('@prisma/client');
// Ensure environment variables are loaded if running with node directly
// Note: Next.js or Prisma CLI usually handles .env, but for standalone script we might need it.
// Assuming .env is in CWD.

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL || process.env.DATABASE_URL
    }
  }
});

async function main() {
  console.log("🌱 Seeding database...");

  // 1. Create User
  const user = await prisma.user.upsert({
    where: { email: 'admin@odoo.com' },
    update: {},
    create: {
      email: 'admin@odoo.com',
      name: 'Admin User',
      role: 'ADMIN',
      password: 'password123', // In real app, this should be hashed
    }
  });

  console.log(`✅ User created: ${user.email}`);

  // 2. Create POS Terminal
  const terminal = await prisma.posTerminal.create({
    data: {
      name: "Main Counter",
      paymentMethods: {
        create: [
          { name: "Cash", type: "CASH" },
          { name: "Card", type: "DIGITAL" }
        ]
      },
      floors: {
        create: {
          name: "Ground Floor",
          tables: {
            create: [
              { number: "T1", seats: 4 },
              { number: "T2", seats: 2 }
            ]
          }
        }
      }
    },
    include: { floors: { include: { tables: true } } }
  });

  console.log(`✅ Terminal created: ${terminal.name}`);

  // 3. Create active Session
  const session = await prisma.posSession.create({
    data: {
      terminalId: terminal.id,
      userId: user.id,
      status: 'OPEN',
      startAt: new Date(),
      orders: {
        create: {
          orderNumber: "ORD-001",
          totalAmount: 150.00,
          status: 'PAID',
          type: 'DINE_IN',
          tableId: terminal.floors[0].tables[0].id
        }
      }
    }
  });

  console.log(`✅ Session created: ${session.id}`);
  console.log("✅ Seeding finished.");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
