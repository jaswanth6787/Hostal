const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
    try {
        const count = await prisma.complaint.count();
        console.log("Complaint count:", count);
    } catch (error) {
        console.error("Prisma Error:", error.message);
    } finally {
        await prisma.$disconnect();
    }
}

test();
