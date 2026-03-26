import { FloorRepository } from "@/repositories/FloorRepository";
import logger from "@/lib/logger";

export class FloorService {
    static async getAllFloors() {
        try {
            logger.info("Fetching all floors");
            return await FloorRepository.findAll();
        } catch (error) {
            logger.error("Error in FloorService.getAllFloors", { error });
            throw error;
        }
    }

    static async createFloor(number: number, name: string) {
        try {
            logger.info("Creating floor (Standalone-Safe)", { number, name });
            
            const { getStandaloneDb } = await import("@/lib/mongodb-standalone");
            const db = await getStandaloneDb();

            const result = await db.collection("Floor").insertOne({
                number,
                name,
                createdAt: new Date(),
                updatedAt: new Date()
            });

            return {
                id: result.insertedId.toString(),
                number,
                name
            };
        } catch (error) {
            logger.error("Error in FloorService.createFloor (Standalone)", { error });
            throw error;
        }
    }
}
