const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const rooms = await prisma.room.findMany({
        include: { beds: true }
    });

    console.log(`Syncing ${rooms.length} rooms...`);

    for (const room of rooms) {
        const expectedCount = room.sharing;
        const roomNumber = room.number;

        // 1. Identify what beds SHOULD exist
        const expectedSuffixes = [];
        for (let i = 0; i < expectedCount; i++) {
            expectedSuffixes.push(String.fromCharCode(65 + i)); // A, B, C...
        }

        const bedsToDelete = [];
        const bedsToCreate = []; // suffix chars
        const bedsToKeep = [];

        // 2. Map current beds
        // Key: suffix (A, B), Value: [bedObjects]
        const currentMap = {};

        room.beds.forEach(bed => {
            const parts = bed.number.split('-');
            if (parts.length < 2) return; // invalid format?
            const suffix = parts[1].trim(); // trim to be safe against "B "

            if (!currentMap[suffix]) {
                currentMap[suffix] = [];
            }
            currentMap[suffix].push(bed);
        });

        // 3. Check Expected vs Current
        for (const suffix of expectedSuffixes) {
            const existing = currentMap[suffix];

            if (!existing || existing.length === 0) {
                // Missing!
                bedsToCreate.push(suffix);
            } else if (existing.length === 1) {
                // Perfect
                bedsToKeep.push(existing[0].id);
            } else {
                // Duplicates! Keep one.
                // Priority: Keep Occupied.
                let keepBed = existing.find(b => b.isOccupied);
                if (!keepBed) keepBed = existing[0]; // If none occupied, keep first

                // Delete the rest
                existing.forEach(b => {
                    if (b.id !== keepBed.id) {
                        bedsToDelete.push(b.id);
                    }
                });
                bedsToKeep.push(keepBed.id);
            }
        }

        // 4. Check for Extras (e.g. 'C' when sharing is 2, or weird letters)
        Object.keys(currentMap).forEach(suffix => {
            if (!expectedSuffixes.includes(suffix)) {
                // This suffix is NOT in our expected list. Delete ALL of them.
                // Check occupancy?
                currentMap[suffix].forEach(b => {
                    if (b.isOccupied) {
                        console.error(`WARNING: Room ${roomNumber} has unexpected occupied bed ${suffix}. Skipping delete.`);
                    } else {
                        bedsToDelete.push(b.id);
                    }
                });
            }
        });

        // 5. Execute Changes
        if (bedsToDelete.length > 0) {
            console.log(`Room ${roomNumber}: Deleting ${bedsToDelete.length} extra/duplicate beds.`);
            await prisma.bed.deleteMany({
                where: { id: { in: bedsToDelete } }
            });
        }

        if (bedsToCreate.length > 0) {
            console.log(`Room ${roomNumber}: Creating missing beds ${bedsToCreate.join(', ')}.`);
            for (const suffix of bedsToCreate) {
                await prisma.bed.create({
                    data: {
                        roomId: room.id,
                        number: `${roomNumber}-${suffix}`,
                        isOccupied: false
                    }
                });
            }
        }
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
