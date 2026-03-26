const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  try {
    const floors = await prisma.floor.findMany();
    const rooms = await prisma.room.findMany();
    console.log("Floors:", floors.length);
    console.log("Rooms:", rooms.length);
  } catch(e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
