import { PrismaClient } from "@prisma/client";

async function checkData() {
    const prisma = new PrismaClient();
    try {
        const floors = await prisma.floor.findMany();
        const rooms = await prisma.room.findMany();
        console.log("Floors:", floors);
        console.log("Rooms count:", rooms.length);
    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

checkData();
