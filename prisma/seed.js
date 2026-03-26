const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  try {
    console.log('Clearing Bed records...');
    const delBeds = await prisma.bed.deleteMany();
    console.log(`Deleted ${delBeds.count} beds.`);

    console.log('Clearing Room records...');
    const delRooms = await prisma.room.deleteMany();
    console.log(`Deleted ${delRooms.count} rooms.`);

    console.log('Clearing Floor records...');
    const delFloors = await prisma.floor.deleteMany();
    console.log(`Deleted ${delFloors.count} floors.`);

    // Create Floors
    const floorsData = [
      { number: 1, name: 'Floor 1' },
      { number: 2, name: 'Floor 2' },
      { number: 0, name: 'Penthouse' },
    ];

    for (const f of floorsData) {
      console.log(`Creating floor: ${f.name}`);
      const floor = await prisma.floor.create({
        data: {
          number: f.number,
          name: f.name,
        },
      });

      for (let i = 1; i <= 3; i++) {
        const roomNumber = `${f.number === 0 ? 'P' : f.number}${i.toString().padStart(2, '0')}`;
        const sharing = 2;
        const isAC = i % 2 === 0;

        console.log(`Creating room: ${roomNumber}`);
        const room = await prisma.room.create({
          data: {
            number: roomNumber,
            floorId: floor.id,
            type: isAC ? 'AC' : 'NON_AC',
            sharing: sharing,
            pricePerBed: isAC ? 12000 : 10000,
          },
        });

        for (let j = 1; j <= sharing; j++) {
          const bedNumber = `${roomNumber}-${String.fromCharCode(64 + j)}`;
          await prisma.bed.create({
            data: {
              number: bedNumber,
              roomId: room.id,
            },
          });
        }
      }
    }

    console.log('Seeding finished successfully.');
  } catch (error) {
    console.error('Seeding error detail:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
