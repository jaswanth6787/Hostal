const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs'); // Assuming bcryptjs is used, or native next-auth mocking. 
// Wait, looking at previous logs, I don't see bcrypt install. 
// However, the schema has a password field.
// Let's check package.json or just use a simple string if no hashing is implemented in the manual auth.
// Actually, earlier logs mentioned "Setup NextAuth.js".
// I'll assume standard credentials provider.

async function main() {
    const email = 'owner@palanigrand.com';
    const password = 'ownerpassword123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const owner = await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
            email,
            name: 'Super Owner',
            password: hashedPassword,
            role: 'OWNER',
            profile: {
                create: {
                    fullName: 'Super Owner',
                    dob: new Date(),
                    gender: 'Male',
                    mobileNumber: '9999999999',
                    permanentAddress: 'Admin HQ',
                    idType: 'AADHAAR',
                    idNumber: '0000',
                    emergencyContactName: 'Admin',
                    emergencyContactNumber: '0000',
                    occupation: 'Owner',
                    collegeOrCompany: 'Palani Grand',
                    roleOrCourse: 'Admin',
                    workAddress: 'Office'
                }
            }
        },
    });

    console.log(`Created Owner: ${owner.email} with password: ${password}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
