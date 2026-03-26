const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        console.log("Adding demo rooms...");
        // 1. Create or Find Floor
        const floor = await prisma.floor.upsert({
            where: { number: 1 },
            update: {},
            create: { number: 1, name: "First Floor" }
        });

        const rooms = [
            { number: "101", type: "AC", sharing: 2, pricePerBed: 15000 },
            { number: "102", type: "NON_AC", sharing: 3, pricePerBed: 10000 },
            { number: "103", type: "AC", sharing: 4, pricePerBed: 12000 },
            { number: "104", type: "NON_AC", sharing: 1, pricePerBed: 20000 }
        ];

        for (const r of rooms) {
            const room = await prisma.room.upsert({
                where: { number: r.number },
                update: {},
                create: { ...r, floorId: floor.id }
            });

            // Create beds for the room
            for (let i = 0; i < r.sharing; i++) {
                const bedNumber = `${r.number}-${String.fromCharCode(65 + i)}`;
                
                // Check if bed exists first
                const existingBed = await prisma.bed.findFirst({
                    where: { number: bedNumber, roomId: room.id }
                });
                
                if (!existingBed) {
                    await prisma.bed.create({
                        data: {
                            number: bedNumber,
                            roomId: room.id,
                            isOccupied: false
                        }
                    });
                }
            }
            console.log(`Added Room ${room.number} with ${r.sharing} beds.`);
        }
        
        console.log("Demo rooms added successfully!");

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
