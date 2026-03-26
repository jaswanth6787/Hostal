import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { BookingService } from "@/services/BookingService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return ApiResponse.unauthorized();
        }

        const body = await req.json();
        const { roomId } = body;

        if (!roomId) {
            return ApiResponse.error("Room ID is required", 400);
        }

        const booking = await BookingService.createBookingRequest(
            session.user.id, 
            roomId, 
            body
        );

        return ApiResponse.success(booking, "Booking request submitted successfully", undefined, 201);
    } catch (error: any) {
        logger.error("Booking Create API Error", { error });
        
        if (error.message === "ACTIVE_BOOKING_EXISTS") {
            return ApiResponse.error("You already have an active booking.", 409);
        }
        if (error.message === "ROOM_NOT_FOUND") {
            return ApiResponse.error("Room not found.", 404);
        }
        
        return ApiResponse.internalError();
    }
}
