const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const roomNumber = "101";
    const targetSharing = 2;

    // 1. Fetch Room 101
    const room = await prisma.room.findUnique({
        where: { number: roomNumber },
        include: { beds: true }
    });

    if (!room) {
        console.error(`Room ${roomNumber} not found.`);
        return;
    }

    console.log(`Current State: Room ${room.number} | Sharing: ${room.sharing} | Beds: ${room.beds.length}`);

    const currentSharing = room.sharing;

    if (targetSharing >= currentSharing) {
        console.log(`Target sharing (${targetSharing}) must be less than current sharing (${currentSharing}) to decrease.`);
        return;
    }

    // 2. Identify beds to remove
    const bedsToRemoveCount = currentSharing - targetSharing;

    // Filter vacant beds and sort Z->A to remove correct ones (e.g., C before B)
    const vacantBeds = room.beds
        .filter(bed => !bed.isOccupied)
        .sort((a, b) => b.number.localeCompare(a.number));

    console.log(`Vacant Beds Available for Removal: ${vacantBeds.map(b => b.number).join(', ')}`);

    if (vacantBeds.length < bedsToRemoveCount) {
        console.error(`Cannot reduce to ${targetSharing}. Need to remove ${bedsToRemoveCount} beds, but only found ${vacantBeds.length} vacant ones.`);
        console.error(`Occupied beds cannot be removed.`);
        return;
    }

    const bedsToDelete = vacantBeds.slice(0, bedsToRemoveCount);
    const bedIdsToDelete = bedsToDelete.map(b => b.id);

    console.log(`Deleting Beds: ${bedsToDelete.map(b => b.number).join(', ')}`);

    // 3. Perform Update Transaction
    await prisma.$transaction([
        prisma.bed.deleteMany({
            where: { id: { in: bedIdsToDelete } }
        }),
        prisma.room.update({
            where: { id: room.id },
            data: { sharing: targetSharing }
        })
    ]);

    console.log(`Success! Room ${roomNumber} is now ${targetSharing} Sharing.`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
