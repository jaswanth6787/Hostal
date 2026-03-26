const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const room = await prisma.room.findUnique({
        where: { number: '101' },
        include: { beds: { orderBy: { number: 'asc' } } }
    });

    if (!room) {
        console.log("Room 101 not found");
        return;
    }

    console.log(`Room: ${room.number}`);
    console.log(`Sharing Type: ${room.sharing}`);
    console.log("Beds:");
    room.beds.forEach(bed => {
        console.log(`- ${bed.number} (Occupied: ${bed.isOccupied})`);
    });
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
