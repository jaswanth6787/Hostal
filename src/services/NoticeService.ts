import { NoticeRepository } from "@/repositories/NoticeRepository";
import logger from "@/lib/logger";
import { ComplaintRepository } from "@/repositories/ComplaintRepository";
import { BookingRepository } from "@/repositories/BookingRepository";

export class NoticeService {
    static async getDashboardFeed() {
        try {
            const notices = await NoticeRepository.findMany();
            const [complaints, bookings] = await Promise.all([
                ComplaintRepository.findMany(0, 5),
                BookingRepository.getPaginatedBookings(0, 5)
            ]);

            const activity = [
                ...(complaints as any[]).map(c => ({
                    id: c.id,
                    type: "COMPLAINT",
                    title: c.title,
                    user: c.user?.profile?.fullName || c.user?.name || "Customer",
                    status: c.status,
                    createdAt: c.createdAt
                })),
                ...(bookings as any[]).map(b => ({
                    id: b.id,
                    type: "BOOKING",
                    title: `New Booking Request`,
                    user: b.user?.profile?.fullName || b.user?.name || "Customer",
                    status: b.status,
                    createdAt: b.createdAt
                }))
            ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

            return { notices, activity: activity.slice(0, 10) };
        } catch (error) {
            logger.error("Error in NoticeService.getDashboardFeed", { error });
            throw error;
        }
    }

    static async createNotice(data: any, userId: string) {
        try {
            const notice = await NoticeRepository.create(data);
            const { AuditService } = require("./AuditService");
            await AuditService.logAction({
                action: `NOTICE_CREATED_${data.type || "INFO"}`,
                details: `Announcement created: ${data.title}`,
                entityType: "NOTICE",
                entityId: notice.id,
                userId
            });
            return notice;
        } catch (error) {
            logger.error("Error in NoticeService.createNotice", { error });
            throw error;
        }
    }
}
