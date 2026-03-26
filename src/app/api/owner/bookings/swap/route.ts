import { ApiResponse } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const { bookingId1, targetBedId } = await req.json();

        if (!bookingId1 || !targetBedId) {
            return ApiResponse.error("Missing required fields", 400);
        }

        await prisma.$transaction(async (tx) => {
            const booking1 = await tx.booking.findUnique({
                where: { id: bookingId1 }
            });

            if (!booking1) throw new Error("Booking 1 not found");
            const bedId1 = booking1.bedId;

            const booking2 = await tx.booking.findFirst({
                where: {
                    bedId: targetBedId,
                    status: {
                        in: ["APPROVED", "CONFIRMED"]
                    }
                }
            });

            if (!booking2) {
                throw new Error("Target bed is not occupied. Use 'Move' instead of 'Swap'.");
            }

            await tx.booking.update({
                where: { id: bookingId1 },
                data: { bedId: targetBedId }
            });

            await tx.booking.update({
                where: { id: booking2.id },
                data: { bedId: bedId1 }
            });
        });

        return ApiResponse.success(null, "Residents swapped successfully");

    } catch (error: any) {
        console.error("Swap Resident Error:", error);
        return ApiResponse.internalError(error.message);
    }
}
