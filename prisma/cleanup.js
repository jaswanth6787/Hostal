const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function cleanup() {
    try {
        // 1. Delete all complaints
        const deletedComplaints = await prisma.complaint.deleteMany({});
        console.log(`Deleted ${deletedComplaints.count} complaints.`);

        // 2. Delete the dummy resident (optional but stays clean)
        const deletedUser = await prisma.user.deleteMany({
            where: { email: 'resident@example.com' }
        });
        console.log(`Deleted ${deletedUser.count} dummy user(s).`);

        console.log("Cleanup completed successfully!");
    } catch (error) {
        console.error("Error during cleanup:", error);
    } finally {
        await prisma.$disconnect();
    }
}

cleanup();
