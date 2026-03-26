const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // Find Penthouse (currently number 0)
    const penthouse = await prisma.floor.findUnique({
        where: { number: 0 }
    });

    if (!penthouse) {
        console.log("No floor with number 0 found. Checking if it's already moved...");
        const moved = await prisma.floor.findUnique({
            where: { number: 6 }
        });
        if (moved) {
            console.log("Penthouse is alrady number 6.");
        } else {
            console.log("Penthouse not found at 0 or 6.");
        }
        return;
    }

    console.log(`Found Penthouse: ${penthouse.name} (Number: ${penthouse.number})`);

    // Update to 6
    await prisma.floor.update({
        where: { id: penthouse.id },
        data: { number: 6 }
    });

    console.log("Successfully moved Penthouse to Floor Number 6.");
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
