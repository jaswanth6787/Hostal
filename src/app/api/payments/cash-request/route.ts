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

        const { paymentId, cashAmount, onlineAmount } = await req.json();

        if (!paymentId) {
            return ApiResponse.error("Missing paymentId", 400);
        }

        const result = await PaymentService.createSplitPayment(
            paymentId, 
            parseFloat(String(cashAmount || 0)), 
            parseFloat(String(onlineAmount || 0))
        );

        return ApiResponse.success(result);
    } catch (error) {
        logger.error("Cash Request API Error:", { error });
        return ApiResponse.internalError();
    }
}
