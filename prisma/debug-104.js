const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const room = await prisma.room.findUnique({
        where: { number: '104' },
        include: { beds: true }
    });

    if (!room) {
        console.log("Room 104 not found");
        return;
    }

    console.log(`Room 104 (ID: ${room.id})`);
    console.log(`Sharing Setting: ${room.sharing}`);
    console.log(`Total Beds Found: ${room.beds.length}`);
    console.log("--------------------------------------------------");
    console.log("| ID                               | Number   | Occupied |");
    console.log("--------------------------------------------------");

    room.beds.forEach(bed => {
        // formatting to see whitespace
        const numStr = `'${bed.number}'`;
        console.log(`| ${bed.id} | ${numStr.padEnd(8)} | ${bed.isOccupied}    |`);
    });
    console.log("--------------------------------------------------");
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
