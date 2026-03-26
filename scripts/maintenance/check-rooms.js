const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const rooms = await prisma.room.findMany({ include: { beds: true } });
  console.log(`Found ${rooms.length} rooms`);
  if (rooms.length > 0) {
    console.log(JSON.stringify(rooms[0], null, 2));
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
