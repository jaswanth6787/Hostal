const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const url = "mongodb://localhost:27017?directConnection=true&authSource=admin";
const client = new MongoClient(url);

async function main() {
    try {
        await client.connect();
        const db = client.db("palani_grand");
        const collection = db.collection("User");
        
        const email = "nanypg@gmail.com";
        const password = await bcrypt.hash("123", 10);
        
        const existing = await collection.findOne({ email });
        if (existing) {
            console.log("Account already exists. Ensuring OWNER role...");
            await collection.updateOne({ email }, { $set: { role: "OWNER" } });
            console.log("Role updated successfully!");
            return;
        }

        const result = await collection.insertOne({
            email: email,
            name: "Nany Owner",
            password: password,
            role: "OWNER",
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        console.log(`Created Owner user: ${email} successfully without Prisma!`);
    } catch (e) {
        console.error(e);
    } finally {
        await client.close();
    }
}
main();
