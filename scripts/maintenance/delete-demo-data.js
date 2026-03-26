const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const email = 'demo@tenant.com';
    try {
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (user) {
            console.log(`Found demo user: ${user.id}`);

            // Find bookings to get IDs (to delete payments)
            const bookings = await prisma.booking.findMany({
                where: { userId: user.id }
            });

            const bookingIds = bookings.map(b => b.id);

            if (bookingIds.length > 0) {
                // Delete Payments first
                const deletedPayments = await prisma.payment.deleteMany({
                    where: { bookingId: { in: bookingIds } }
                });
                console.log(`Deleted ${deletedPayments.count} payments.`);

                // Delete bookings
                const deletedBookings = await prisma.booking.deleteMany({
                    where: { id: { in: bookingIds } } // or userId: user.id
                });
                console.log(`Deleted ${deletedBookings.count} bookings.`);
            }

            // Delete user (Profile cascades)
            await prisma.user.delete({
                where: { id: user.id }
            });
            console.log(`Deleted user: ${email}`);
        } else {
            console.log("Demo user not found.");
        }

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
