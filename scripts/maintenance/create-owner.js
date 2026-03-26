const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const email = 'nanypg@gmail.com';
    const password = '123';
    const role = 'OWNER';
    const name = 'Nany Owner'; // Default name

    try {
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            console.log(`User with email ${email} already exists.`);
            // Optional: Update role if needed
            if (existingUser.role !== role) {
                await prisma.user.update({
                    where: { email },
                    data: { role }
                });
                console.log(`Updated role to ${role}`);
            }
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                name,
                password: hashedPassword,
                role,
            },
        });

        console.log(`Created Owner user: ${user.email}`);
    } catch (e) {
        console.error(e);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
