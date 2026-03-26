import { RoomRepository } from "@/repositories/RoomRepository";
import logger from "@/lib/logger";
import prisma from "@/lib/prisma";
import { RoomType } from "@prisma/client";

export class RoomService {
    static async getPaginatedRooms(page: number, limit: number) {
        try {
            const skip = (page - 1) * limit;
            logger.info("Fetching owner rooms", { page, limit, skip });

            const total = await RoomRepository.count();
            const rooms = await RoomRepository.getPaginatedRooms(skip, limit);

            return {
                data: rooms,
                metadata: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error("Error in RoomService.getPaginatedRooms", { error });
            throw error;
        }
    }

    static async createRoom(floorId: string, roomNumber: string, type: RoomType, sharing: number, price: number) {
        try {
            logger.info("Creating room (Standalone-Safe)", { floorId, roomNumber, type, sharing, price });
            
            const { getStandaloneDb, toObjectId } = await import("@/lib/mongodb-standalone");
            const db = await getStandaloneDb();

            // 1. Create Room natively to avoid Prisma transaction
            const roomResult = await db.collection("Room").insertOne({
                number: roomNumber,
                floorId: toObjectId(floorId),
                type,
                sharing,
                pricePerBed: price,
                createdAt: new Date(),
                updatedAt: new Date()
            });

            const roomId = roomResult.insertedId;

            // 2. Auto-generate Beds natively
            const bedData = [];
            for (let i = 0; i < sharing; i++) {
                const bedLetter = String.fromCharCode(65 + i);
                bedData.push({
                    roomId: roomId,
                    number: `${roomNumber}-${bedLetter}`,
                    isOccupied: false,
                    createdAt: new Date(),
                    updatedAt: new Date()
                });
            }

            await db.collection("Bed").insertMany(bedData);
            
            // Return the room object (using Prisma to fetch the final state if needed, but here we construct it)
            return {
                id: roomId.toString(),
                number: roomNumber,
                floorId: floorId,
                type,
                sharing,
                pricePerBed: price
            };
        } catch (error) {
            logger.error("Error in RoomService.createRoom (Standalone)", { error });
            throw error;
        }
    }

    static async updateRoom(id: string, type: RoomType, price: number, sharing: number) {
        try {
            logger.info("Updating room", { id, type, price, sharing });

            const currentRoom = await prisma.room.findUnique({
                where: { id },
                include: { beds: true }
            });

            if (!currentRoom) throw new Error("Room not found");

            const currentSharing = currentRoom.sharing;

            if (sharing !== currentSharing) {
                if (sharing > currentSharing) {
                    // Add beds
                    const bedsToAdd = sharing - currentSharing;
                    const bedData = [];
                    for (let i = 0; i < bedsToAdd; i++) {
                        const bedChar = String.fromCharCode(64 + currentSharing + 1 + i);
                        bedData.push({
                            number: `${currentRoom.number}-${bedChar}`,
                            roomId: id,
                            isOccupied: false
                        });
                    }
                    await prisma.bed.createMany({ data: bedData });
                } else {
                    // Remove beds
                    const bedsToRemoveCount = currentSharing - sharing;
                    const vacantBeds = currentRoom.beds
                        .filter(bed => !bed.isOccupied)
                        .sort((a, b) => b.number.localeCompare(a.number));

                    if (vacantBeds.length < bedsToRemoveCount) {
                        throw new Error(`Cannot reduce sharing. Room has ${currentRoom.beds.length - vacantBeds.length} occupied beds.`);
                    }

                    const bedsToDelete = vacantBeds.slice(0, bedsToRemoveCount);
                    await RoomRepository.deleteBeds(bedsToDelete.map(b => b.id));
                }
            }

            return await RoomRepository.updateRoom(id, {
                type,
                pricePerBed: price,
                sharing
            });
        } catch (error) {
            logger.error("Error in RoomService.updateRoom", { error });
            throw error;
        }
    }

    static async deleteBed(bedId: string, userId: string) {
        try {
            logger.info("Deleting bed", { bedId });
            
            const prisma = (await import("@/lib/prisma")).default;
            
            return await prisma.$transaction(async (tx) => {
                const bed = await tx.bed.findUnique({
                    where: { id: bedId },
                    include: { room: true }
                });

                if (!bed) throw new Error("BED_NOT_FOUND");
                if (bed.isOccupied) throw new Error("BED_OCCUPIED");

                // 1. Delete Bed
                await tx.bed.delete({ where: { id: bedId } });

                // 2. Decrement Room Sharing
                await tx.room.update({
                    where: { id: bed.roomId },
                    data: { sharing: { decrement: 1 } }
                });

                const { AuditService } = require("./AuditService");
                await AuditService.logAction({
                    action: "BED_DELETED",
                    details: `Bed ${bedId} deleted from room ${bed.room.number}`,
                    entityType: "BED",
                    entityId: bedId,
                    userId
                });

                return true;
            });
        } catch (error) {
            logger.error("Error in RoomService.deleteBed", { error });
            throw error;
        }
    }
}
