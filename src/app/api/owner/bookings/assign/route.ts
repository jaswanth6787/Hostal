import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { BookingService } from "@/services/BookingService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";
import { BookingAssignSchema } from "@/lib/validations";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'OWNER') {
            return ApiResponse.forbidden();
        }

        const body = await req.json();
        const validation = BookingAssignSchema.safeParse(body);

        if (!validation.success) {
            return ApiResponse.error(validation.error.issues[0].message, 400);
        }

        const { bookingId, bedId, rentAmount } = validation.data;

        await BookingService.assignBed(bookingId, bedId, rentAmount);

        return ApiResponse.success(null, "Booking assigned successfully");
    } catch (error: any) {
        logger.error("Booking Assign API Error", { error });
        return ApiResponse.internalError();
    }
}
