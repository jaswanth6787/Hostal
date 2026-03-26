import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class ComplaintRepository {
    static async findById(id: string, include?: Prisma.ComplaintInclude) {
        return prisma.complaint.findUnique({
            where: { id },
            include
        });
    }

    static async count(where?: Prisma.ComplaintWhereInput) {
        return prisma.complaint.count({ where });
    }

    static async findMany(skip: number, take: number, where?: Prisma.ComplaintWhereInput) {
        return prisma.complaint.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: "desc" },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        profile: { select: { fullName: true } }
                    }
                }
            }
        });
    }

    static async create(data: Prisma.ComplaintCreateInput) {
        return prisma.complaint.create({ data });
    }

    static async update(id: string, data: Prisma.ComplaintUpdateInput) {
        return prisma.complaint.update({
            where: { id },
            data
        });
    }
}
