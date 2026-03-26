const { PrismaClient } = require("@prisma/client");

async function checkData() {
    const prisma = new PrismaClient();
    try {
        const floors = await prisma.floor.findMany();
        const roomsCount = await prisma.room.count();
        console.log("Floors:", JSON.stringify(floors, null, 2));
        console.log("Rooms count:", roomsCount);
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

checkData();
