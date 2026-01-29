import { prisma } from "./lib/prisma";

async function main() {
  console.log("Checking prisma client...");
  if (prisma.posTerminal) { // Capitalization? usually it's camelCase but model name is PascalCase in schema. In client instance it is camelCase: posTerminal.
    console.log("✅ prisma.posTerminal exists");
    // Try to count to verify DB connection
    const count = await prisma.posTerminal.count();
    console.log(`Current terminal count: ${count}`);
  } else {
    console.error("❌ prisma.posTerminal is UNDEFINED");
    console.log("Available models:", Object.keys(prisma).filter(k => !k.startsWith('_')));
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
