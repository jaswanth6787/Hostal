const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const floorName = process.argv[2];
const floorNumber = process.argv[3];

if (!floorName || !floorNumber) {
    console.log('Usage: node prisma/add-floor.js "Floor Name" <Floor Number>');
    console.log('Example: node prisma/add-floor.js "Floor 6" 6');
    process.exit(1);
}

async function main() {
    try {
        const floor = await prisma.floor.create({
            data: {
                name: floorName,
                number: parseInt(floorNumber),
            },
        });
        console.log(`Success! Added ${floor.name} (Number: ${floor.number})`);
    } catch (e) {
        if (e.code === 'P2002') {
            console.error('Error: A floor with that number already exists.');
        } else {
            console.error('Error adding floor:', e);
        }
    } finally {
        await prisma.$disconnect();
    }
}

main();
