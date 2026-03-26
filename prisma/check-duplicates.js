const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const rooms = await prisma.room.findMany({
        include: { beds: true }
    });

    console.log(`Checking ${rooms.length} rooms for duplicates...`);

    let totalDuplicates = 0;

    for (const room of rooms) {
        const bedGroups = {};
        room.beds.forEach(bed => {
            if (!bedGroups[bed.number]) {
                bedGroups[bed.number] = [];
            }
            bedGroups[bed.number].push(bed);
        });

        let roomHasDuplicates = false;
        for (const [number, beds] of Object.entries(bedGroups)) {
            if (beds.length > 1) {
                if (!roomHasDuplicates) {
                    console.log(`\nRoom ${room.number} (ID: ${room.id})`);
                    roomHasDuplicates = true;
                }
                console.log(`  - Bed ${number}: Found ${beds.length} copies.`);
                totalDuplicates += (beds.length - 1);
            }
        }
    }

    console.log(`\nTotal duplicate beds found: ${totalDuplicates}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
