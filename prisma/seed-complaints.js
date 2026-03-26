const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedData() {
    try {
        // 1. Create a dummy customer
        const customer = await prisma.user.upsert({
            where: { email: 'resident@example.com' },
            update: {},
            create: {
                name: 'Karthik Kumar',
                email: 'resident@example.com',
                password: 'hashedpassword123', // Demo only
                role: 'CUSTOMER',
                profile: {
                    create: {
                        fullName: 'Karthik Kumar',
                        dob: new Date('1998-05-15'),
                        gender: 'MALE',
                        mobileNumber: '9123456789',
                        permanentAddress: 'Banjara Hills, Hyderabad',
                        idType: 'AADHAR',
                        idNumber: '123456789012',
                        emergencyContactName: 'Ravi Kumar',
                        emergencyContactNumber: '9988776655',
                        occupation: 'Software Engineer',
                        collegeOrCompany: 'TCS',
                        roleOrCourse: 'Developer',
                        workAddress: 'Hitech City, Hyderabad'
                    }
                }
            }
        });

        console.log("Dummy customer created:", customer.email);

        // 2. Clear old complaints for this user
        await prisma.complaint.deleteMany({ where: { userId: customer.id } });

        // 3. Create complaints
        const complaints = [
            {
                userId: customer.id,
                category: "Maintenance",
                title: "AC Not Cooling",
                description: "The AC in room 101 is making a loud noise and not cooling properly for the past 2 days.",
                status: "PENDING"
            },
            {
                userId: customer.id,
                category: "Cleaning",
                title: "Daily Housekeeping Missed",
                description: "My room was not cleaned today as per the schedule. Please check.",
                status: "IN_PROGRESS"
            },
            {
                userId: customer.id,
                category: "Internet",
                title: "Wi-Fi Signal Weak",
                description: "The Wi-Fi signal in the corner bed is very weak and keeps disconnecting.",
                status: "RESOLVED"
            }
        ];

        for (const complaint of complaints) {
            await prisma.complaint.create({ data: complaint });
        }

        console.log("Sample complaints seeded successfully!");
    } catch (error) {
        console.error("Error seeding data:", error);
    } finally {
        await prisma.$disconnect();
    }
}

seedData();
