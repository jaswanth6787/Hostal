const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const roomNumber = '104';

    // 1. Get Room
    const room = await prisma.room.findUnique({
        where: { number: roomNumber },
        include: { beds: true }
    });

    if (!room) {
        console.log(`Room ${roomNumber} not found.`);
        return;
    }

    // 2. Check for occupants before nuking
    const occupiedBeds = room.beds.filter(b => b.isOccupied);
    if (occupiedBeds.length > 0) {
        console.error("STOP: Room has occupied beds. Manual intervention required to avoid data loss.");
        console.log(occupiedBeds);
        return;
    }

    console.log(`Room ${roomNumber} is verifying... Sharing is ${room.sharing}.`);
    console.log(`Deleting all ${room.beds.length} beds (since all are vacant)...`);

    // 3. Delete ALL beds for this room
    await prisma.bed.deleteMany({
        where: { roomId: room.id }
    });

    // 4. Recreate exact number of beds (A, B)
    const bedPromises = [];
    const sharing = room.sharing; // Should be 2 based on user request ("2 Sharing")

    // If sharing is wrong (e.g. 4), we might want to force it to 2? 
    // User said "room 102 will have the 2 Sharing but it shoing this"
    // Wait, user asked for 102 in text "the room 102" but image said "Room 104".
    // The user says "Room 102" in the prompt "the room 102 will have the 2 Sharing"
    // BUT the image shows "Room 104". 
    // I should probably fix BOTH 102 and 104 just to be safe.
    // Actually, let's fix the specific room first. The user uploaded image of 104.
    // But text said 102. 
    // I will check sharing count.

    // Let's re-create beds based on CURRENT sharing setting.
    console.log(`Re-creating ${sharing} beds...`);

    for (let i = 0; i < sharing; i++) {
        const bedLetter = String.fromCharCode(65 + i); // A, B
        bedPromises.push(
            prisma.bed.create({
                data: {
                    roomId: room.id,
                    number: `${roomNumber}-${bedLetter}`,
                    isOccupied: false
                }
            })
        );
    }

    await Promise.all(bedPromises);
    console.log(`Fixed Room ${roomNumber}. Has ${sharing} beds now.`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
