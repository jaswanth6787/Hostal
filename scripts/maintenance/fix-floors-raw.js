const { MongoClient } = require('mongodb');

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const database = client.db('palani_grand');
    const floors = database.collection('Floor');

    // Create 4 floors
    const docs = [
      { name: "Floor 1", number: 1 },
      { name: "Floor 2", number: 2 },
      { name: "Floor 3", number: 3 },
      { name: "Floor 4", number: 4 }
    ];

    const result = await floors.insertMany(docs);
    console.log(`${result.insertedCount} floors inserted successfully!`);
  } finally {
    await client.close();
  }
}

run().catch(console.dir);
