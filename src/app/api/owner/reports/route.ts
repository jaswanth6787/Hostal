import { ApiResponse } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { startOfMonth, endOfMonth, subMonths, format } from "date-fns";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        // 1. Financial Overview (Last 6 Months)
        const months = Array.from({ length: 6 }, (_, i) => subMonths(new Date(), i)).reverse();

        const financialTrends = await Promise.all(months.map(async (month) => {
            const start = startOfMonth(month);
            const end = endOfMonth(month);

            const revenue = await prisma.payment.aggregate({
                where: {
                    status: "SUCCESS",
                    createdAt: { gte: start, lte: end }
                },
                _sum: { amount: true }
            });

            return {
                month: format(month, "MMM"),
                revenue: revenue._sum.amount || 0
            };
        }));

        // 2. Occupancy Stats
        const totalBeds = await prisma.bed.count();
        const occupiedBeds = await prisma.bed.count({ where: { isOccupied: true } });

        const floorOccupancy = await prisma.floor.findMany({
            include: {
                rooms: {
                    include: {
                        beds: true
                    }
                }
            }
        });

        const floorStats = floorOccupancy.map(floor => {
            let floorTotal = 0;
            let floorOccupied = 0;
            floor.rooms.forEach(room => {
                floorTotal += room.beds.length;
                floorOccupied += room.beds.filter(b => b.isOccupied).length;
            });
            return {
                name: floor.name,
                total: floorTotal,
                occupied: floorOccupied,
                rate: floorTotal > 0 ? Math.round((floorOccupied / floorTotal) * 100) : 0
            };
        });

        // 3. Tenant Demographics (by Gender)
        const profiles = await prisma.profile.findMany({
            select: { gender: true, occupation: true }
        });

        const genderDist = profiles.reduce((acc: any, p) => {
            acc[p.gender] = (acc[p.gender] || 0) + 1;
            return acc;
        }, {});

        const occupationDist = profiles.reduce((acc: any, p) => {
            acc[p.occupation] = (acc[p.occupation] || 0) + 1;
            return acc;
        }, {});

        // 4. Complaint Resolution Stats
        const totalComplaints = await prisma.complaint.count();
        const resolvedComplaints = await prisma.complaint.count({ where: { status: "RESOLVED" } });

        return ApiResponse.success({
            financials: {
                totalRevenue: financialTrends.reduce((sum, t) => sum + t.revenue, 0),
                trends: financialTrends
            },
            occupancy: {
                total: totalBeds,
                occupied: occupiedBeds,
                rate: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
                byFloor: floorStats
            },
            demographics: {
                gender: Object.entries(genderDist).map(([name, value]) => ({ name, value })),
                occupation: Object.entries(occupationDist).map(([name, value]) => ({ name, value })).slice(0, 5)
            },
            service: {
                totalComplaints,
                resolvedComplaints,
                resolutionRate: totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0
            }
        });
    } catch (error) {
        console.error("Reports API Error:", error);
        return ApiResponse.internalError();
    }
}
