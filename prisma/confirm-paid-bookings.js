const { MongoClient } = require('mongodb');

async function main() {
    const client = new MongoClient('mongodb://localhost:27017/palani_grand');
    await client.connect();
    const db = client.db('palani_grand');

    // Find all payments with SUCCESS status and confirm their bookings
    const payments = await db.collection('Payment').find({ status: 'SUCCESS' }).toArray();
    console.log('Found SUCCESS payments:', payments.length);

    for (const p of payments) {
        if (p.bookingId) {
            const result = await db.collection('Booking').updateOne(
                { _id: p.bookingId },
                { $set: { status: 'CONFIRMED', updatedAt: new Date() } }
            );
            console.log('Booking', p.bookingId.toString(), '-> modified:', result.modifiedCount);
        }
    }

    await client.close();
    console.log('Done.');
}

main().catch(console.error);
