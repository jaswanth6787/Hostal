import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class FloorRepository {
    static async findAll() {
        return prisma.floor.findMany({
            orderBy: { number: "asc" }
        });
    }

    static async findById(id: string) {
        return prisma.floor.findUnique({
            where: { id }
        });
    }

    static async create(data: Prisma.FloorCreateInput) {
        return prisma.floor.create({ data });
    }

    static async delete(id: string) {
        return prisma.floor.delete({
            where: { id }
        });
    }
}
