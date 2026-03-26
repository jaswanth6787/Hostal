import { MongoClient, ObjectId } from "mongodb";

const uri = process.env.DATABASE_URL || "";
const client = new MongoClient(uri);

let dbConnection: any = null;

export async function getStandaloneDb() {
    if (dbConnection) return dbConnection;
    await client.connect();
    // Extract DB name from URI or use default
    const dbName = uri.split('/').pop()?.split('?')[0] || "palani_grand";
    dbConnection = client.db(dbName);
    return dbConnection;
}

export function toObjectId(id: string) {
    return new ObjectId(id);
}
