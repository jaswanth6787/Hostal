const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const room = await prisma.room.findUnique({
        where: { number: '101' },
        include: { beds: true }
    });

    if (!room) {
        console.log("Room 101 not found");
        return;
    }

    console.log(`Checking Room ${room.number}...`);

    // Group by Number
    const bedGroups = {};
    room.beds.forEach(bed => {
        if (!bedGroups[bed.number]) {
            bedGroups[bed.number] = [];
        }
        bedGroups[bed.number].push(bed);
    });

    for (const [number, beds] of Object.entries(bedGroups)) {
        if (beds.length > 1) {
            console.log(`Found ${beds.length} beds with number ${number}`);

            // Keep the first one, delete the rest
            const [keep, ...remove] = beds;
            const removeIds = remove.map(b => b.id);

            console.log(`Keeping ID: ${keep.id}`);
            console.log(`Removing IDs: ${removeIds.join(', ')}`);

            await prisma.bed.deleteMany({
                where: { id: { in: removeIds } }
            });
        } else {
            console.log(`Bed ${number} is unique.`);
        }
    }

    console.log("Deduplication complete.");
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
