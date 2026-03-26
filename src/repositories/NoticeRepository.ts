import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class NoticeRepository {
    static async findMany(where?: Prisma.NoticeWhereInput) {
        return prisma.notice.findMany({
            where,
            orderBy: { createdAt: "desc" }
        });
    }

    static async create(data: Prisma.NoticeCreateInput) {
        return prisma.notice.create({ data });
    }

    static async delete(id: string) {
        return prisma.notice.delete({ where: { id } });
    }
}
