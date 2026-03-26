import prisma from "@/lib/prisma";

export class NotificationRepository {
    static async create(userId: string, message: string) {
        return prisma.notification.create({
            data: {
                userId,
                message,
                isRead: false
            }
        });
    }

    static async getByUserId(userId: string) {
        return prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" }
        });
    }

    static async markAsRead(id: string) {
        return prisma.notification.update({
            where: { id },
            data: { isRead: true }
        });
    }
}
