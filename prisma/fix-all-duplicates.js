const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const rooms = await prisma.room.findMany({
        include: { beds: true }
    });

    console.log(`Scanning ${rooms.length} rooms to fix duplicates...`);

    const bedsToDelete = [];

    for (const room of rooms) {
        const bedGroups = {};
        room.beds.forEach(bed => {
            if (!bedGroups[bed.number]) {
                bedGroups[bed.number] = [];
            }
            bedGroups[bed.number].push(bed);
        });

        for (const [number, beds] of Object.entries(bedGroups)) {
            if (beds.length > 1) {
                // Sort: Keep occupied beds first, then random
                // We want to delete VACANT duplicates. 
                // If multiple are vacant, keep one, delete others.
                // If one is occupied, keep it.

                // Safety check: ensure we don't delete occupied beds if possible, 
                // though we shouldn't have duplicate occupied beds in theory usually.

                const occupied = beds.filter(b => b.isOccupied);
                const vacant = beds.filter(b => !b.isOccupied);

                if (occupied.length > 0) {
                    // Keep the occupied one(s), delete ALL vacant duplicates of this number
                    vacant.forEach(b => bedsToDelete.push(b.id));

                    // If we have multiple occupied duplicates (very bad), warn but don't delete safely
                    if (occupied.length > 1) {
                        console.warn(`WARNING: Room ${room.number} Bed ${number} has MULTIPLE OCCUPIED records. Manual check needed.`);
                    }
                } else {
                    // All are vacant. Keep first, delete rest.
                    const [keep, ...remove] = vacant;
                    remove.forEach(b => bedsToDelete.push(b.id));
                }
            }
        }
    }

    console.log(`Found ${bedsToDelete.length} duplicate beds to remove.`);

    if (bedsToDelete.length > 0) {
        await prisma.bed.deleteMany({
            where: { id: { in: bedsToDelete } }
        });
        console.log("Successfully deleted invalid duplicate beds.");
    } else {
        console.log("No duplicates found to delete.");
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
