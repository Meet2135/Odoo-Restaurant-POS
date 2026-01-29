import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

import { scryptSync, randomBytes } from 'node:crypto';

const hashPassword = (password: string): string => {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
};

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Create Admin User
  const adminEmail = 'admin@example.com';
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Admin User',
      password: hashPassword('hashedpassword123'),
      role: 'ADMIN',
    },
  });
  console.log(`👤 Created user: ${admin.name}`);

  // 1b. Create Migration User (test1)
  const migrationEmail = 'test1@gmail.com';
  const migrationUser = await prisma.user.upsert({
      where: { email: migrationEmail },
      update: {
        password: hashPassword('pass12345')
      },
      create: {
          email: migrationEmail,
          name: 'Test Tenant',
          password: hashPassword('pass12345'),
          role: 'ADMIN',
      }
  });
  console.log(`👤 Created migration user: ${migrationUser.name}`);

  // 2. Create Categories
  const foodCategory = await prisma.category.create({
    data: { name: 'Food', color: 'bg-orange-200' },
  });
  const drinksCategory = await prisma.category.create({
    data: { name: 'Drinks', color: 'bg-blue-200' },
  });
  console.log(`📂 Created categories: Food, Drinks`);

  // 3. Create Products
  const products = [
    { name: 'Cheeseburger', price: 9.99, categoryId: foodCategory.id },
    { name: 'Fries', price: 4.99, categoryId: foodCategory.id },
    { name: 'Cola', price: 2.50, categoryId: drinksCategory.id },
    { name: 'Water', price: 1.50, categoryId: drinksCategory.id },
  ];

  for (const p of products) {
    await prisma.product.create({
      data: {
        name: p.name,
        price: p.price,
        categoryId: p.categoryId,
        unit: 'units',
        taxRate: 5.0,
      },
    });
  }
  console.log(`🍔 Created ${products.length} products`);

  // 4. Create POS Terminal - Assigned to test1
  const terminal = await prisma.posTerminal.create({
    data: {
      name: 'Main Bar',
      address: '123 Main St',
      phone: '555-0123',
      userId: migrationUser.id, // Assigned to test1
    },
  });
  console.log(`🖥️ Created terminal: ${terminal.name}`);

  // 4b. Create Floors & Tables
  const mainFloor = await prisma.floor.create({
    data: { name: 'Main Floor', posTerminalId: terminal.id }
  });
  const patioFloor = await prisma.floor.create({
      data: { name: 'Patio', posTerminalId: terminal.id }
  });

  // Main Floor Tables
  await prisma.table.createMany({
      data: [
          { number: "T1", seats: 4, floorId: mainFloor.id },
          { number: "T2", seats: 2, floorId: mainFloor.id },
          { number: "T3", seats: 6, floorId: mainFloor.id },
          { number: "T4", seats: 4, floorId: mainFloor.id },
      ]
  });

  // Patio Tables
  await prisma.table.createMany({
      data: [
          { number: "P1", seats: 4, floorId: patioFloor.id },
          { number: "P2", seats: 2, floorId: patioFloor.id },
      ]
  });
  console.log(`🪑 Created Floors & Tables`);

  // 5. Create Payment Methods
  await prisma.paymentMethod.createMany({
    data: [
        { name: "Cash", type: "CASH" },
        { name: "Card", type: "DIGITAL" },
        { name: "UPI", type: "UPI_QR", upiId: "shop@upi" }
    ],
    skipDuplicates: true
  });
  const allPaymentMethods = await prisma.paymentMethod.findMany();
  
  // Link to Terminal
  await prisma.posTerminal.update({
      where: { id: terminal.id },
      data: {
          paymentMethods: {
              connect: allPaymentMethods.map(pm => ({ id: pm.id }))
          }
      }
  });
  console.log(`💳 Connected ${allPaymentMethods.length} payment methods to terminal`);

  const paymentMethod = allPaymentMethods.find(pm => pm.type === "CASH") || allPaymentMethods[0];

  // 6. Create Session & Orders (Mock History)
  const session = await prisma.posSession.create({
    data: {
      userId: admin.id,
      terminalId: terminal.id,
      status: "OPEN",
    }
  });

  // Create a past order
  await prisma.order.create({
    data: {
        orderNumber: "ORD-001",
        sessionId: session.id,
        totalAmount: 14.98,
        status: "PAID",
        items: {
            create: [
                {
                    name: "Cheeseburger",
                    quantity: 1,
                    price: 9.99,
                    productId: (await prisma.product.findFirstOrThrow({ where: { name: "Cheeseburger" } })).id
                },
                {
                    name: "Fries",
                    quantity: 1,
                    price: 4.99,
                    productId: (await prisma.product.findFirstOrThrow({ where: { name: "Fries" } })).id
                }
            ]
        },
        payments: {
            create: {
                amount: 14.98,
                methodId: paymentMethod.id
            }
        }
    }
  });
  
  console.log(`✅ Seeding finished.`);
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
