import { ApiResponse } from "@/lib/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { BookingService } from "@/services/BookingService";
import { BookingModifySchema } from "@/lib/validations";

export async function PUT(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const body = await req.json();
        const validation = BookingModifySchema.safeParse(body);

        if (!validation.success) {
            return ApiResponse.error(validation.error.issues[0].message, 400);
        }

        const { bookingId, currentBedId, newBedId, newAmount } = validation.data;

        await BookingService.modifyBooking(
            bookingId, 
            currentBedId, 
            newBedId, 
            newAmount, 
            session.user.id
        );

        return ApiResponse.success(null, "Resident updated successfully");

    } catch (error: any) {
        console.error("Modify Booking Error:", error);
        return ApiResponse.internalError(error.message);
    }
}
