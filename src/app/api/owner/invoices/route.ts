import { ApiResponse } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const { searchParams } = new URL(req.url);
        const customerId = searchParams.get("customerId");
        const startDate = searchParams.get("startDate");
        const endDate = searchParams.get("endDate");

        if (!customerId || !startDate || !endDate) {
            return ApiResponse.error("Missing required parameters", 400);
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        // 1. Fetch Customer Info
        const customer = await prisma.user.findUnique({
            where: { id: customerId },
            select: {
                id: true,
                name: true,
                email: true,
                profile: {
                    select: {
                        fullName: true,
                        mobileNumber: true,
                    }
                }
            }
        });

        if (!customer) {
            return ApiResponse.error("Customer not found", 404);
        }

        // 2. Fetch Bookings that overlap with the range
        const bookings = await prisma.booking.findMany({
            where: {
                userId: customerId,
                OR: [
                    {
                        checkInDate: { gte: start, lte: end }
                    },
                    {
                        checkOutDate: { gte: start, lte: end }
                    },
                    {
                        AND: [
                            { checkInDate: { lte: start } },
                            { OR: [{ checkOutDate: { gte: end } }, { checkOutDate: null }] }
                        ]
                    }
                ]
            },
            select: {
                id: true,
                checkInDate: true,
                checkOutDate: true,
                rentAmount: true,
                bed: {
                    select: {
                        id: true,
                        number: true,
                        room: {
                            select: {
                                id: true,
                                number: true
                            }
                        }
                    }
                }
            }
        });

        // 3. Fetch Payments within the range
        const payments = await prisma.payment.findMany({
            where: {
                bookingId: { in: bookings.map(b => b.id) },
                createdAt: { gte: start, lte: end },
                status: "SUCCESS"
            },
            orderBy: { createdAt: 'asc' }
        });

        // 4. Calculate Summary
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

        const invoiceBookings = bookings.map(booking => {
            const stayStart = booking.checkInDate > start ? booking.checkInDate : start;
            const stayEnd = (booking.checkOutDate && booking.checkOutDate < end) ? booking.checkOutDate : end;

            const diffTime = Math.abs(stayEnd.getTime() - stayStart.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

            return {
                id: booking.id,
                checkInDate: booking.checkInDate,
                checkOutDate: booking.checkOutDate,
                rentAmount: booking.rentAmount,
                bed: booking.bed,
                daysInRange: diffDays,
                estimatedRent: diffDays * (booking.rentAmount / 30)
            };
        });

        const totalEstimatedRent = invoiceBookings.reduce((sum, b) => sum + b.estimatedRent, 0);

        return ApiResponse.success({
            customer,
            range: { start, end },
            bookings: invoiceBookings,
            payments,
            summary: {
                totalPaid,
                totalEstimatedRent,
                balance: totalEstimatedRent - totalPaid
            }
        });

    } catch (error) {
        console.error("Invoice API Error:", error);
        return ApiResponse.internalError();
    }
}
