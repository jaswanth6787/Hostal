const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const room = await prisma.room.findUnique({
        where: { number: '104' },
        include: { beds: true }
    });
    console.log(JSON.stringify(room, null, 2));
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
