import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PaymentService } from "@/services/PaymentService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return ApiResponse.unauthorized();
        }

        const body = await req.json();
        const { amount, bookingId, mobile } = body;

        if (!amount || !bookingId) {
            return ApiResponse.error("Missing required fields", 400);
        }

        const result = await PaymentService.initiatePhonePePayment(
            amount, 
            bookingId, 
            session.user.id, 
            mobile
        );

        return ApiResponse.success(result);
    } catch (error) {
        logger.error("PhonePe Handler Error:", { error });
        return ApiResponse.internalError();
    }
}
