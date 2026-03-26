const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const roomNumbers = ['104', '105', '106', '107', '108', '109', '110'];

    const rooms = await prisma.room.findMany({
        where: {
            number: { in: roomNumbers }
        },
        include: {
            beds: {
                orderBy: { number: 'asc' }
            }
        },
        orderBy: { number: 'asc' }
    });

    console.log(`Inspecting ${rooms.length} rooms...`);

    for (const room of rooms) {
        console.log(`\n--------------------------------`);
        console.log(`ROOM ${room.number} | Sharing: ${room.sharing}`);
        console.log(`--------------------------------`);
        if (room.beds.length === 0) {
            console.log("  (No beds found)");
        } else {
            room.beds.forEach(bed => {
                console.log(`  [ ] ${bed.number} (${bed.isOccupied ? 'Occupied' : 'Vacant'})`);
            });
        }
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
