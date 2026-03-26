const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const users = await prisma.user.findMany({
        where: { role: 'OWNER' },
        select: { email: true, role: true, name: true }
    });
    console.log('Owners found:', users);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
