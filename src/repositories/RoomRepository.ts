import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class RoomRepository {
    static async findById(id: string, select?: Prisma.RoomSelect) {
        return prisma.room.findUnique({
            where: { id },
            select
        });
    }

    static async count(where?: Prisma.RoomWhereInput) {
        return prisma.room.count({ where });
    }

    static async getPaginatedRooms(skip: number, take: number) {
        return prisma.room.findMany({
            skip,
            take,
            orderBy: { number: "asc" },
            select: {
                id: true,
                number: true,
                type: true,
                sharing: true,
                pricePerBed: true,
                floor: {
                    select: {
                        id: true,
                        number: true,
                        name: true
                    }
                },
                beds: {
                    select: {
                        id: true,
                        number: true,
                        isOccupied: true
                    }
                }
            }
        });
    }

    static async createRoom(data: Prisma.RoomCreateInput) {
        return prisma.room.create({ data });
    }

    static async updateRoom(id: string, data: Prisma.RoomUpdateInput) {
        return prisma.room.update({
            where: { id },
            data
        });
    }

    static async deleteRoom(id: string) {
        return prisma.room.delete({ where: { id } });
    }

    // Bed operations
    static async createBeds(beds: Prisma.BedCreateManyInput[]) {
        return prisma.bed.createMany({ data: beds });
    }

    static async deleteBeds(ids: string[]) {
        return prisma.bed.deleteMany({
            where: { id: { in: ids } }
        });
    }
}
