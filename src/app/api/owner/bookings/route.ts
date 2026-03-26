import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { BookingService } from "@/services/BookingService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return ApiResponse.unauthorized();
        }

        if (session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const status = searchParams.get("status") || undefined;

        const result = await BookingService.getPaginatedBookings(page, limit, status);

        return ApiResponse.success(result.data, result.metadata);
    } catch (error) {
        logger.error("Fetch Bookings API Error:", { error });
        return ApiResponse.internalError();
    }
}
