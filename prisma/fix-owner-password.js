const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function main() {
    const email = 'owner@palanigrand.com';
    const password = 'ownerpassword123';
    const hashedPassword = bcrypt.hashSync(password, 10);

    const user = await prisma.user.update({
        where: { email },
        data: { password: hashedPassword },
    });

    console.log(`Updated Owner password. Email: ${user.email}`);
    console.log(`New Hash: ${user.password}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
