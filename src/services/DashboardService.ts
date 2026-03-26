import prisma from "@/lib/prisma";
import logger from "@/lib/logger";

export class DashboardService {
    static async getStats() {
        try {
            logger.info("Generating dashboard statistics");

            // 1. Core Counts
            const totalRooms = await prisma.room.count();
            const occupiedBeds = await prisma.bed.count({ where: { isOccupied: true } });
            const vacantBeds = await prisma.bed.count({ where: { isOccupied: false } });

            // 2. Revenue
            const now = new Date();
            const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const revenueAgg = await prisma.payment.aggregate({
                where: {
                    status: "SUCCESS",
                    createdAt: { gte: firstDayOfMonth },
                },
                _sum: { amount: true },
            });

            // 3. Recent Bookings
            const recentBookings = await prisma.booking.findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    status: true,
                    rentAmount: true,
                    createdAt: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            profile: { select: { fullName: true, mobileNumber: true } }
                        }
                    }
                }
            });

            // 4. Pending Cash
            const pendingCash = await prisma.payment.findMany({
                where: { method: "CASH", status: "PENDING" },
                take: 3,
                select: {
                    id: true,
                    amount: true,
                    createdAt: true,
                    booking: {
                        select: {
                            id: true,
                            user: {
                                select: {
                                    name: true,
                                    profile: { select: { fullName: true, mobileNumber: true } }
                                }
                            }
                        }
                    }
                }
            });

            const pendingBookingCount = await prisma.booking.count({ where: { status: "PENDING" } });

            // 5. Revenue Trends & Occupancy (Extracted from existing logic)
            // ... (I'll keep the logic consistent with original)
            const revenueData = [];
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            for (let i = 5; i >= 0; i--) {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                const start = new Date(d.getFullYear(), d.getMonth(), 1);
                const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
                
                const monthRev = await prisma.payment.aggregate({
                    where: { status: "SUCCESS", createdAt: { gte: start, lte: end } },
                    _sum: { amount: true }
                });
                revenueData.push({ name: monthNames[d.getMonth()], value: monthRev._sum.amount || 0 });
            }

            const floors = await prisma.floor.findMany({
                include: { rooms: { include: { beds: true } } },
                orderBy: { number: 'asc' }
            });
            
            const occupancyData = floors.map(floor => {
                let total = 0;
                let occupied = 0;
                floor.rooms.forEach(room => {
                    total += room.beds.length;
                    occupied += room.beds.filter(b => b.isOccupied).length;
                });
                return { name: floor.name, total, occupied };
            });

            return {
                stats: {
                    totalRooms,
                    occupiedBeds,
                    vacantBeds,
                    revenue: revenueAgg._sum.amount || 0,
                },
                recentBookings,
                pendingCash,
                pendingBookingCount,
                revenueData,
                occupancyData
            };
        } catch (error) {
            logger.error("Dashboard statistics generation failed", { error });
            throw error;
        }
    }
}
