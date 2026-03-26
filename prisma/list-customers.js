const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Fetching all customers...\n');
    
    const customers = await prisma.user.findMany({
        where: {
            role: 'CUSTOMER',
        },
        select: {
            id: true,
            email: true,
            name: true,
            createdAt: true,
            profile: {
                select: {
                    mobileNumber: true,
                    fullName: true,
                }
            }
        },
        orderBy: {
            createdAt: 'desc',
        },
    });

    if (customers.length === 0) {
        console.log('No customers found in the database.');
    } else {
        console.log(`Found ${customers.length} customer(s):\n`);
        console.log('='.repeat(80));
        customers.forEach((customer, index) => {
            console.log(`\n${index + 1}. Customer:`);
            console.log(`   📧 Email: ${customer.email || 'N/A'}`);
            console.log(`   👤 Name: ${customer.name || 'N/A'}`);
            console.log(`   📝 Full Name: ${customer.profile?.fullName || 'N/A'}`);
            console.log(`   📱 Mobile: ${customer.profile?.mobileNumber || 'N/A'}`);
            console.log(`   📅 Created: ${customer.createdAt.toLocaleString()}`);
        });
        console.log('\n' + '='.repeat(80));
        console.log('\nNote: Passwords are hashed (bcrypt) and cannot be retrieved in plain text.');
        console.log('If you need to reset a password, you can do so through the application or database.');
    }
}

main()
    .catch(e => {
        console.error('Error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
