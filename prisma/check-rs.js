const { MongoClient } = require('mongodb');

async function main() {
    const url = 'mongodb://localhost:27017';
    const client = new MongoClient(url);

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const admin = client.db('admin').admin();
        const status = await admin.replSetGetStatus();
        console.log('Replica Set Status:', status.set);
    } catch (error) {
        console.log('Not a replica set or error:', error.message);
        console.log('Prisma requires MongoDB to be a Replica Set for many operations.');
    } finally {
        await client.close();
    }
}

main();
