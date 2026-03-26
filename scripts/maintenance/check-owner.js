const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const owners = await prisma.user.findMany({
        where: { role: 'OWNER' },
    });

    if (owners.length > 0) {
        console.log('Existing Owners found:');
        owners.forEach(o => console.log(`- Email: ${o.email}`));
        console.log('Use your previously set password.');
    } else {
        console.log('No owner found. Creating default owner...');
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const owner = await prisma.user.create({
            data: {
                name: 'Admin Owner',
                email: 'admin@palanigrand.com',
                password: hashedPassword,
                role: 'OWNER'
            }
        });
        console.log(`Created Owner: admin@palanigrand.com`);
        console.log(`Password: admin123`);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
