const { MongoClient } = require('mongodb');

const uri = "mongodb://localhost:27017/palani_grand?directConnection=true&authSource=admin";
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const db = client.db('palani_grand');

    // Wipe operational data but KEEP Floors, Users, and Profiles
    console.log("Wiping collections...");
    
    // The collections below will be empty
    const collectionsToClear = [
      'Room',
      'Bed',
      'Booking',
      'Payment',
      'Complaint',
      'Notice',
      'AuditLog'
    ];

    for (const colName of collectionsToClear) {
        const result = await db.collection(colName).deleteMany({});
        console.log(`Cleared ${colName}: deleted ${result.deletedCount} documents.`);
    }

    console.log("Database reset complete! Your Total Rooms, Occupied, and Vacant counts will now be 0.");
  } catch (error) {
    console.error("Error resetting data:", error);
  } finally {
    await client.close();
  }
}

run();
