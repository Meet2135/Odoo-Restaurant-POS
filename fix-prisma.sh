#!/bin/bash
echo "🛑 Stopping any running Next.js servers on port 3000..."
fuser -k 3000/tcp || true

echo "🧹 Cleaning caches..."
rm -rf .next
rm -rf node_modules/.cache

echo "🔄 Regenerating Prisma Client..."
npx prisma generate

echo "✅ Done! You can now run 'npm run dev' to start the server."
