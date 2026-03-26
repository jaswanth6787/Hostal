const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        // 1. Create or Find Floor
        const floor = await prisma.floor.upsert({
            where: { number: 1 },
            update: {},
            create: { number: 1, name: "First Floor" }
        });

        // 2. Create or Find Room
        const room = await prisma.room.upsert({
            where: { number: "105" },
            update: {},
            create: {
                number: "105",
                floorId: floor.id,
                type: "NON_AC",
                sharing: 2,
                pricePerBed: 10000
            }
        });

        // 3. Create or Find Bed
        const bed = await prisma.bed.create({
            data: {
                number: "105-A",
                roomId: room.id,
                isOccupied: true
            }
        });

        // 4. Create User
        const user = await prisma.user.create({
            data: {
                name: "Demo Tenant",
                email: "demo@tenant.com",
                role: "CUSTOMER",
                profile: {
                    create: {
                        fullName: "Demo Tenant",
                        dob: new Date(),
                        gender: "Male",
                        mobileNumber: "9999999999",
                        permanentAddress: "Demo Address",
                        idType: "Aadhaar",
                        idNumber: "1234",
                        emergencyContactName: "Parent",
                        emergencyContactNumber: "8888888888",
                        occupation: "Software",
                        collegeOrCompany: "Tech",
                        roleOrCourse: "Dev",
                        workAddress: "City"
                    }
                }
            }
        });

        // 5. Create Booking
        // We want due date to be in 2 days.
        // Rent Cycle: 30 days.
        // Assume 1 month paid.
        // CheckIn = Today - 28 days.
        // Next Due = CheckIn + 30 days = Today + 2 days.

        const today = new Date();
        const checkInDate = new Date();
        checkInDate.setDate(today.getDate() - 28);

        const booking = await prisma.booking.create({
            data: {
                userId: user.id,
                bedId: bed.id,
                status: "CONFIRMED",
                rentAmount: 10000,
                checkInDate: checkInDate,
                payments: {
                    create: {
                        amount: 10000,
                        status: "SUCCESS",
                        method: "CASH",
                        // Payment made at checkin
                        createdAt: checkInDate
                    }
                }
            }
        });

        console.log("Seeded booking for upcoming payment: " + booking.id);

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
